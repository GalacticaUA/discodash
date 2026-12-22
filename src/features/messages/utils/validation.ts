import {
  DISCORD_LIMITS,
  getTotalEmbedCharacterCount,
  hasPayloadContent,
  parseHexColor,
} from "./messageBuilder";
import type { DiscordWebhookPayload, MessageDraft, ValidationIssue } from "../types";

function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function pushIssue(issues: ValidationIssue[], path: string, message: string): void {
  issues.push({ path, message });
}

export function validateMessageDraft(draft: MessageDraft): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (draft.content.length > DISCORD_LIMITS.content) {
    pushIssue(
      issues,
      "content",
      `Content must be ${String(DISCORD_LIMITS.content)} characters or fewer.`,
    );
  }

  const username = draft.username.trim();
  if (username.length > DISCORD_LIMITS.username) {
    pushIssue(
      issues,
      "username",
      `Username override must be ${String(DISCORD_LIMITS.username)} characters or fewer.`,
    );
  }

  const avatarUrl = draft.avatarUrl.trim();
  if (avatarUrl && !isValidUrl(avatarUrl)) {
    pushIssue(issues, "avatarUrl", "Avatar URL must be a valid http(s) URL.");
  }

  if (draft.embeds.length > DISCORD_LIMITS.embedsMax) {
    pushIssue(
      issues,
      "embeds",
      `A message can contain at most ${String(DISCORD_LIMITS.embedsMax)} embeds.`,
    );
  }

  draft.embeds.forEach((embed, index) => {
    const base = `embeds[${String(index)}]`;
    const title = embed.title.trim();
    const description = embed.description.trim();
    const url = embed.url.trim();
    const authorName = embed.authorName.trim();
    const authorUrl = embed.authorUrl.trim();
    const authorIconUrl = embed.authorIconUrl.trim();
    const footerText = embed.footerText.trim();
    const footerIconUrl = embed.footerIconUrl.trim();
    const thumbnailUrl = embed.thumbnailUrl.trim();
    const imageUrl = embed.imageUrl.trim();

    if (title.length > DISCORD_LIMITS.embedTitle) {
      pushIssue(
        issues,
        `${base}.title`,
        `Embed title must be ${String(DISCORD_LIMITS.embedTitle)} characters or fewer.`,
      );
    }
    if (description.length > DISCORD_LIMITS.embedDescription) {
      pushIssue(
        issues,
        `${base}.description`,
        `Embed description must be ${String(DISCORD_LIMITS.embedDescription)} characters or fewer.`,
      );
    }
    if (authorName.length > DISCORD_LIMITS.embedAuthorName) {
      pushIssue(
        issues,
        `${base}.authorName`,
        `Author name must be ${String(DISCORD_LIMITS.embedAuthorName)} characters or fewer.`,
      );
    }
    if (footerText.length > DISCORD_LIMITS.embedFooterText) {
      pushIssue(
        issues,
        `${base}.footerText`,
        `Footer text must be ${String(DISCORD_LIMITS.embedFooterText)} characters or fewer.`,
      );
    }

    if (embed.color.trim() && parseHexColor(embed.color) === undefined) {
      pushIssue(issues, `${base}.color`, "Color must be a valid hex value like #5865F2.");
    }

    if (url && !isValidUrl(url))
      pushIssue(issues, `${base}.url`, "Embed URL must be a valid http(s) URL.");
    if (authorUrl && !isValidUrl(authorUrl)) {
      pushIssue(issues, `${base}.authorUrl`, "Author URL must be a valid http(s) URL.");
    }
    if (authorIconUrl && !isValidUrl(authorIconUrl)) {
      pushIssue(issues, `${base}.authorIconUrl`, "Author icon URL must be a valid http(s) URL.");
    }
    if (footerIconUrl && !isValidUrl(footerIconUrl)) {
      pushIssue(issues, `${base}.footerIconUrl`, "Footer icon URL must be a valid http(s) URL.");
    }
    if (thumbnailUrl && !isValidUrl(thumbnailUrl)) {
      pushIssue(issues, `${base}.thumbnailUrl`, "Thumbnail URL must be a valid http(s) URL.");
    }
    if (imageUrl && !isValidUrl(imageUrl)) {
      pushIssue(issues, `${base}.imageUrl`, "Image URL must be a valid http(s) URL.");
    }

    if ((authorUrl || authorIconUrl) && !authorName) {
      pushIssue(
        issues,
        `${base}.authorName`,
        "Author name is required when author URL or icon is set.",
      );
    }
    if (footerIconUrl && !footerText) {
      pushIssue(issues, `${base}.footerText`, "Footer text is required when a footer icon is set.");
    }

    if (embed.fields.length > DISCORD_LIMITS.fieldsMax) {
      pushIssue(
        issues,
        `${base}.fields`,
        `An embed can contain at most ${String(DISCORD_LIMITS.fieldsMax)} fields.`,
      );
    }

    embed.fields.forEach((field, fieldIndex) => {
      const fieldBase = `${base}.fields[${String(fieldIndex)}]`;
      const name = field.name.trim();
      const value = field.value.trim();
      if (name.length > DISCORD_LIMITS.fieldName) {
        pushIssue(
          issues,
          `${fieldBase}.name`,
          `Field name must be ${String(DISCORD_LIMITS.fieldName)} characters or fewer.`,
        );
      }
      if (value.length > DISCORD_LIMITS.fieldValue) {
        pushIssue(
          issues,
          `${fieldBase}.value`,
          `Field value must be ${String(DISCORD_LIMITS.fieldValue)} characters or fewer.`,
        );
      }
      if ((name && !value) || (!name && value)) {
        pushIssue(
          issues,
          fieldBase,
          "Field name and value are both required when a field is used.",
        );
      }
    });

    const hasAny =
      Boolean(title) ||
      Boolean(description) ||
      Boolean(url) ||
      Boolean(authorName) ||
      Boolean(footerText) ||
      Boolean(thumbnailUrl) ||
      Boolean(imageUrl) ||
      embed.fields.some((f) => f.name.trim() || f.value.trim());

    const hasDisplayable =
      Boolean(title) ||
      Boolean(description) ||
      Boolean(authorName) ||
      Boolean(footerText) ||
      Boolean(thumbnailUrl) ||
      Boolean(imageUrl) ||
      embed.fields.some((f) => f.name.trim() && f.value.trim());

    if (hasAny && !hasDisplayable) {
      pushIssue(
        issues,
        base,
        "Embed has incomplete content. Add a title, description, author, footer, image, or a complete field.",
      );
    }
  });

  return issues;
}

export function validatePayload(payload: DiscordWebhookPayload): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  if (!hasPayloadContent(payload)) {
    pushIssue(issues, "payload", "Message must include content or at least one embed.");
  }

  const total = getTotalEmbedCharacterCount(payload);
  if (total > DISCORD_LIMITS.totalEmbedChars) {
    pushIssue(
      issues,
      "embeds",
      `Total embed text must be ${String(DISCORD_LIMITS.totalEmbedChars)} characters or fewer (currently ${String(total)}).`,
    );
  }
  return issues;
}

export function formatIssues(issues: ValidationIssue[]): string {
  return issues.map((issue) => `${issue.path}: ${issue.message}`).join("\n");
}
