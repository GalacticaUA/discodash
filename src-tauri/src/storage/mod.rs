pub mod json_store;

use std::fs;
use std::path::{Path, PathBuf};

use serde::Serialize;
use serde::de::DeserializeOwned;
use tauri::{AppHandle, Manager};

use crate::error::{AppError, AppResult};
use crate::models::storage::{
    MessagesFile, SettingsFile, TemplatesFile, WebhooksFile, CURRENT_SCHEMA_VERSION,
};

const SETTINGS_FILE: &str = "settings.json";
const MESSAGES_FILE: &str = "messages.json";
const WEBHOOKS_FILE: &str = "webhooks.json";
const TEMPLATES_FILE: &str = "templates.json";
const BACKUP_DIR: &str = "backups";

#[derive(Debug, Clone)]
pub struct StoragePaths {
    pub data_dir: PathBuf,
    pub settings: PathBuf,
    pub messages: PathBuf,
    pub webhooks: PathBuf,
    pub templates: PathBuf,
    pub backups_dir: PathBuf,
}

/// Initializes local JSON storage files in the OS app-data directory.
/// - Creates missing files only (never overwrites existing user data)
/// - Validates readable files
/// - Backs up + recovers corrupted/unreadable JSON files to defaults
pub fn initialize(app: &AppHandle) -> AppResult<PathBuf> {
    let paths = resolve_paths(app)?;
    ensure_storage_layout(&paths)?;

    load_or_recover::<SettingsFile, _>(&paths.settings, SettingsFile::default, |v| v.normalized())?;
    load_or_recover::<MessagesFile, _>(&paths.messages, MessagesFile::default, |v| v.normalized())?;
    load_or_recover::<WebhooksFile, _>(&paths.webhooks, WebhooksFile::default, |v| v.normalized())?;
    load_or_recover::<TemplatesFile, _>(
        &paths.templates,
        TemplatesFile::default,
        |v| v.normalized(),
    )?;

    Ok(paths.data_dir)
}

pub fn resolve_data_dir(app: &AppHandle) -> AppResult<PathBuf> {
    app.path()
        .app_data_dir()
        .map_err(|_| AppError::AppDataDirUnavailable)
}

pub fn resolve_paths(app: &AppHandle) -> AppResult<StoragePaths> {
    let data_dir = resolve_data_dir(app)?;
    Ok(paths_for_data_dir(data_dir))
}

pub fn paths_for_data_dir(data_dir: PathBuf) -> StoragePaths {
    StoragePaths {
        settings: data_dir.join(SETTINGS_FILE),
        messages: data_dir.join(MESSAGES_FILE),
        webhooks: data_dir.join(WEBHOOKS_FILE),
        templates: data_dir.join(TEMPLATES_FILE),
        backups_dir: data_dir.join(BACKUP_DIR),
        data_dir,
    }
}

pub fn ensure_storage_layout(paths: &StoragePaths) -> AppResult<()> {
    fs::create_dir_all(&paths.data_dir).map_err(|source| AppError::CreateDir {
        path: paths.data_dir.clone(),
        source,
    })?;
    fs::create_dir_all(&paths.backups_dir).map_err(|source| AppError::CreateDir {
        path: paths.backups_dir.clone(),
        source,
    })?;
    Ok(())
}

pub fn settings_schema_version() -> u32 {
    CURRENT_SCHEMA_VERSION
}

pub fn load_settings(paths: &StoragePaths) -> AppResult<SettingsFile> {
    load_or_recover::<SettingsFile, _>(&paths.settings, SettingsFile::default, |v| v.normalized())
}

pub fn save_settings(paths: &StoragePaths, settings: SettingsFile) -> AppResult<SettingsFile> {
    let normalized = settings.normalized();
    json_store::write_json_atomic(&paths.settings, &normalized)?;
    Ok(normalized)
}

pub fn load_messages(paths: &StoragePaths) -> AppResult<MessagesFile> {
    load_or_recover::<MessagesFile, _>(&paths.messages, MessagesFile::default, |v| v.normalized())
}

pub fn save_messages(paths: &StoragePaths, messages: MessagesFile) -> AppResult<MessagesFile> {
    let normalized = messages.normalized();
    json_store::write_json_atomic(&paths.messages, &normalized)?;
    Ok(normalized)
}

pub fn load_webhooks(paths: &StoragePaths) -> AppResult<WebhooksFile> {
    load_or_recover::<WebhooksFile, _>(&paths.webhooks, WebhooksFile::default, |v| v.normalized())
}

pub fn save_webhooks(paths: &StoragePaths, webhooks: WebhooksFile) -> AppResult<WebhooksFile> {
    let normalized = webhooks.normalized();
    validate_webhooks(&normalized)?;
    json_store::write_json_atomic(&paths.webhooks, &normalized)?;
    Ok(normalized)
}

pub fn load_templates(paths: &StoragePaths) -> AppResult<TemplatesFile> {
    load_or_recover::<TemplatesFile, _>(
        &paths.templates,
        TemplatesFile::default,
        |v| v.normalized(),
    )
}

