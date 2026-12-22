//! Security-related foundations.
//!
//! Webhook URLs are secrets and must not be stored in JSON.
//! This module stores webhook URLs in OS credential storage (keyring).

use keyring::Entry;

use crate::error::{AppError, AppResult};

const SERVICE_NAME: &str = "com.hookstudio.desktop.webhooks";

pub trait SecretStore {
    fn set_secret(&self, key: &str, value: &str) -> Result<(), String>;
    fn get_secret(&self, key: &str) -> Result<Option<String>, String>;
    fn delete_secret(&self, key: &str) -> Result<(), String>;
}

#[derive(Debug, Clone, Default)]
pub struct KeyringSecretStore;

impl KeyringSecretStore {
    fn entry(key: &str) -> AppResult<Entry> {
        Entry::new(SERVICE_NAME, key).map_err(|_| AppError::InvalidData {
            path: "os-credential-store".into(),
            message: "Failed to access the OS credential store.".to_string(),
        })
    }
}

impl SecretStore for KeyringSecretStore {
    fn set_secret(&self, key: &str, value: &str) -> Result<(), String> {
        let entry = Self::entry(key).map_err(|e| e.to_string())?;
        entry.set_password(value).map_err(|_| {
            "Failed to save the webhook URL in the OS credential store.".to_string()
        })
    }

    fn get_secret(&self, key: &str) -> Result<Option<String>, String> {
        let entry = Self::entry(key).map_err(|e| e.to_string())?;
        match entry.get_password() {
            Ok(value) => Ok(Some(value)),
            Err(keyring::Error::NoEntry) => Ok(None),
            Err(_) => Err("Failed to read the webhook URL from the OS credential store.".to_string()),
        }
    }

    fn delete_secret(&self, key: &str) -> Result<(), String> {
        let entry = Self::entry(key).map_err(|e| e.to_string())?;
        match entry.delete_credential() {
            Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
            Err(_) => Err("Failed to delete the webhook URL from the OS credential store.".to_string()),
        }
    }
}

pub fn store_for_runtime() -> KeyringSecretStore {
    KeyringSecretStore
}
