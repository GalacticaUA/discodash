use tauri::AppHandle;

use crate::security::store_for_runtime;
use crate::storage;
use crate::webhooks::{
    self, CreateWebhookInput, UpdateWebhookInput, WebhookTestResult, WebhookView, WebhooksState,
};

fn now_iso_like() -> String {
    // No time crate in foundation; unix timestamp is sufficient for local metadata ordering.
    use std::time::{SystemTime, UNIX_EPOCH};
    let secs = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    format!("{secs}")
}

#[tauri::command]
pub fn list_webhooks(app: AppHandle) -> Result<WebhooksState, String> {
    let paths = storage::resolve_paths(&app).map_err(|e| e.to_string())?;
    storage::ensure_storage_layout(&paths).map_err(|e| e.to_string())?;
    let store = store_for_runtime();
    webhooks::list_webhooks(&paths, &store).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn create_webhook(app: AppHandle, input: CreateWebhookInput) -> Result<WebhookView, String> {
    let paths = storage::resolve_paths(&app).map_err(|e| e.to_string())?;
    storage::ensure_storage_layout(&paths).map_err(|e| e.to_string())?;
    let store = store_for_runtime();
    webhooks::create_webhook(&paths, &store, input, &now_iso_like()).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn update_webhook(app: AppHandle, input: UpdateWebhookInput) -> Result<WebhookView, String> {
    let paths = storage::resolve_paths(&app).map_err(|e| e.to_string())?;
    storage::ensure_storage_layout(&paths).map_err(|e| e.to_string())?;
    let store = store_for_runtime();
    webhooks::update_webhook(&paths, &store, input, &now_iso_like()).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn delete_webhook(app: AppHandle, id: String) -> Result<(), String> {
    let paths = storage::resolve_paths(&app).map_err(|e| e.to_string())?;
    storage::ensure_storage_layout(&paths).map_err(|e| e.to_string())?;
    let store = store_for_runtime();
    webhooks::delete_webhook(&paths, &store, &id).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn set_active_webhook(app: AppHandle, id: Option<String>) -> Result<Option<String>, String> {
    let paths = storage::resolve_paths(&app).map_err(|e| e.to_string())?;
    storage::ensure_storage_layout(&paths).map_err(|e| e.to_string())?;
    webhooks::set_active_webhook(&paths, id).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn test_webhook(app: AppHandle, id: String) -> Result<WebhookTestResult, String> {
    let paths = storage::resolve_paths(&app).map_err(|e| e.to_string())?;
    storage::ensure_storage_layout(&paths).map_err(|e| e.to_string())?;
    let store = store_for_runtime();
    webhooks::test_webhook(&paths, &store, &id)
        .await
        .map_err(|e| e.to_string())
}
