use std::sync::atomic::Ordering;
use std::sync::Arc;
use base64::Engine as _;
use tauri::ipc::Response;
use tauri::{AppHandle, Manager, State, WebviewUrl, WebviewWindowBuilder};

use crate::engine::{bump_generation, ensure_success, AppState};
use crate::model::*;
use crate::{export, payload};

type CmdResult<T> = Result<T, String>;

#[tauri::command]
pub async fn load_audio(path: String, state: State<'_, AppState>) -> CmdResult<LoadedAudio> {
    let _epoch = bump_generation(&state);
    let engine = Arc::clone(&state.engine);
    tauri::async_runtime::spawn_blocking(move || {
        let mut guard = engine.lock().map_err(|_| "DSP-ядро недоступно".to_string())?;
        ensure_success(guard.load_file(&path), "Не удалось загрузить аудио")
    })
    .await
    .map_err(|e| format!("Фоновая задача загрузки аудио: {e}"))?
}

#[tauri::command]
pub async fn generate_drone(params: DroneParams, state: State<'_, AppState>) -> CmdResult<LoadedAudio> {
    let _epoch = bump_generation(&state);
    let engine = Arc::clone(&state.engine);
    tauri::async_runtime::spawn_blocking(move || {
        let mut guard = engine.lock().map_err(|_| "DSP-ядро недоступно".to_string())?;
        ensure_success(guard.generate_drone(&params), "Не удалось создать дрон")
    })
    .await
    .map_err(|e| format!("Фоновая задача генератора дрона: {e}"))?
}

#[tauri::command]
pub async fn convert_rate(target_rate: u32, state: State<'_, AppState>) -> CmdResult<LoadedAudio> {
    let _epoch = bump_generation(&state);
    let engine = Arc::clone(&state.engine);
    tauri::async_runtime::spawn_blocking(move || {
        let mut guard = engine.lock().map_err(|_| "DSP-ядро недоступно".to_string())?;
        ensure_success(guard.convert_rate(target_rate), "Не удалось изменить частоту дискретизации")
    })
    .await
    .map_err(|e| format!("Фоновая задача ресемплинга: {e}"))?
}

#[tauri::command]
pub async fn render_preview(request: RenderRequest, state: State<'_, AppState>) -> CmdResult<Response> {
    let epoch = bump_generation(&state);
    let engine = Arc::clone(&state.engine);
    let generation = Arc::clone(&state.render_generation);
    let bytes = tauri::async_runtime::spawn_blocking(move || {
        if generation.load(Ordering::SeqCst) != epoch {
            return Err("cancelled".to_string());
        }
        let mut guard = engine.lock().map_err(|_| "DSP-ядро недоступно".to_string())?;
        if generation.load(Ordering::SeqCst) != epoch {
            return Err("cancelled".to_string());
        }
        let cancel = || generation.load(Ordering::SeqCst) != epoch;
        guard
            .render(&request, &cancel, epoch)
            .map_err(|e| {
                let text = format!("{e:#}");
                if text.contains("cancelled") { "cancelled".to_string() } else { text }
            })
            .map(Response::new)
    })
    .await
    .map_err(|e| format!("Фоновая задача рендера: {e}"))??;
    Ok(bytes)
}

#[tauri::command]
pub async fn get_playback(
    mode: String,
    use_codec: bool,
    codec_preset: Option<String>,
    state: State<'_, AppState>,
) -> CmdResult<Response> {
    let engine = Arc::clone(&state.engine);
    let preset = codec_preset.unwrap_or_else(|| "mp3_128".into());
    let bytes = tauri::async_runtime::spawn_blocking(move || {
        let mut guard = engine.lock().map_err(|_| "DSP-ядро недоступно".to_string())?;
        guard.playback(&mode, use_codec, &preset).map_err(|e| format!("{e:#}"))
    })
    .await
    .map_err(|e| format!("Фоновая задача плеера: {e}"))??;
    Ok(Response::new(bytes))
}

