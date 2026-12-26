use ab_glyph::{Font, FontArc, Glyph, PxScale, ScaleFont};
use anyhow::{anyhow, bail, Context, Result};
use base64::Engine as _;
use image::imageops::{resize, FilterType};
use qrcode::{EcLevel, QrCode};
use std::path::{Path, PathBuf};
use std::sync::OnceLock;
use ttf_parser::Face;

use crate::dsp::Raster;
use crate::model::{FontInfo, Layer, PayloadKind};

const MAX_TEXT_W: usize = 1280;
const MAX_TEXT_H: usize = 360;
const MAX_IMAGE_W: usize = 840;
const MAX_IMAGE_H: usize = 360;
pub const BRUSH_WIDTH: usize = 640;
pub const BRUSH_HEIGHT: usize = 180;
const BASIC_LATIN: &str = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const EXTENDED_LATIN: &str = "äöüßñáéíóú";
const CYRILLIC: &str = "ЖжЯяЁё";

struct BuiltinFont {
    id: &'static str,
    name: &'static str,
    bytes: &'static [u8],
}

const BUILTIN_FONTS: &[BuiltinFont] = &[
    BuiltinFont {
        id: "builtin:russo",
        name: "Russo One",
        bytes: include_bytes!("../assets/fonts/RussoOne-Regular.ttf"),
    },
    BuiltinFont {
        id: "builtin:play-bold",
        name: "Play Bold",
        bytes: include_bytes!("../assets/fonts/Play-Bold.ttf"),
    },
    BuiltinFont {
        id: "builtin:play",
        name: "Play",
        bytes: include_bytes!("../assets/fonts/Play-Regular.ttf"),
    },
];

fn parse_font(bytes: &[u8]) -> Result<FontArc> {
    FontArc::try_from_vec(bytes.to_vec()).map_err(|_| anyhow!("Не удалось загрузить шрифт: файл повреждён или не поддерживается"))
}

pub fn load_font(id: &str) -> Result<FontArc> {
    if let Some(b) = BUILTIN_FONTS.iter().find(|b| b.id == id) {
        return FontArc::try_from_slice(b.bytes).map_err(|_| anyhow!("Встроенный шрифт недоступен"));
    }
    let path = id.strip_prefix("system:").unwrap_or(id);
    let meta = std::fs::metadata(path).with_context(|| format!("Шрифт не найден: {path}"))?;
    if meta.len() > 80 * 1024 * 1024 {
        bail!("Файл шрифта слишком большой");
    }
    let bytes = std::fs::read(path).with_context(|| format!("Нет доступа к шрифту {path}"))?;
    parse_font(&bytes)
}

fn font_supports_glyphs(font: &FontArc, glyphs: &str) -> bool {
    glyphs.chars().all(|c| font.glyph_id(c).0 != 0)
}

fn font_supports_basic_latin(font: &FontArc) -> bool {
    font_supports_glyphs(font, BASIC_LATIN)
}

fn font_supports_extended_latin(font: &FontArc) -> bool {
    font_supports_basic_latin(font) && font_supports_glyphs(font, EXTENDED_LATIN)
}

fn font_supports_cyrillic(font: &FontArc) -> bool {
    font_supports_glyphs(font, CYRILLIC)
}

pub fn missing_glyphs(font_id: &str, text: &str) -> Result<Vec<char>> {
    let font = load_font(font_id)?;
    let mut missing: Vec<char> = Vec::new();
    for ch in text.chars() {
        if ch.is_whitespace() || ch.is_control() {
            continue;
        }
        if font.glyph_id(ch).0 == 0 && !missing.contains(&ch) {
            missing.push(ch);
        }
    }
    Ok(missing)
}

