use serde::Serialize;
use tauri::AppHandle;

use crate::models::storage::CURRENT_SCHEMA_VERSION;
use crate::storage;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppBootstrap {
    pub app_name: String,
    pub version: String,
    pub schema_version: u32,
    pub storage_ready: bool,
    pub message: String,
}

#[tauri::command]
pub fn get_app_bootstrap(app: AppHandle) -> Result<AppBootstrap, String> {
    // Ensure storage exists when the frontend asks for bootstrap state.
    // This keeps initialization explicit and avoids hidden work at render time.
    storage::initialize(&app).map_err(|error| error.to_string())?;

    Ok(AppBootstrap {
        app_name: "HookStudio".to_string(),
        version: env!("CARGO_PKG_VERSION").to_string(),
        schema_version: CURRENT_SCHEMA_VERSION,
        storage_ready: true,
        message: "Local storage is initialized and the Tauri backend is ready.".to_string(),
    })
}