#[tauri::command]
pub async fn export_audio(
    project: Project,
    options: ExportOptions,
    output_path: String,
    state: State<'_, AppState>,
) -> CmdResult<ExportResult> {
    let engine = Arc::clone(&state.engine);
    tauri::async_runtime::spawn_blocking(move || {
        let mut guard = engine.lock().map_err(|_| "DSP-ядро недоступно".to_string())?;
        ensure_success(guard.export(&project, &options, &output_path, &|| false), "Ошибка экспорта")
    })
    .await
    .map_err(|e| format!("Фоновая задача экспорта: {e}"))?
}

#[tauri::command]
pub async fn get_fonts() -> CmdResult<Vec<FontInfo>> {
    tauri::async_runtime::spawn_blocking(payload::list_fonts)
        .await
        .map_err(|e| format!("Сканирование шрифтов: {e}"))
}

#[tauri::command]
pub async fn check_glyphs(font_id: String, text: String) -> CmdResult<Vec<String>> {
    tauri::async_runtime::spawn_blocking(move || {
        payload::check_glyphs(&font_id, &text)
            .map(|v| v.into_iter().map(|c| c.to_string()).collect::<Vec<_>>())
            .map_err(|e| format!("{e:#}"))
    })
    .await
    .map_err(|e| format!("Проверка глифов: {e}"))?
}

#[tauri::command]
pub async fn paste_image() -> CmdResult<String> {
    tauri::async_runtime::spawn_blocking(|| {
        let mut clipboard = arboard::Clipboard::new().map_err(|e| format!("Буфер обмена недоступен: {e}"))?;
        let image = clipboard.get_image().map_err(|_| "В буфере обмена нет изображения. Скопируйте PNG/JPG и повторите вставку.".to_string())?;
        let rgba = image::RgbaImage::from_raw(image.width as u32, image.height as u32, image.bytes.to_vec())
            .ok_or_else(|| "Повреждённые данные изображения в буфере обмена".to_string())?;
        let dir = std::env::temp_dir().join("SpectroStego");
        std::fs::create_dir_all(&dir).map_err(|e| format!("Не удалось создать временную папку: {e}"))?;
        let stamp = std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .map(|d| d.as_millis())
            .unwrap_or(0);
        let path = dir.join(format!("clipboard_{stamp}.png"));
        rgba.save(&path).map_err(|e| format!("Не удалось сохранить изображение из буфера: {e}"))?;
        Ok(path.to_string_lossy().to_string())
    })
    .await
    .map_err(|e| format!("Фоновая задача буфера обмена: {e}"))?
}

#[tauri::command]
pub fn save_text_file(path: String, content: String) -> CmdResult<()> {
    let p = std::path::Path::new(&path);
    if let Some(parent) = p.parent() {
        if !parent.as_os_str().is_empty() && !parent.exists() {
            return Err(format!("Папка не существует: {}", parent.display()));
        }
    }
    export::write_text_file(p, &content).map_err(|e| format!("{e:#}"))
}

#[tauri::command]
pub fn read_text_file(path: String) -> CmdResult<String> {
    let meta = std::fs::metadata(&path).map_err(|e| format!("Файл недоступен: {e}"))?;
    if meta.len() > 8 * 1024 * 1024 {
        return Err("Файл слишком большой для JSON-пресета (лимит 8 МБ)".into());
    }
    std::fs::read_to_string(&path).map_err(|e| format!("Не удалось прочитать файл: {e}"))
}

/// Принудительная отмена фонового рендера при размонтировании или закрытии окна.
#[tauri::command]
pub fn cancel_render(state: State<'_, AppState>) {
    bump_generation(&state);
}

fn normalize_language(language: Option<&str>) -> &'static str {
    match language.unwrap_or("").split(['-', '_']).next().unwrap_or("").to_ascii_lowercase().as_str() {
        "ru" => "ru",
        "de" => "de",
        "es" => "es",
        _ => "en",
    }
}

fn help_window_title(language: &str) -> &'static str {
    match language {
        "ru" => "SpectroStego: Справка",
        "de" => "SpectroStego: Hilfe",
        "es" => "SpectroStego: Ayuda",
        _ => "SpectroStego: Help",
    }
}

fn dispatch_help_language(window: &tauri::WebviewWindow, language: &str) {
    let value = serde_json::to_string(language).unwrap_or_else(|_| "\"en\"".to_string());
    let script = format!(
        "window.dispatchEvent(new CustomEvent('spectrostego-locale', {{ detail: {value} }}));"
    );
    let _ = window.eval(script);
}