fn system_fonts() -> &'static Vec<FontInfo> {
    static FONTS: OnceLock<Vec<FontInfo>> = OnceLock::new();
    FONTS.get_or_init(|| {
        let mut dirs: Vec<PathBuf> = Vec::new();
        if let Ok(windir) = std::env::var("WINDIR") {
            dirs.push(Path::new(&windir).join("Fonts"));
        }
        if let Ok(local) = std::env::var("LOCALAPPDATA") {
            dirs.push(Path::new(&local).join("Microsoft").join("Windows").join("Fonts"));
        }
        if cfg!(target_os = "linux") {
            dirs.push(PathBuf::from("/usr/share/fonts"));
            dirs.push(PathBuf::from("/usr/local/share/fonts"));
            if let Ok(home) = std::env::var("HOME") {
                dirs.push(Path::new(&home).join(".local/share/fonts"));
            }
        }
        if cfg!(target_os = "macos") {
            dirs.push(PathBuf::from("/System/Library/Fonts"));
            dirs.push(PathBuf::from("/Library/Fonts"));
        }
        let mut out = Vec::new();
        let mut seen = std::collections::HashSet::new();
        for dir in dirs {
            collect_fonts(&dir, &mut out, &mut seen, 0);
        }
        out.sort_by_key(|a| a.name.to_lowercase());
        out
    })
}

fn collect_fonts(dir: &Path, out: &mut Vec<FontInfo>, seen: &mut std::collections::HashSet<String>, depth: usize) {
    if depth > 3 {
        return;
    }
    let Ok(entries) = std::fs::read_dir(dir) else {
        return;
    };
    for entry in entries.flatten() {
        let path = entry.path();
        if path.is_dir() {
            collect_fonts(&path, out, seen, depth + 1);
            continue;
        }
        let ext = path
            .extension()
            .and_then(|s| s.to_str())
            .map(|s| s.to_ascii_lowercase())
            .unwrap_or_default();
        if ext != "ttf" && ext != "otf" {
            continue;
        }
        let Some(p) = path.to_str() else { continue };
        if !seen.insert(p.to_lowercase()) {
            continue;
        }
        let Ok(meta) = std::fs::metadata(&path) else { continue };
        if meta.len() > 40 * 1024 * 1024 || meta.len() < 1024 {
            continue;
        }
        let Ok(bytes) = std::fs::read(&path) else { continue };
        let Ok(face) = Face::parse(&bytes, 0) else { continue };
        let mut family: Option<String> = None;
        for name in face.names() {
            if name.name_id == 1 {
                if let Some(s) = name.to_string() {
                    let s = s.trim().to_string();
                    if !s.is_empty() {
                        family = Some(s);
                    }
                }
            }
        }
        let stem = path.file_stem().and_then(|s| s.to_str()).unwrap_or("Font");
        let name = family.unwrap_or_else(|| stem.to_string());
        let supports_cyrillic = CYRILLIC.chars().all(|c| face.glyph_index(c).is_some());
        let supports_basic_latin = BASIC_LATIN.chars().all(|c| face.glyph_index(c).is_some());
        let supports_extended_latin = supports_basic_latin
            && EXTENDED_LATIN.chars().all(|c| face.glyph_index(c).is_some());
        if !supports_cyrillic && !supports_basic_latin {
            continue;
        }
        out.push(FontInfo {
            id: format!("system:{p}"),
            name: format!("{} · {}", name, stem),
            source: "system".into(),
            supports_cyrillic,
            supports_basic_latin,
            supports_extended_latin,
            path: Some(p.to_string()),
        });
    }
}

pub fn list_fonts() -> Vec<FontInfo> {
    let mut fonts: Vec<FontInfo> = BUILTIN_FONTS
        .iter()
        .map(|b| {
            let font = parse_font(b.bytes).ok();
            FontInfo {
                id: b.id.into(),
                name: b.name.into(),
                source: "builtin".into(),
                supports_cyrillic: font.as_ref().map(font_supports_cyrillic).unwrap_or(true),
                supports_basic_latin: font.as_ref().map(font_supports_basic_latin).unwrap_or(true),
                supports_extended_latin: font.as_ref().map(font_supports_extended_latin).unwrap_or(true),
                path: None,
            }
        })
        .collect();
    fonts.extend(system_fonts().iter().cloned());
    fonts
}

