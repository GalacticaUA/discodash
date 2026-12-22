use serde::{Deserialize, Serialize};

use crate::error::{AppError, AppResult};
use crate::models::storage::{WebhookRecord, WebhooksFile};
use crate::security::SecretStore;
use crate::storage::{self, StoragePaths};

const MAX_NAME_LEN: usize = 80;
const MAX_GROUP_LEN: usize = 40;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct WebhookView {
    pub id: String,
    pub name: String,
    pub group: String,
    pub secret_ref: String,
    pub has_secret: bool,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct WebhooksState {
    pub webhooks: Vec<WebhookView>,
    pub active_webhook_id: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct WebhookTestResult {
    pub ok: bool,
    pub message: String,
    pub webhook_name: Option<String>,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CreateWebhookInput {
    pub name: String,
    pub group: Option<String>,
    pub url: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateWebhookInput {
    pub id: String,
    pub name: String,
    pub group: Option<String>,
    pub url: Option<String>,
}

pub fn list_webhooks(paths: &StoragePaths, store: &dyn SecretStore) -> AppResult<WebhooksState> {
    let file = storage::load_webhooks(paths)?;
    let settings = storage::load_settings(paths)?;
    let active_webhook_id = settings
        .active_webhook_id
        .filter(|id| file.webhooks.iter().any(|w| &w.id == id));

    let mut webhooks = Vec::with_capacity(file.webhooks.len());
    for record in file.webhooks {
        let has_secret = store
            .get_secret(&record.secret_ref)
            .map_err(|_| AppError::InvalidData {
                path: "os-credential-store".into(),
                message: "Failed to access the OS credential store.".to_string(),
            })?
            .is_some();
        webhooks.push(WebhookView {
            id: record.id,
            name: record.name,
            group: record.group,
            secret_ref: record.secret_ref,
            has_secret,
            created_at: record.created_at,
            updated_at: record.updated_at,
        });
    }

    Ok(WebhooksState {
        webhooks,
        active_webhook_id,
    })
}

pub fn create_webhook(
    paths: &StoragePaths,
    store: &dyn SecretStore,
    input: CreateWebhookInput,
    now: &str,
) -> AppResult<WebhookView> {
    let name = validate_name(&input.name)?;
    let group = normalize_group(input.group.as_deref())?;
    let url = validate_webhook_url(&input.url)?;

    let mut file = storage::load_webhooks(paths)?;
    let id = generate_id("wh");
    let secret_ref = format!("hookstudio/webhook/{id}");

    store.set_secret(&secret_ref, &url).map_err(|_| AppError::InvalidData {
        path: "os-credential-store".into(),
        message: "Failed to save the webhook URL in the OS credential store.".to_string(),
    })?;

    let record = WebhookRecord {
        id: id.clone(),
        name,
        secret_ref: secret_ref.clone(),
        group,
        created_at: now.to_string(),
        updated_at: now.to_string(),
    };
    file.webhooks.push(record.clone());
    storage::save_webhooks(paths, file)?;

    // If no active webhook yet, make the first one active.
    let mut settings = storage::load_settings(paths)?;
    if settings.active_webhook_id.is_none() {
        settings.active_webhook_id = Some(id);
        storage::save_settings(paths, settings)?;
    }

    Ok(WebhookView {
        id: record.id,
        name: record.name,
        group: record.group,
        secret_ref: record.secret_ref,
        has_secret: true,
        created_at: record.created_at,
        updated_at: record.updated_at,
    })
}

pub fn update_webhook(
    paths: &StoragePaths,
    store: &dyn SecretStore,
    input: UpdateWebhookInput,
    now: &str,
) -> AppResult<WebhookView> {
    let name = validate_name(&input.name)?;
    let group = normalize_group(input.group.as_deref())?;
    let url = match input.url.as_deref() {
        Some(value) if !value.trim().is_empty() => Some(validate_webhook_url(value)?),
        _ => None,
    };

    let mut file = storage::load_webhooks(paths)?;
    let Some(index) = file.webhooks.iter().position(|w| w.id == input.id) else {
        return Err(AppError::InvalidData {
            path: "webhooks.json".into(),
            message: "The selected webhook was not found.".to_string(),
        });
    };

    if let Some(url) = url {
        let secret_ref = file.webhooks[index].secret_ref.clone();
        store
            .set_secret(&secret_ref, &url)
            .map_err(|_| AppError::InvalidData {
                path: "os-credential-store".into(),
                message: "Failed to save the webhook URL in the OS credential store.".to_string(),
            })?;
    }

    let record = &mut file.webhooks[index];
    record.name = name;
    record.group = group;
    record.updated_at = now.to_string();
    let updated = record.clone();
    storage::save_webhooks(paths, file)?;

    let has_secret = store
        .get_secret(&updated.secret_ref)
        .map_err(|_| AppError::InvalidData {
            path: "os-credential-store".into(),
            message: "Failed to access the OS credential store.".to_string(),
        })?
        .is_some();

    Ok(WebhookView {
        id: updated.id,
        name: updated.name,
        group: updated.group,
        secret_ref: updated.secret_ref,
        has_secret,
        created_at: updated.created_at,
        updated_at: updated.updated_at,
    })
}

pub fn delete_webhook(paths: &StoragePaths, store: &dyn SecretStore, id: &str) -> AppResult<()> {
    let mut file = storage::load_webhooks(paths)?;
    let Some(index) = file.webhooks.iter().position(|w| w.id == id) else {
        return Err(AppError::InvalidData {
            path: "webhooks.json".into(),
            message: "The selected webhook was not found.".to_string(),
        });
    };

    let secret_ref = file.webhooks[index].secret_ref.clone();
    store
        .delete_secret(&secret_ref)
        .map_err(|_| AppError::InvalidData {
            path: "os-credential-store".into(),
            message: "Failed to delete the webhook URL from the OS credential store.".to_string(),
        })?;

    file.webhooks.remove(index);
    storage::save_webhooks(paths, file)?;

    let mut settings = storage::load_settings(paths)?;
    if settings.active_webhook_id.as_deref() == Some(id) {
        settings.active_webhook_id = None;
        storage::save_settings(paths, settings)?;
    }

    Ok(())
}

pub fn set_active_webhook(paths: &StoragePaths, id: Option<String>) -> AppResult<Option<String>> {
    let file = storage::load_webhooks(paths)?;
    let mut settings = storage::load_settings(paths)?;

    let next = match id {
        Some(value) if !value.trim().is_empty() => {
            if !file.webhooks.iter().any(|w| w.id == value) {
                return Err(AppError::InvalidData {
                    path: "webhooks.json".into(),
                    message: "The selected webhook was not found.".to_string(),
                });
            }
            Some(value)
        }
        _ => None,
    };

    settings.active_webhook_id = next.clone();
    storage::save_settings(paths, settings)?;
    Ok(next)
}

pub async fn test_webhook(
    paths: &StoragePaths,
    store: &dyn SecretStore,
    id: &str,
) -> AppResult<WebhookTestResult> {
    let file = storage::load_webhooks(paths)?;
    let Some(record) = file.webhooks.iter().find(|w| w.id == id).cloned() else {
        return Err(AppError::InvalidData {
            path: "webhooks.json".into(),
            message: "The selected webhook was not found.".to_string(),
        });
    };

    let url = store
        .get_secret(&record.secret_ref)
        .map_err(|_| AppError::InvalidD

pub fn validate_name(name: &str) -> AppResult<String> {
    let trimmed = name.trim();
    if trimmed.is_empty() {
        return Err(AppError::InvalidData {
            path: "name".into(),
            message: "Webhook name is required.".to_string(),
        });
    }
    if trimmed.chars().count() > MAX_NAME_LEN {
        return Err(AppError::InvalidData {
            path: "name".into(),
            message: format!("Webhook name must be {MAX_NAME_LEN} characters or fewer."),
        });
    }
    Ok(trimmed.to_string())
}

pub fn normalize_group(group: Option<&str>) -> AppResult<String> {
    let trimmed = group.unwrap_or("").trim();
    if trimmed.chars().count() > MAX_GROUP_LEN {
        return Err(AppError::InvalidData {
            path: "group".into(),
            message: format!("Group name must be {MAX_GROUP_LEN} characters or fewer."),
        });
    }
    Ok(trimmed.to_string())
}

pub fn validate_webhook_url(url: &str) -> AppResult<String> {
    let trimmed = url.trim();
    if trimmed.is_empty() {
        return Err(AppError::InvalidData {
            path: "url".into(),
            message: "Webhook URL is required.".to_string(),
        });
    }

    let parsed = reqwest::Url::parse(trimmed).map_err(|_| AppError::InvalidData {
        path: "url".into(),
        message: "Webhook URL is not valid.".to_string(),
    })?;

    let host_ok = matches!(
        parsed.host_str(),
        Some("discord.com")
            | Some("discordapp.com")
            | Some("canary.discord.com")
            | Some("ptb.discord.com")
    );
    let scheme_ok = parsed.scheme() == "https";
    let mut segments = parsed
        .path_segments()
        .ok_or_else(|| AppError::InvalidData {
            path: "url".into(),
            message: "Webhook URL is not a valid Discord webhook URL.".to_string(),
        })?;
    // expected: /api/webhooks/{id}/{token}
    let s1 = segments.next().unwrap_or_default();
    let s2 = segments.next().unwrap_or_default();
    let id = segments.next().unwrap_or_default();
    let token = segments.next().unwrap_or_default();
    let extra = segments.next();

    let path_ok =
        s1 == "api" && s2 == "webhooks" && !id.is_empty() && !token.is_empty() && extra.is_none();
    let id_ok = id.chars().all(|c| c.is_ascii_digit());
    let token_ok = token
        .chars()
        .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_');

    if !scheme_ok || !host_ok || !path_ok || !id_ok || !token_ok {
        return Err(AppError::InvalidData {
            path: "url".into(),
            message: "Webhook URL is not a valid Discord webhook URL.".to_string(),
        });
    }

    Ok(trimmed.to_string())
}

pub fn generate_id(prefix: &str) -> String {
    use std::time::{SystemTime, UNIX_EPOCH};
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default();
    let nanos = now.subsec_nanos();
    let secs = now.as_secs();
    format!("{prefix}-{secs}-{nanos}")
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashMap;
    use std::sync::Mutex;
    use tempfile::tempdir;

    #[derive(Default)]
    struct MockStore {
        map: Mutex<HashMap<String, String>>,
        fail_get: bool,
    }

    impl SecretStore for MockStore {
        fn set_secret(&self, key: &str, value: &str) -> Result<(), String> {
            self.map
                .lock()
                .unwrap()
                .insert(key.to_string(), value.to_string());
            Ok(())
        }

        fn get_secret(&self, key: &str) -> Result<Option<String>, String> {
            if self.fail_get {
                return Err("boom".into());
            }
            Ok(self.map.lock().unwrap().get(key).cloned())
        }

        fn delete_secret(&self, key: &str) -> Result<(), String> {
            self.map.lock().unwrap().remove(key);
            Ok(())
        }
    }

    fn paths() -> (tempfile::TempDir, StoragePaths) {
        let dir = tempdir().expect("tempdir");
        let paths = storage::paths_for_data_dir(dir.path().to_path_buf());
        storage::ensure_storage_layout(&paths).expect("layout");
        (dir, paths)
    }

    #[test]
    fn validates_discord_webhook_urls() {
        assert!(validate_webhook_url("https://discord.com/api/webhooks/123456/abc_DEF-123").is_ok());
        assert!(validate_webhook_url("https://discordapp.com/api/webhooks/1/token").is_ok());
        assert!(validate_webhook_url("http://discord.com/api/webhooks/1/token").is_err());
        assert!(validate_webhook_url("https://example.com/api/webhooks/1/token").is_err());
        assert!(validate_webhook_url("https://discord.com/api/webhooks/notnum/token").is_err());
        assert!(validate_webhook_url("https://discord.com/api/webhooks/123").is_err());
    }

    #[test]
    fn create_list_update_delete_webhook() {
        let (_dir, paths) = paths();
        let store = MockStore::default();
        let created = create_webhook(
            &paths,
            &store,
            CreateWebhookInput {
                name: " My Hook ".into(),
                group: Some("Alerts".into()),
                url: "https://discord.com/api/webhooks/123456/abc_DEF".into(),
            },
            "2026-01-01T00:00:00Z",
        )
        .expect("create");

        assert_eq!(created.name, "My Hook");
        assert_eq!(created.group, "Alerts");
        assert!(created.has_secret);

        let listed = list_webhooks(&paths, &store).expect("list");
        assert_eq!(listed.webhooks.len(), 1);
        assert_eq!(listed.active_webhook_id.as_deref(), Some(created.id.as_str()));

        let updated = update_webhook(
            &paths,
            &store,
            UpdateWebhookInput {
                id: created.id.clone(),
                name: "Renamed".into(),
                group: Some("Ops".into()),
                url: None,
            },
            "2026-01-02T00:00:00Z",
        )
        .expect("update");
        assert_eq!(updated.name, "Renamed");
        assert_eq!(updated.group, "Ops");

        delete_webhook(&paths, &store, &created.id).expect("delete");
        let listed2 = list_webhooks(&paths, &store).expect("list2");
        assert!(listed2.webhooks.is_empty());
        assert!(listed2.active_webhook_id.is_none());
    }

    #[test]
    fn set_active_webhook_validates_presence() {
        let (_dir, paths) = paths();
        let err = set_active_webhook(&paths, Some("missing".into())).expect_err("missing");
        assert!(err.to_string().contains("not found"));
    }
}
