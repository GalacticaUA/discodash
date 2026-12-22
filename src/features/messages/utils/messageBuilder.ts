import type {
  DiscordEmbed,
  DiscordEmbedField,
  DiscordWebhookPayload,
  MessageDraft,
  MessageEmbed,
  MessageField,
} from "../types";

export const DISCORD_LIMITS = {
  content: 2000,
  username: 80,
  embedsMax: 10,
  embedTitle: 256,
  embedDescription: 4096,
  embedAuthorName: 256,
  embedFooterText: 2048,
  fieldName: 256,
  fieldValue: 1024,
  fieldsMax: 25,
  totalEmbedChars: 6000,
} as const;

export function normalizeText(value: string): string {
  return value.replace(/\r\n/g, "\n").trim();
}

export function hasText(value: string): boolean {
  return normalizeText(value).length > 0;
}

export function parseHexColor(input: string): number | undefined {
  const raw = input.trim();
  if (!raw) return undefined;
  const match = /^#?([0-9a-fA-F]{6})$/.exec(raw);
  if (!match?.[1]) return undefined;
  return Number.parseInt(match[1], 16);
}

export function formatHexColor(value: number | undefined): string {
  if (value === undefined || !Number.isInteger(value) || value < 0 || value > 0xffffff) {
    return "#5865f2";
  }
  return `#${value.toString(16).padStart(6, "0")}`;
}

function buildField(field: MessageField): DiscordEmbedField | null {
  const name = normalizeText(field.name);
  const value = normalizeText(field.value);
  if (!name || !value) return null;
  return {
    name,
    value,
    ...(field.inline ? { inline: true } : {}),
  };
}

function buildEmbed(embed: MessageEmbed): DiscordEmbed | null {
  const title = normalizeText(embed.title);
  const description = normalizeText(embed.description);
  const url = normalizeText(embed.url);
  const authorName = normalizeText(embed.authorName);
  const authorUrl = normalizeText(embed.authorUrl);
  const authorIconUrl = normalizeText(embed.authorIconUrl);
  const footerText = normalizeText(embed.footerText);
  const footerIconUrl = normalizeText(embed.footerIconUrl);
  const thumbnailUrl = normalizeText(embed.thumbnailUrl);
  const imageUrl = normalizeText(embed.imageUrl);
  const fields = embed.fields
    .map(buildField)
    .filter((field): field is DiscordEmbedField => field !== null);
  const color = parseHexColor(embed.color);

  const hasAnyContent =
    Boolean(title) ||
    Boolean(description) ||
    Boolean(url) ||
    Boolean(authorName) ||
    Boolean(footerText) ||
    Boolean(thumbnailUrl) ||
    Boolean(imageUrl) ||
    fields.length > 0;

  if (!hasAnyContent) return null;

  const result: DiscordEmbed = {};
  if (title) result.title = title;
  if (description) result.description = description;
  if (url) result.url = url;
  if (color !== undefined) result.color = color;
  if (authorName) {
    result.author = {
      name: authorName,
      ...(authorUrl ? { url: authorUrl } : {}),
      ...(authorIconUrl ? { icon_url: authorIconUrl } : {}),
    };
  }
  if (footerText) {
    result.footer = {
      text: footerText,
      ...(footerIconUrl ? { icon_url: footerIconUrl } : {}),
    };
  }
  if (thumbnailUrl) result.thumbnail = { url: thumbnailUrl };
  if (imageUrl) result.image = { url: imageUrl };
  if (fields.length > 0) result.fields = fields;

  return result;
}

export function buildDiscordPayload(draft: MessageDraft): DiscordWebhookPayload {
  const content = normalizeText(draft.content);
  const username = normalizeText(draft.username);
  const avatarUrl = normalizeText(draft.avatarUrl);
  const embeds = draft.embeds
    .map(buildEmbed)
    .filter((embed): embed is DiscordEmbed => embed !== null);

  return {
    ...(content ? { content } : {}),
    ...(username ? { username } : {}),
    ...(avatarUrl ? { avatar_url: avatarUrl } : {}),
    ...(embeds.length > 0 ? { embeds } : {}),
    allowed_mentions: { parse: [] },
  };
}

export function serializePayload(payload: DiscordWebhookPayload): string {
  return JSON.stringify(payload, null, 2);
}

export function hasPayloadContent(payload: DiscordWebhookPayload): boolean {
  return Boolean(payload.content) || Boolean(payload.embeds && payload.embeds.length > 0);
}

export function getEmbedCharacterCount(embed: DiscordEmbed): number {
  let total = 0;
  total += embed.title?.length ?? 0;
  total += embed.description?.length ?? 0;
  total += embed.author?.name.length ?? 0;
  total += embed.footer?.text.length ?? 0;
  for (const field of embed.fields ?? []) {
    total += field.name.length;
    total += field.value.length;
  }
  return total;
}

export function getTotalEmbedCharacterCount(payload: DiscordWebhookPayload): number {
  return (payload.embeds ?? []).reduce((sum, embed) => sum + getEmbedCharacterCount(embed), 0);
}