fn dilate_outline(mask: &mut [f32], width: usize, height: usize, radius: f32) {
    if radius <= 0.01 || width == 0 || height == 0 {
        return;
    }
    const INF: f32 = 1e9;
    let diag = std::f32::consts::SQRT_2;
    let mut dist = vec![INF; width * height];
    for i in 0..mask.len() {
        if mask[i] > 0.1 {
            dist[i] = 0.0;
        }
    }
    for y in 0..height {
        for x in 0..width {
            let i = y * width + x;
            if i >= width {
                dist[i] = dist[i].min(dist[i - width] + 1.0);
            }
            if x > 0 && i > 0 {
                dist[i] = dist[i].min(dist[i - 1] + 1.0);
            }
            if x > 0 && i >= width {
                dist[i] = dist[i].min(dist[i - width - 1] + diag);
            }
            if x + 1 < width && i >= width {
                dist[i] = dist[i].min(dist[i - width + 1] + diag);
            }
        }
    }
    for y in (0..height).rev() {
        for x in (0..width).rev() {
            let i = y * width + x;
            if i + width < width * height {
                dist[i] = dist[i].min(dist[i + width] + 1.0);
            }
            if x + 1 < width && i + 1 < width * height {
                dist[i] = dist[i].min(dist[i + 1] + 1.0);
            }
            if x + 1 < width && i + width + 1 < width * height {
                dist[i] = dist[i].min(dist[i + width + 1] + diag);
            }
            if x > 0 && i + width < width * height && i + width - 1 < width * height {
                dist[i] = dist[i].min(dist[i + width - 1] + diag);
            }
        }
    }
    for i in 0..mask.len() {
        let edge = (radius + 0.45 - dist[i]).clamp(0.0, 1.0);
        mask[i] = mask[i].max(edge);
    }
}

pub fn rasterize_text(layer: &Layer) -> Result<Raster> {
    if layer.text.trim().is_empty() {
        bail!("Введите текст для слоя");
    }
    let font = load_font(&layer.font_id)?;
    let missing = missing_glyphs(&layer.font_id, &layer.text)?;
    if !missing.is_empty() {
        let chars: String = missing.iter().take(8).collect();
        bail!("В выбранном шрифте нет глифов: {chars}. Выберите другой шрифт.");
    }
    let lines: Vec<&str> = layer.text.lines().collect();
    let line_count = lines.len().max(1);
    let mut px = layer.font_size.clamp(18.0, 320.0);
    let tracking = layer.tracking.clamp(-12.0, 80.0);
    let line_height = layer.line_height.clamp(0.7, 2.4);
    let mut outline = layer.outline.clamp(0.0, 12.0);
    let mut pad = (7.0 + outline * 2.0).round();
    let measure = |px: f32, tracking: f32, outline: f32, pad: f32| -> (f32, f32, Vec<f32>, f32, f32, f32) {
        let scaled = font.as_scaled(PxScale::from(px));
        let ascent = scaled.ascent();
        let descent = scaled.descent();
        let mut widths = Vec::with_capacity(lines.len());
        let mut max_w = 0.0_f32;
        for line in &lines {
            let mut w = 0.0_f32;
            let chars: Vec<char> = line.chars().collect();
            for (i, ch) in chars.iter().enumerate() {
                let id = scaled.glyph_id(*ch);
                w += scaled.h_advance(id);
                if i + 1 < chars.len() {
                    w += tracking;
                }
            }
            max_w = max_w.max(w);
            widths.push(w);
        }
        let step = px * line_height;
        let total_w = max_w + 2.0 * pad + 2.0 * outline + 2.0;
        let total_h = ascent - descent + step * (line_count.saturating_sub(1)) as f32 + 2.0 * pad + 2.0 * outline + 2.0;
        (total_w, total_h, widths, ascent, descent, step)
    };
    let mut m = measure(px, tracking, outline, pad);
    if m.0 > MAX_TEXT_W as f32 || m.1 > MAX_TEXT_H as f32 {
        let factor = (MAX_TEXT_W as f32 / m.0).min(MAX_TEXT_H as f32 / m.1).min(1.0);
        px = (px * factor).max(6.0);
        outline *= factor;
        pad = (7.0 + outline * 2.0).max(3.0).round();
        // Пересчитываем с тем же трекингом, затем ужимаем его только если всё ещё не влезает.
        m = measure(px, tracking, outline, pad);
        if m.0 > MAX_TEXT_W as f32 || m.1 > MAX_TEXT_H as f32 {
            let factor2 = (MAX_TEXT_W as f32 / m.0).min(MAX_TEXT_H as f32 / m.1).min(1.0) * 0.98;
            px = (px * factor2).max(5.0);
            outline *= factor2;
            pad = (5.0 + outline * 2.0).max(2.0).round();
            m = measure(px, tracking, outline, pad);
        }
    }
    let width = (m.0.ceil() as usize).clamp(4, MAX_TEXT_W);
    let height = (m.1.ceil() as usize).clamp(4, MAX_TEXT_H);
    let (_, _, widths, ascent, _descent, step) = m;
    let scaled = font.as_scaled(PxScale::from(px));
    let mut mask = vec![0.0_f32; width * height];
    for (line_index, line) in lines.iter().enumerate() {
        let mut x = pad + outline + (width as f32 - 2.0 * (pad + outline) - 2.0 - widths[line_index]) * 0.5 + 1.0;
        let baseline = pad + outline + 1.0 + ascent + step * line_index as f32;
        let chars: Vec<char> = line.chars().collect();
        for (ci, ch) in chars.iter().enumerate() {
            let id = scaled.glyph_id(*ch);
            if id.0 != 0 {
                let glyph: Glyph = id.with_scale_and_position(PxScale::from(px), ab_glyph::point(x, baseline));
                if let Some(outlined) = font.outline_glyph(glyph) {
                    let b = outlined.px_bounds();
                    outlined.draw(|gx, gy, coverage| {
                        let px_i = b.min.x as i32 + gx as i32;
                        let py_i = b.min.y as i32 + gy as i32;
                        if px_i >= 0 && py_i >= 0 && (px_i as usize) < width && (py_i as usize) < height {
                            let idx = py_i as usize * width + px_i as usize;
                            mask[idx] = mask[idx].max(coverage.clamp(0.0, 1.0));
                        }
                    });
                }
            }
            x += scaled.h_advance(id);
            if ci + 1 < chars.len() {
                x += tracking;
            }
        }
    }
    dilate_outline(&mut mask, width, height, outline);
    // Убираем случайный шум на совершенно пустом растре.
    if mask.iter().all(|v| *v < 0.01) {
        bail!("Текст получился пустым: проверьте размер шрифта и глифы");
    }
    Ok(Raster { width, height, data: mask })
}

