export interface MessageField {
  id: string;
  name: string;
  value: string;
  inline: boolean;
}

export interface MessageEmbed {
  id: string;
  title: string;
  description: string;
  url: string;
  color: string; // hex color input (#RRGGBB)
  authorName: string;
  authorUrl: string;
  authorIconUrl: string;
  footerText: string;
  footerIconUrl: string;
  thumbnailUrl: string;
  imageUrl: string;
  fields: MessageField[];
}

export interface MessageDraft {
  content: string;
  username: string;
  avatarUrl: string;
  embeds: MessageEmbed[];
}

export interface DiscordEmbedField {
  name: string;
  value: string;
  inline?: boolean;
}

export interface DiscordEmbedAuthor {
  name: string;
  url?: string;
  icon_url?: string;
}

export interface DiscordEmbedFooter {
  text: string;
  icon_url?: string;
}

export interface DiscordEmbed {
  title?: string;
  description?: string;
  url?: string;
  color?: number;
  author?: DiscordEmbedAuthor;
  footer?: DiscordEmbedFooter;
  thumbnail?: { url: string };
  image?: { url: string };
  fields?: DiscordEmbedField[];
}

export interface DiscordWebhookPayload {
  content?: string;
  username?: string;
  avatar_url?: string;
  embeds?: DiscordEmbed[];
  allowed_mentions: { parse: [] };
}

export interface ValidationIssue {
  path: string;
  message: string;
}
