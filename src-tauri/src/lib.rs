use tauri::Manager;

pub mod audio;
pub mod commands;
pub mod dsp;
pub mod engine;
pub mod export;
pub mod model;
pub mod payload;

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .manage(engine::AppState::new())
        .invoke_handler(tauri::generate_handler![
            commands::load_audio,
            commands::generate_drone,
            commands::convert_rate,
            commands::render_preview,
            commands::get_playback,
            commands::export_audio,
            commands::get_fonts,
            commands::check_glyphs,
            commands::paste_image,
            commands::save_text_file,
            commands::read_text_file,
            commands::cancel_render,
            commands::open_help_window,
            commands::sync_help_language,
            commands::save_png_snapshot,
        ])
        .on_window_event(|window, event| {
            if window.label() == "main" && matches!(event, tauri::WindowEvent::CloseRequested { .. }) {
                window.app_handle().exit(0);
            }
        })
        .run(tauri::generate_context!())
        .expect("Не удалось запустить SpectroStego");
}
