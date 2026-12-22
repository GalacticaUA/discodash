import { invoke } from "@tauri-apps/api/core";

export interface AppBootstrap {
  appName: string;
  version: string;
  schemaVersion: number;
  storageReady: boolean;
  message: string;
}

const APP_BOOTSTRAP_COMMAND = "get_app_bootstrap";

export async function getAppBootstrap(): Promise<AppBootstrap> {
  return invoke<AppBootstrap>(APP_BOOTSTRAP_COMMAND);
}