pub fn save_templates(paths: &StoragePaths, templates: TemplatesFile) -> AppResult<TemplatesFile> {
    let normalized = templates.normalized();
    json_store::write_json_atomic(&paths.templates, &normalized)?;
    Ok(normalized)
}

fn validate_webhooks(file: &WebhooksFile) -> AppResult<()> {
    // Defense in depth: metadata JSON must never contain secret webhook URLs.
    for webhook in &file.webhooks {
        if looks_like_webhook_url(&webhook.name) || looks_like_webhook_url(&webhook.secret_ref) {
            return Err(AppError::InvalidData {
                path: PathBuf::from(WEBHOOKS_FILE),
                message:
                    "webhook metadata must not contain webhook URLs; store secrets in OS credential storage"
                        .to_string(),
            });
        }
    }
    Ok(())
}

fn looks_like_webhook_url(value: &str) -> bool {
    let lower = value.to_lowercase();
    lower.contains("discord.com/api/webhooks/") || lower.contains("discordapp.com/api/webhooks/")
}

/// Loads JSON if present and valid. If missing, creates default.
/// If corrupted/unreadable/invalid JSON, backs up the bad file and recreates a default.
fn load_or_recover<T, FNormalize>(
    path: &Path,
    default_value: fn() -> T,
    normalize: FNormalize,
) -> AppResult<T>
where
    T: DeserializeOwned + Serialize,
    FNormalize: Fn(T) -> T,
{
    if !path.exists() {
        let value = normalize(default_value());
        json_store::write_json_atomic(path, &value)?;
        return Ok(value);
    }

    match json_store::read_json::<T>(path) {
        Ok(value) => {
            let normalized = normalize(value);
            // Persist normalized/migrated shape only when the serialized form changes.
            // This keeps schema consistent without rewriting identical user data on every load.
            let existing = fs::read_to_string(path).map_err(|source| AppError::ReadFile {
                path: path.to_path_buf(),
                source,
            })?;
            let normalized_json =
                serde_json::to_string_pretty(&normalized).map_err(|source| AppError::SerializeJson {
                    path: path.to_path_buf(),
                    source,
                })?;
            if existing != format!("{normalized_json}\n") {
                json_store::write_json_atomic(path, &normalized)?;
            }
            Ok(normalized)
        }
        Err(err) => {
            if is_recoverable_data_error(&err) {
                backup_corrupt_file(path)?;
                let value = normalize(default_value());
                json_store::write_json_atomic(path, &value)?;
                Ok(value)
            } else {
                Err(err)
            }
        }
    }
}

fn is_recoverable_data_error(error: &AppError) -> bool {
    matches!(
        error,
        AppError::ParseJson { .. } | AppError::InvalidData { .. }
    )
}

fn backup_corrupt_file(path: &Path) -> AppResult<Option<PathBuf>> {
    if !path.exists() {
        return Ok(None);
    }

    let parent = path.parent().ok_or_else(|| AppError::WriteFile {
        path: path.to_path_buf(),
        source: std::io::Error::other("path has no parent directory"),
    })?;
    let backups_dir = parent.join(BACKUP_DIR);
    fs::create_dir_all(&backups_dir).map_err(|source| AppError::CreateDir {
        path: backups_dir.clone(),
        source,
    })?;

    let file_name = path
        .file_name()
        .and_then(|name| name.to_str())
        .unwrap_or("corrupt.json");
    let stamp = chrono_like_timestamp();
    let backup_name = format!("{file_name}.corrupt-{stamp}.bak");
    let backup_path = unique_backup_path(backups_dir.join(backup_name));

    fs::copy(path, &backup_path).map_err(|source| AppError::WriteFile {
        path: backup_path.clone(),
        source,
    })?;

    // Remove corrupted original so a clean default can be written.
    // Backup preserves original contents for manual recovery.
    fs::remove_file(path).map_err(|source| AppError::WriteFile {
        path: path.to_path_buf(),
        source,
    })?;

    Ok(Some(backup_path))
}

fn unique_backup_path(path: PathBuf) -> PathBuf {
    if !path.exists() {
        return path;
    }
    let parent = path.parent().map(Path::to_path_buf).unwrap_or_default();
    let stem = path
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("backup.bak");
    for i in 1..1000 {
        let candidate = parent.join(format!("{stem}.{i}"));
        if !candidate.exists() {
            return candidate;
        }
    }
    path
}

fn chrono_like_timestamp() -> String {
    // Avoid adding a time crate for this foundation; unix timestamp is sufficient.
    use std::time::{SystemTime, UNIX_EPOCH};
    let secs = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    format!("{secs}")
}

pub fn data_file_names() -> [&'static str; 4] {
    [SETTINGS_FILE, MESSAGES_FILE, WEBHOOKS_FILE, TEMPLATES_FILE]
}