fn fit_image_raster(img: &image::GrayImage) -> Result<Raster> {
    let (w, h) = img.dimensions();
    if w == 0 || h == 0 {
        bail!("Изображение пустое");
    }
    let fit = (MAX_IMAGE_W as f32 / w as f32).min(MAX_IMAGE_H as f32 / h as f32);
    let upscale_cap = (200.0 / w.min(h).max(1) as f32).max(1.0);
    let scale = fit.min(upscale_cap);
    let tw = ((w as f32 * scale).round() as u32).clamp(2, MAX_IMAGE_W as u32);
    let th = ((h as f32 * scale).round() as u32).clamp(2, MAX_IMAGE_H as u32);
    let filtered = if tw != w || th != h {
        let filter = if scale < 1.0 { FilterType::Lanczos3 } else { FilterType::CatmullRom };
        resize(img, tw, th, filter)
    } else {
        img.clone()
    };
    let data = filtered.pixels().map(|p| p.0[0] as f32 / 255.0).collect();
    Ok(Raster { width: tw as usize, height: th as usize, data })
}

fn rasterize_image(layer: &Layer) -> Result<Raster> {
    let path = layer
        .image_path
        .as_deref()
        .filter(|s| !s.trim().is_empty())
        .ok_or_else(|| anyhow!("Изображение не загружено"))?;
    let meta = std::fs::metadata(path).with_context(|| format!("Файл изображения не найден: {path}"))?;
    if meta.len() > 80 * 1024 * 1024 {
        bail!("Файл изображения больше 80 МБ");
    }
    let bytes = std::fs::read(path).with_context(|| format!("Не удалось прочитать изображение: {path}"))?;
    let img = image::load_from_memory(&bytes).context("Не удалось декодировать изображение. Поддерживаются PNG, JPG, WEBP.")?;
    let gray = img.to_luma8();
    let mut raster = fit_image_raster(&gray)?;
    let contrast = 1.0 + layer.contrast.clamp(-1.0, 1.5);
    let brightness = layer.brightness.clamp(-1.0, 1.0) * 0.5;
    let gamma = layer.gamma.clamp(0.2, 3.0).max(0.05);
    for v in &mut raster.data {
        let mut g = *v;
        if layer.invert {
            g = 1.0 - g;
        }
        g = (g - 0.5) * contrast + 0.5 + brightness;
        g = g.clamp(0.0, 1.0);
        if (gamma - 1.0).abs() > 0.001 {
            g = g.powf(1.0 / gamma);
        }
        *v = g;
    }
    if raster.data.iter().all(|v| *v < 0.004) {
        bail!("После преобразований изображение полностью чёрное");
    }
    Ok(raster)
}