#[tauri::command]
pub async fn open_help_window(app: AppHandle, language: Option<String>) -> CmdResult<()> {
    let lang = normalize_language(language.as_deref());
    if let Some(window) = app.get_webview_window("help") {
        let _ = window.set_title(help_window_title(lang));
        dispatch_help_language(&window, lang);
        let _ = window.show();
        let _ = window.set_focus();
        return Ok(());
    }
    WebviewWindowBuilder::new(
        &app,
        "help",
        WebviewUrl::App(format!("index.html?view=help&lang={lang}").into()),
    )
        .title(help_window_title(lang))
        .inner_size(680.0, 560.0)
        .min_inner_size(560.0, 420.0)
        .resizable(true)
        .center()
        .build()
        .map_err(|e| format!("Не удалось открыть окно справки: {e}"))?;
    Ok(())
}

#[tauri::command]
pub fn sync_help_language(app: AppHandle, language: String) -> CmdResult<()> {
    let lang = normalize_language(Some(&language));
    if let Some(window) = app.get_webview_window("help") {
        window
            .set_title(help_window_title(lang))
            .map_err(|e| format!("Не удалось обновить заголовок справки: {e}"))?;
        dispatch_help_language(&window, lang);
    }
    Ok(())
}

#[tauri::command]
pub fn save_png_snapshot(path: String, data_url: String) -> CmdResult<()> {
    let target = std::path::Path::new(&path);
    if target
        .extension()
        .and_then(|ext| ext.to_str())
        .map(|ext| ext.eq_ignore_ascii_case("png"))
        != Some(true)
    {
        return Err("Файл снимка должен иметь расширение .png".into());
    }
    let encoded = data_url
        .strip_prefix("data:image/png;base64,")
        .ok_or_else(|| "Некорректный формат PNG-снимка".to_string())?;
    if encoded.len() > 48 * 1024 * 1024 {
        return Err("PNG-снимок превышает допустимый размер".into());
    }
    let bytes = base64::engine::general_purpose::STANDARD
        .decode(encoded)
        .map_err(|e| format!("Ошибка декодирования PNG: {e}"))?;
    const PNG_SIGNATURE: [u8; 8] = [0x89, b'P', b'N', b'G', 0x0d, 0x0a, 0x1a, 0x0a];
    if bytes.len() > 32 * 1024 * 1024 || !bytes.starts_with(&PNG_SIGNATURE) {
        return Err("Некорректные данные PNG-снимка".into());
    }
    if let Some(parent) = target.parent() {
        if !parent.as_os_str().is_empty() && !parent.exists() {
            return Err(format!("Папка не существует: {}", parent.display()));
        }
    }
    std::fs::write(target, bytes).map_err(|e| format!("Не удалось сохранить PNG-снимок: {e}"))?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn temp_dir(label: &str) -> std::path::PathBuf {
        let stamp = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos();
        let dir = std::env::temp_dir().join(format!("spectrostego_snapshot_{label}_{}_{}", std::process::id(), stamp));
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn png_snapshot_writes_valid_data_and_rejects_wrong_extension_or_signature() {
        let dir = temp_dir("validation");
        let png = base64::engine::general_purpose::STANDARD
            .decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=")
            .unwrap();
        let data_url = format!("data:image/png;base64,{}", base64::engine::general_purpose::STANDARD.encode(&png));

        let target = dir.join("snapshot.png");
        save_png_snapshot(target.to_string_lossy().to_string(), data_url.clone()).unwrap();
        assert_eq!(std::fs::read(&target).unwrap(), png);

        let wrong_extension = dir.join("snapshot.jpg");
        assert!(save_png_snapshot(wrong_extension.to_string_lossy().to_string(), data_url.clone()).is_err());

        let wrong_signature = dir.join("broken.png");
        assert!(save_png_snapshot(wrong_signature.to_string_lossy().to_string(), "data:image/png;base64,AAAA".into()).is_err());

        let missing_parent = dir.join("missing").join("snapshot.png");
        assert!(save_png_snapshot(missing_parent.to_string_lossy().to_string(), data_url).is_err());
        let _ = std::fs::remove_dir_all(&dir);
    }
}