pub fn is_known_data_file(path: &Path) -> bool {
    path.file_name()
        .and_then(|name| name.to_str())
        .is_some_and(|name| data_file_names().contains(&name))
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::storage::{MessageRecord, TemplateRecord, WebhookRecord};
    use tempfile::tempdir;

    fn sample_paths() -> (tempfile::TempDir, StoragePaths) {
        let dir = tempdir().expect("temp dir");
        let paths = paths_for_data_dir(dir.path().to_path_buf());
        ensure_storage_layout(&paths).expect("layout");
        (dir, paths)
    }

    #[test]
    fn creates_missing_files_with_defaults() {
        let (_dir, paths) = sample_paths();
        let settings = load_settings(&paths).expect("settings load");
        let messages = load_messages(&paths).expect("messages load");
        let webhooks = load_webhooks(&paths).expect("webhooks load");
        let templates = load_templates(&paths).expect("templates load");

        assert!(paths.settings.exists());
        assert!(paths.messages.exists());
        assert!(paths.webhooks.exists());
        assert!(paths.templates.exists());
        assert_eq!(settings.schema_version, CURRENT_SCHEMA_VERSION);
        assert!(messages.messages.is_empty());
        assert!(webhooks.webhooks.is_empty());
        assert!(templates.templates.is_empty());
    }

    #[test]
    fn save_and_load_round_trip() {
        let (_dir, paths) = sample_paths();

        let mut messages = MessagesFile::default();
        messages.messages.push(MessageRecord {
            id: "m1".into(),
            name: "Draft".into(),
            content: "hello".into(),
            username: "".into(),
            avatar_url: "".into(),
            embeds_json: "[]".into(),
            created_at: "2026-01-01T00:00:00Z".into(),
            updated_at: "2026-01-01T00:00:00Z".into(),
        });
        save_messages(&paths, messages.clone()).expect("save messages");
        let loaded = load_messages(&paths).expect("load messages");
        assert_eq!(loaded.messages.len(), 1);
        assert_eq!(loaded.messages[0].id, "m1");

        let mut templates = TemplatesFile::default();
        templates.templates.push(TemplateRecord {
            id: "t1".into(),
            name: "Template".into(),
            description: "desc".into(),
            content: "content".into(),
            embeds_json: "[]".into(),
            created_at: "2026-01-01T00:00:00Z".into(),
            updated_at: "2026-01-01T00:00:00Z".into(),
        });
        save_templates(&paths, templates).expect("save templates");
        let loaded_templates = load_templates(&paths).expect("load templates");
        assert_eq!(loaded_templates.templates[0].name, "Template");
    }

    #[test]
    fn corrupted_json_is_backed_up_and_recovered() {
        let (_dir, paths) = sample_paths();
        fs::write(&paths.messages, "{not valid json").expect("write corrupt");
        let loaded = load_messages(&paths).expect("recover");
        assert!(loaded.messages.is_empty());
        assert!(paths.messages.exists());
        let backups: Vec<_> = fs::read_dir(&paths.backups_dir)
            .expect("read backups")
            .filter_map(|e| e.ok())
            .collect();
        assert!(!backups.is_empty(), "corrupt file should be backed up");
    }

    #[test]
    fn existing_valid_file_is_not_overwritten_with_defaults() {
        let (_dir, paths) = sample_paths();
        let mut settings = SettingsFile::default();
        settings.compact_mode = true;
        save_settings(&paths, settings).expect("save");

        // Simulate re-load/init: should keep user value.
        let loaded = load_settings(&paths).expect("load");
        assert!(loaded.compact_mode);
        assert_eq!(loaded.schema_version, CURRENT_SCHEMA_VERSION);
    }

    #[test]
    fn invalid_schema_value_is_recovered_with_backup() {
        let (_dir, paths) = sample_paths();
        // Wrong shape for settings (theme should be string enum) -> parse error.
        fs::write(&paths.settings, r#"{"schemaVersion":1,"theme":123,"compactMode":true}"#)
            .expect("write invalid");
        let loaded = load_settings(&paths).expect("recover");
        assert_eq!(loaded.schema_version, CURRENT_SCHEMA_VERSION);
        assert!(!loaded.compact_mode); // default after recovery
        let backups: Vec<_> = fs::read_dir(&paths.backups_dir)
            .expect("read backups")
            .filter_map(|e| e.ok())
            .collect();
        assert!(!backups.is_empty());
    }

    #[test]
    fn rejects_webhook_url_in_metadata() {
        let (_dir, paths) = sample_paths();
        let mut webhooks = WebhooksFile::default();
        webhooks.webhooks.push(WebhookRecord {
            id: "w1".into(),
            name: "Main".into(),
            secret_ref: "https://discord.com/api/webhooks/123/abc".into(),
            created_at: "".into(),
            updated_at: "".into(),
        });
        let err = save_webhooks(&paths, webhooks).expect_err("should reject");
        let msg = err.to_string();
        assert!(msg.contains("must not contain webhook URLs"));
    }
}