fn rasterize_qr(text: &str) -> Result<Raster> {
    let text = text.trim();
    if text.is_empty() {
        bail!("Введите текст или ссылку для QR-кода");
    }
    if text.len() > 1800 {
        bail!("Слишком длинные данные для QR-кода (максимум около 1800 байт)");
    }
    let code = QrCode::with_error_correction_level(text.as_bytes(), EcLevel::M)
        .map_err(|e| anyhow!("QR-код не помещается в допустимую версию: {e}"))?;
    let modules = code.width();
    let colors = code.to_colors();
    let quiet = 4usize;
    let total_modules = modules + quiet * 2;
    let scale = (780 / total_modules).clamp(2, 7);
    let size = total_modules * scale;
    // Светлые модули и quiet zone = энергия (1.0), тёмные = тишина (0.0).
    // На спектрограмме получается обычный чёрно-белый QR-код.
    let mut data = vec![1.0_f32; size * size];
    for my in 0..modules {
        for mx in 0..modules {
            if colors[my * modules + mx] == qrcode::Color::Dark {
                for py in 0..scale {
                    for px in 0..scale {
                        let x = (mx + quiet) * scale + px;
                        let y = (my + quiet) * scale + py;
                        data[y * size + x] = 0.0;
                    }
                }
            }
        }
    }
    Ok(Raster { width: size, height: size, data })
}

fn morse_code(ch: char) -> Option<&'static str> {
    let ch = ch.to_uppercase().next().unwrap_or(ch);
    let code = match ch {
        'А' | 'A' => ".-", 'Б' | 'B' => "-...", 'В' | 'W' => ".--", 'Г' | 'G' => "--.",
        'Д' | 'D' => "-..", 'Е' | 'E' => ".", 'Ж' | 'V' => "...-", 'З' | 'Z' => "--..",
        'И' | 'I' => "..", 'Й' | 'J' => ".---", 'К' | 'K' => "-.-", 'Л' | 'L' => ".-..",
        'М' | 'M' => "--", 'Н' | 'N' => "-.", 'О' | 'O' => "---", 'П' | 'P' => ".--.",
        'Р' | 'R' => ".-.", 'С' | 'S' => "...", 'Т' | 'T' => "-", 'У' | 'U' => "..-",
        'Ф' | 'F' => "..-.", 'Х' | 'H' => "....", 'Ц' | 'C' => "-.-.", 'Ч' => "---.",
        'Ш' => "----", 'Щ' | 'Q' => "--.-", 'Ъ' => "--.--", 'Ы' | 'Y' => "-.--",
        'Ь' | 'X' => "-..-", 'Э' => "..-..", 'Ю' => "..--", 'Я' => ".-.-", 'Ё' => ".",
        '0' => "-----", '1' => ".----", '2' => "..---", '3' => "...--", '4' => "....-",
        '5' => ".....", '6' => "-....", '7' => "--...", '8' => "---..", '9' => "----.",
        '.' => ".-.-.-", ',' => "--..--", '?' => "..--..", '!' => "-.-.--", '/' => "-..-.",
        '-' => "-....-", '(' => "-.--.", ')' => "-.--.-", ':' => "---...", ';' => "-.-.-.",
        '=' => "-...-", '+' => ".-.-.", '@' => ".--.-.", '&' => ".-...", '\'' => ".----.",
        _ => return None,
    };
    Some(code)
}

