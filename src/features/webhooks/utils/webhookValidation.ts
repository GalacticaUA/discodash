export interface WebhookFieldErrors {
  name?: string;
  group?: string;
  url?: string;
}

const DISCORD_WEBHOOK_HOSTS = new Set([
  "discord.com",
  "discordapp.com",
  "canary.discord.com",
  "ptb.discord.com",
]);

export function validateWebhookName(name: string): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) return "Webhook name is required.";
  if (trimmed.length > 80) return "Webhook name must be 80 characters or fewer.";
  return undefined;
}

export function validateWebhookGroup(group: string): string | undefined {
  const trimmed = group.trim();
  if (trimmed.length > 40) return "Group name must be 40 characters or fewer.";
  return undefined;
}

export function validateWebhookUrl(
  url: string,
  options?: { required?: boolean },
): string | undefined {
  const required = options?.required ?? true;
  const trimmed = url.trim();
  if (!trimmed) return required ? "Webhook URL is required." : undefined;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return "Webhook URL is not valid.";
  }

  if (parsed.protocol !== "https:") return "Webhook URL must use https.";
  if (!DISCORD_WEBHOOK_HOSTS.has(parsed.hostname)) {
    return "Webhook URL must be a Discord webhook URL.";
  }

  const parts = parsed.pathname.split("/").filter(Boolean);
  // /api/webhooks/{id}/{token}
  if (parts.length !== 4 || parts[0] !== "api" || parts[1] !== "webhooks") {
    return "Webhook URL is not a valid Discord webhook URL.";
  }
  const id = parts[2];
  const token = parts[3];
  if (!id || !token) return "Webhook URL is not a valid Discord webhook URL.";
  if (!/^\d+$/.test(id)) return "Webhook URL is not a valid Discord webhook URL.";
  if (!/^[A-Za-z0-9_-]+$/.test(token)) return "Webhook URL is not a valid Discord webhook URL.";

  return undefined;
}

export function validateNewWebhookInput(input: {
  name: string;
  group: string;
  url: string;
}): WebhookFieldErrors {
  return pickErrors(
    validateWebhookName(input.name),
    validateWebhookGroup(input.group),
    validateWebhookUrl(input.url, { required: true }),
  );
}

export function validateWebhookEditInput(input: {
  name: string;
  group: string;
  url: string;
}): WebhookFieldErrors {
  return pickErrors(
    validateWebhookName(input.name),
    validateWebhookGroup(input.group),
    validateWebhookUrl(input.url, { required: false }),
  );
}

export function hasErrors(errors: WebhookFieldErrors): boolean {
  return Boolean(errors.name ?? errors.group ?? errors.url);
}

function pickErrors(
  name: string | undefined,
  group: string | undefined,
  url: string | undefined,
): WebhookFieldErrors {
  const next: WebhookFieldErrors = {};
  if (name) next.name = name;
  if (group) next.group = group;
  if (url) next.url = url;
  return next;
}
