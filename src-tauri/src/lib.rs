mod commands;
mod error;
mod models;
mod security;
mod storage;
mod webhooks;

use tauri::Manager;

use crate::error::AppResult;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            initialize_app(app.handle())?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::app::get_app_bootstrap,
            commands::storage::load_settings,
            commands::storage::save_settings,
            commands::storage::load_messages,
            commands::storage::save_messages,
            commands::storage::load_templates,
            commands::storage::save_templates,
            commands::storage::load_webhooks,
            commands::storage::save_webhooks,
            commands::webhooks::list_webhooks,
            commands::webhooks::create_webhook,
            commands::webhooks::update_webhook,
            commands::webhooks::delete_webhook,
            commands::webhooks::set_active_webhook,
            commands::webhooks::test_webhook,
        ])
        .run(tauri::generate_context!())
        .expect("error while running HookStudio");
}

fn initialize_app(app: &tauri::AppHandle) -> AppResult<()> {
    let data_dir = storage::initialize(app)?;
    // Keep a visible trace in dev for storage path confirmation; no secrets logged.
    if cfg!(debug_assertions) {
        eprintln!("[HookStudio] storage initialized at: {}", data_dir.display());
    }
    Ok(())
}