fn rasterize_morse(text: &str) -> Result<Raster> {
    let text = text.trim();
    if text.is_empty() {
        bail!("Введите текст для азбуки Морзе");
    }
    // Геометрия: точка 15 px, тире 45 px, зазор внутри символа 5 px.
    const UNIT: usize = 5;
    const DOT: usize = 3 * UNIT;
    const DASH: usize = 9 * UNIT;
    const INTRA: usize = UNIT;
    const INTER: usize = 3 * UNIT;
    const WORD: usize = 7 * UNIT;
    const BAR_H: usize = 16;
    const ROW_GAP: usize = 24;
    const MAX_W: usize = 1240;
    const PAD: usize = 8;

    struct Bar { x: usize, row: usize, w: usize }
    let mut bars: Vec<Bar> = Vec::new();
    let mut row = 0usize;
    let mut x = 0usize;
    let mut max_row_w = 0usize;
    let mut chars = text.chars().peekable();
    while let Some(ch) = chars.next() {
        if ch.is_whitespace() {
            // Серия пробелов = один межсловный интервал.
            while chars.peek().is_some_and(|c| c.is_whitespace()) {
                chars.next();
            }
            x += WORD;
            continue;
        }
        let code = morse_code(ch).ok_or_else(|| anyhow!("Символ «{ch}» не поддерживается азбукой Морзе"))?;
        let dots = code.chars().filter(|c| *c == '.').count();
        let dashes = code.chars().filter(|c| *c == '-').count();
        let symbols = code.len();
        let char_w = dots * DOT + dashes * DASH + symbols.saturating_sub(1) * INTRA;
        if x > 0 && x + char_w > MAX_W {
            max_row_w = max_row_w.max(x.saturating_sub(INTER).saturating_sub(WORD));
            row += 1;
            x = 0;
        }
        for (i, sym) in code.chars().enumerate() {
            let w = if sym == '.' { DOT } else { DASH };
            bars.push(Bar { x, row, w });
            x += w;
            if i + 1 < symbols {
                x += INTRA;
            }
        }
        x += INTER;
    }
    let rows = row + 1;
    let width = (max_row_w.max(x.saturating_sub(INTER)).max(80) + PAD * 2).min(MAX_W + PAD * 2);
    let height = PAD * 2 + rows * BAR_H + (rows.saturating_sub(1)) * ROW_GAP;
    let mut data = vec![0.0_f32; width * height];
    for bar in bars {
        let y0 = PAD + bar.row * (BAR_H + ROW_GAP);
        let x0 = PAD + bar.x;
        // Скруглённые торцы штриха: визуально отличаем точку от тире.
        let radius = BAR_H / 2;
        for yy in 0..BAR_H {
            for xx in 0..bar.w {
                let inside = if bar.w > radius * 2 {
                    if xx < radius {
                        let dx = radius as f32 - xx as f32 - 0.5;
                        let dy = yy as f32 - (radius as f32 - 0.5);
                        dx * dx + dy * dy <= (radius as f32 + 0.5).powi(2)
                    } else if xx >= bar.w - radius {
                        let dx = xx as f32 - (bar.w - radius) as f32 + 0.5;
                        let dy = yy as f32 - (radius as f32 - 0.5);
                        dx * dx + dy * dy <= (radius as f32 + 0.5).powi(2)
                    } else {
                        true
                    }
                } else {
                    // Точка: короткий овал, вписанный в высоту штриха.
                    let dx = (xx as f32 - (bar.w as f32 - 1.0) * 0.5) / (bar.w as f32 * 0.5);
                    let dy = (yy as f32 - (BAR_H as f32 - 1.0) * 0.5) / (BAR_H as f32 * 0.5);
                    dx * dx + dy * dy <= 1.0
                };
                let px = x0 + xx;
                let py = y0 + yy;
                if inside && px < width && py < height {
                    data[py * width + px] = 1.0;
                }
            }
        }
    }
    Ok(Raster { width, height, data })
}

