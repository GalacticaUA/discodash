use tauri::AppHandle;

use crate::models::storage::{MessagesFile, SettingsFile, TemplatesFile, WebhooksFile};
use crate::storage;

fn paths(app: &AppHandle) -> Result<crate::storage::StoragePaths, String> {
    storage::resolve_paths(app).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn load_settings(app: AppHandle) -> Result<SettingsFile, String> {
    let paths = paths(&app)?;
    storage::ensure_storage_layout(&paths).map_err(|e| e.to_string())?;
    storage::load_settings(&paths).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn save_settings(app: AppHandle, settings: SettingsFile) -> Result<SettingsFile, String> {
    let paths = paths(&app)?;
    storage::ensure_storage_layout(&paths).map_err(|e| e.to_string())?;
    storage::save_settings(&paths, settings).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn load_messages(app: AppHandle) -> Result<MessagesFile, String> {
    let paths = paths(&app)?;
    storage::ensure_storage_layout(&paths).map_err(|e| e.to_string())?;
    storage::load_messages(&paths).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn save_messages(app: AppHandle, messages: MessagesFile) -> Result<MessagesFile, String> {
    let paths = paths(&app)?;
    storage::ensure_storage_layout(&paths).map_err(|e| e.to_string())?;
    storage::save_messages(&paths, messages).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn load_templates(app: AppHandle) -> Result<TemplatesFile, String> {
    let paths = paths(&app)?;
    storage::ensure_storage_layout(&paths).map_err(|e| e.to_string())?;
    storage::load_templates(&paths).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn save_templates(app: AppHandle, templates: TemplatesFile) -> Result<TemplatesFile, String> {
    let paths = paths(&app)?;
    storage::ensure_storage_layout(&paths).map_err(|e| e.to_string())?;
    storage::save_templates(&paths, templates).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn load_webhooks(app: AppHandle) -> Result<WebhooksFile, String> {
    let paths = paths(&app)?;
    storage::ensure_storage_layout(&paths).map_err(|e| e.to_string())?;
    storage::load_webhooks(&paths).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn save_webhooks(app: AppHandle, webhooks: WebhooksFile) -> Result<WebhooksFile, String> {
    let paths = paths(&app)?;
    storage::ensure_storage_layout(&paths).map_err(|e| e.to_string())?;
    storage::save_webhooks(&paths, webhooks).map_err(|e| e.to_string())
}
