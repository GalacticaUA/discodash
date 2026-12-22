import { invoke } from "@tauri-apps/api/core";

export interface WebhookView {
  id: string;
  name: string;
  group: string;
  secretRef: string;
  hasSecret: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WebhooksState {
  webhooks: WebhookView[];
  activeWebhookId: string | null;
}

export interface WebhookTestResult {
  ok: boolean;
  message: string;
  webhookName: string | null;
}

export interface CreateWebhookInput {
  name: string;
  group?: string;
  url: string;
}

export interface UpdateWebhookInput {
  id: string;
  name: string;
  group?: string;
  url?: string;
}

export async function listWebhooks(): Promise<WebhooksState> {
  return invoke<WebhooksState>("list_webhooks");
}

export async function createWebhook(input: CreateWebhookInput): Promise<WebhookView> {
  return invoke<WebhookView>("create_webhook", { input });
}

export async function updateWebhook(input: UpdateWebhookInput): Promise<WebhookView> {
  return invoke<WebhookView>("update_webhook", { input });
}

export async function deleteWebhook(id: string): Promise<void> {
  await invoke("delete_webhook", { id });
}

export async function setActiveWebhook(id: string | null): Promise<string | null> {
  return invoke<string | null>("set_active_webhook", { id });
}

export async function testWebhook(id: string): Promise<WebhookTestResult> {
  return invoke<WebhookTestResult>("test_webhook", { id });
}