fn rasterize_brush(encoded: &str) -> Result<Raster> {
    let mut data = vec![0.0_f32; BRUSH_WIDTH * BRUSH_HEIGHT];
    if !encoded.trim().is_empty() {
        let bytes = base64::engine::general_purpose::STANDARD
            .decode(encoded.trim())
            .map_err(|_| anyhow!("Маска кисти повреждена: ошибка декодирования"))?;
        if bytes.len() != data.len() {
            bail!("Маска кисти повреждена: ожидалось {} байт", data.len());
        }
        for (dst, src) in data.iter_mut().zip(bytes) {
            *dst = src as f32 / 255.0;
        }
    }
    Ok(Raster { width: BRUSH_WIDTH, height: BRUSH_HEIGHT, data })
}

fn apply_flips(raster: &mut Raster, flip_h: bool, flip_v: bool) {
    if flip_h {
        for y in 0..raster.height {
            let row = &mut raster.data[y * raster.width..(y + 1) * raster.width];
            row.reverse();
        }
    }
    if flip_v {
        for y in 0..raster.height / 2 {
            let a = y * raster.width;
            let b = (raster.height - 1 - y) * raster.width;
            for x in 0..raster.width {
                raster.data.swap(a + x, b + x);
            }
        }
    }
}

pub fn is_empty_content(layer: &Layer) -> bool {
    match layer.kind {
        PayloadKind::Text | PayloadKind::Qr | PayloadKind::Morse => layer.text.trim().is_empty(),
        PayloadKind::Brush => layer.brush_mask.trim().is_empty(),
        PayloadKind::None => true,
        PayloadKind::Image => false,
    }
}

pub fn build_raster(layer: &Layer) -> Result<Raster> {
    let mut raster = match layer.kind {
        PayloadKind::Text => rasterize_text(layer)?,
        PayloadKind::Image => rasterize_image(layer)?,
        PayloadKind::Qr => rasterize_qr(&layer.text)?,
        PayloadKind::Morse => rasterize_morse(&layer.text)?,
        PayloadKind::Brush => rasterize_brush(&layer.brush_mask)?,
        PayloadKind::None => bail!("Режим слоя не выбран"),
    };
    apply_flips(&mut raster, layer.flip_h, layer.flip_v);
    Ok(raster)
}

/// Оценка минимальной толщины штриха в Гц для предупреждения о разрешении FFT.
pub fn estimated_stroke_hz(layer: &Layer, raster: &Raster, _sample_rate: u32) -> f32 {
    let cell_hz = (layer.max_hz - layer.min_hz).abs() / raster.height.max(1) as f32;
    match layer.kind {
        PayloadKind::Text => {
            let px_thickness = (layer.font_size * 0.075 + layer.outline * 1.5).max(1.0);
            px_thickness * cell_hz
        }
        _ => 1.0 * cell_hz,
    }
}

