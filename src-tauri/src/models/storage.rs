use serde::{Deserialize, Serialize};

pub const CURRENT_SCHEMA_VERSION: u32 = 1;

fn default_schema_version() -> u32 {
    CURRENT_SCHEMA_VERSION
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq, Default)]
#[serde(rename_all = "camelCase")]
pub struct SettingsFile {
    #[serde(default = "default_schema_version")]
    pub schema_version: u32,
    #[serde(default)]
    pub theme: ThemeMode,
    #[serde(default)]
    pub compact_mode: bool,
    #[serde(default)]
    pub active_webhook_id: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq, Default)]
#[serde(rename_all = "lowercase")]
pub enum ThemeMode {
    #[default]
    Dark,
    Light,
    System,
}

impl SettingsFile {
    pub fn normalized(mut self) -> Self {
        if self.schema_version == 0 {
            self.schema_version = CURRENT_SCHEMA_VERSION;
        }
        self.schema_version = CURRENT_SCHEMA_VERSION;
        if let Some(id) = self.active_webhook_id.as_ref() {
            if id.trim().is_empty() {
                self.active_webhook_id = None;
            }
        }
        self
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct MessageRecord {
    pub id: String,
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub content: String,
    #[serde(default)]
    pub username: String,
    #[serde(default)]
    pub avatar_url: String,
    #[serde(default)]
    pub embeds_json: String,
    #[serde(default)]
    pub created_at: String,
    #[serde(default)]
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct MessagesFile {
    #[serde(default = "default_schema_version")]
    pub schema_version: u32,
    #[serde(default)]
    pub messages: Vec<MessageRecord>,
}

impl Default for MessagesFile {
    fn default() -> Self {
        Self {
            schema_version: CURRENT_SCHEMA_VERSION,
            messages: Vec::new(),
        }
    }
}

impl MessagesFile {
    pub fn normalized(mut self) -> Self {
        if self.schema_version == 0 {
            self.schema_version = CURRENT_SCHEMA_VERSION;
        }
        // Future migrations go here by schema_version.
        self.schema_version = CURRENT_SCHEMA_VERSION;
        self
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct TemplateRecord {
    pub id: String,
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub description: String,
    #[serde(default)]
    pub content: String,
    #[serde(default)]
    pub embeds_json: String,
    #[serde(default)]
    pub created_at: String,
    #[serde(default)]
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct TemplatesFile {
    #[serde(default = "default_schema_version")]
    pub schema_version: u32,
    #[serde(default)]
    pub templates: Vec<TemplateRecord>,
}

impl Default for TemplatesFile {
    fn default() -> Self {
        Self {
            schema_version: CURRENT_SCHEMA_VERSION,
            templates: Vec::new(),
        }
    }
}

impl TemplatesFile {
    pub fn normalized(mut self) -> Self {
        if self.schema_version == 0 {
            self.schema_version = CURRENT_SCHEMA_VERSION;
        }
        self.schema_version = CURRENT_SCHEMA_VERSION;
        self
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct WebhookRecord {
    pub id: String,
    #[serde(default)]
    pub name: String,
    /// Reference key used to look up the secret URL in OS credential storage.
    #[serde(default)]
    pub secret_ref: String,
    #[serde(default)]
    pub group: String,
    #[serde(default)]
    pub created_at: String,
    #[serde(default)]
    pub updated_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct WebhooksFile {
    #[serde(default = "default_schema_version")]
    pub schema_version: u32,
    #[serde(default)]
    pub webhooks: Vec<WebhookRecord>,
}

impl Default for WebhooksFile {
    fn default() -> Self {
        Self {
            schema_version: CURRENT_SCHEMA_VERSION,
            webhooks: Vec::new(),
        }
    }
}

impl WebhooksFile {
    pub fn normalized(mut self) -> Self {
        if self.schema_version == 0 {
            self.schema_version = CURRENT_SCHEMA_VERSION;
        }
        self.schema_version = CURRENT_SCHEMA_VERSION;
        for webhook in &mut self.webhooks {
            webhook.name = webhook.name.trim().to_string();
            webhook.group = webhook.group.trim().to_string();
            webhook.secret_ref = webhook.secret_ref.trim().to_string();
        }
        self
    }
}

pub trait HasSchemaVersion {
    fn schema_version(&self) -> u32;
}

impl HasSchemaVersion for SettingsFile {
    fn schema_version(&self) -> u32 {
        self.schema_version
    }
}
impl HasSchemaVersion for MessagesFile {
    fn schema_version(&self) -> u32 {
        self.schema_version
    }
}
impl HasSchemaVersion for TemplatesFile {
    fn schema_version(&self) -> u32 {
        self.schema_version
    }
}
impl HasSchemaVersion for WebhooksFile {
    fn schema_version(&self) -> u32 {
        self.schema_version
    }
}