pub fn check_glyphs(font_id: &str, text: &str) -> Result<Vec<char>> {
    missing_glyphs(font_id, text)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::model::Layer;

    #[test]
    fn builtin_font_rasterizes_latin_and_cyrillic() {
        let mut layer = Layer::new_text(1);
        layer.text = "SPECTRO\nПРИВЕТ".into();
        let raster = rasterize_text(&layer).unwrap();
        assert!(raster.width > 100 && raster.width <= MAX_TEXT_W);
        assert!(raster.height > 80 && raster.height <= MAX_TEXT_H);
        assert!(raster.data.iter().filter(|v| **v > 0.5).count() > 2000);
        assert!(missing_glyphs("builtin:russo", "Привет, мир! 123").unwrap().is_empty());
    }

    #[test]
    fn builtin_fonts_report_full_latin_and_cyrillic_support() {
        for builtin in BUILTIN_FONTS {
            let font = parse_font(builtin.bytes).unwrap();
            assert!(font_supports_basic_latin(&font), "{} lacks basic Latin", builtin.name);
            assert!(font_supports_extended_latin(&font), "{} lacks extended Latin", builtin.name);
            assert!(font_supports_cyrillic(&font), "{} lacks Cyrillic", builtin.name);
        }
    }

    #[test]
    fn qr_and_morse_generate_valid_rasters() {
        let mut layer = Layer::new_text(1);
        layer.kind = PayloadKind::Qr;
        layer.text = "https://example.test/arg?key=spectro".into();
        let qr = rasterize_qr(&layer.text).unwrap();
        assert_eq!(qr.width, qr.height);
        assert!(qr.data.iter().any(|v| *v < 0.1));
        assert!(qr.data.iter().any(|v| *v > 0.9));

        layer.kind = PayloadKind::Morse;
        layer.text = "SOS SPECTRO 2026".into();
        let morse = build_raster(&layer).unwrap();
        assert!(morse.width > 200 && morse.height >= 40);
        assert!(morse.data.iter().any(|v| *v > 0.5));
    }

    #[test]
    fn image_processing_invert_and_gamma_are_applied() {
        let dir = std::env::temp_dir().join("spectrostego_tests");
        std::fs::create_dir_all(&dir).unwrap();
        let path = dir.join("gradient.png");
        let img = image::GrayImage::from_fn(80, 40, |x, _| image::Luma([(x * 3) as u8]));
        img.save(&path).unwrap();
        let mut layer = Layer::new_text(1);
        layer.kind = PayloadKind::Image;
        layer.image_path = Some(path.to_string_lossy().to_string());
        layer.contrast = 0.0;
        let normal = rasterize_image(&layer).unwrap();
        layer.invert = true;
        let inverted = rasterize_image(&layer).unwrap();
        assert!(normal.data[5] < normal.data[normal.width - 5]);
        assert!(inverted.data[5] > inverted.data[inverted.width - 5]);
    }

    #[test]
    fn brush_mask_decodes_and_flips() {
        let mut bytes = vec![0_u8; BRUSH_WIDTH * BRUSH_HEIGHT];
        bytes[0] = 255;
        bytes[BRUSH_WIDTH - 1] = 128;
        let encoded = base64::engine::general_purpose::STANDARD.encode(&bytes);
        let mut layer = Layer::new_text(1);
        layer.kind = PayloadKind::Brush;
        layer.brush_mask = encoded;
        let raster = build_raster(&layer).unwrap();
        assert_eq!((raster.width, raster.height), (BRUSH_WIDTH, BRUSH_HEIGHT));
        assert!((raster.data[0] - 1.0).abs() < 0.001);
        assert!((raster.data[BRUSH_WIDTH - 1] - 128.0 / 255.0).abs() < 0.001);
        layer.flip_h = true;
        let flipped = build_raster(&layer).unwrap();
        assert!((flipped.data[0] - 128.0 / 255.0).abs() < 0.001);
        assert!((flipped.data[BRUSH_WIDTH - 1] - 1.0).abs() < 0.001);
        layer.flip_h = false;
        layer.flip_v = true;
        let vertical = build_raster(&layer).unwrap();
        let last_row = (BRUSH_HEIGHT - 1) * BRUSH_WIDTH;
        assert!((vertical.data[last_row] - 1.0).abs() < 0.001);
    }

    #[test]
    fn none_mode_is_not_rasterized() {
        let mut layer = Layer::new_text(1);
        layer.kind = PayloadKind::None;
        assert!(build_raster(&layer).is_err());
    }

    #[test]
    fn empty_content_is_detected_for_text_qr_morse_and_brush() {
        let mut layer = Layer::new_text(1);
        layer.text = " \n\t ".into();
        assert!(is_empty_content(&layer));
        layer.kind = PayloadKind::Qr;
        assert!(is_empty_content(&layer));
        layer.kind = PayloadKind::Morse;
        assert!(is_empty_content(&layer));
        layer.text = "A".into();
        assert!(!is_empty_content(&layer));
        layer.kind = PayloadKind::Brush;
        assert!(is_empty_content(&layer));
        layer.brush_mask = base64::engine::general_purpose::STANDARD.encode(vec![1_u8; BRUSH_WIDTH * BRUSH_HEIGHT]);
        assert!(!is_empty_content(&layer));
    }

    #[test]
    fn qr_encodes_utf8_and_limits_data_by_bytes() {
        let text = "Привет, мир! ".repeat(60);
        let raster = rasterize_qr(&text).unwrap();
        assert_eq!(raster.width, raster.height);
        assert!(raster.data.iter().any(|v| *v > 0.9));

        let valid = "a".repeat(1800);
        assert!(rasterize_qr(&valid).is_ok());
        let oversized = "я".repeat(901);
        let error = rasterize_qr(&oversized).unwrap_err().to_string();
        assert!(error.contains("1800"));
    }
}
