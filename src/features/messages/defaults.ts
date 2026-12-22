import type { MessageDraft, MessageEmbed, MessageField } from "./types";

let idCounter = 0;

export function createId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${String(idCounter)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createMessageField(partial?: Partial<MessageField>): MessageField {
  return {
    id: partial?.id ?? createId("field"),
    name: partial?.name ?? "",
    value: partial?.value ?? "",
    inline: partial?.inline ?? false,
  };
}

export function createMessageEmbed(partial?: Partial<MessageEmbed>): MessageEmbed {
  return {
    id: partial?.id ?? createId("embed"),
    title: partial?.title ?? "",
    description: partial?.description ?? "",
    url: partial?.url ?? "",
    color: partial?.color ?? "#5865f2",
    authorName: partial?.authorName ?? "",
    authorUrl: partial?.authorUrl ?? "",
    authorIconUrl: partial?.authorIconUrl ?? "",
    footerText: partial?.footerText ?? "",
    footerIconUrl: partial?.footerIconUrl ?? "",
    thumbnailUrl: partial?.thumbnailUrl ?? "",
    imageUrl: partial?.imageUrl ?? "",
    fields: partial?.fields?.map((f) => createMessageField(f)) ?? [],
  };
}

export function createEmptyDraft(): MessageDraft {
  return {
    content: "",
    username: "",
    avatarUrl: "",
    embeds: [],
  };
}

export function createStarterDraft(): MessageDraft {
  return {
    content:
      "Hello from **HookStudio**. This preview supports Discord-style markdown like *italic*, __underline__, ~~strike~~, and `code`.",
    username: "",
    avatarUrl: "",
    embeds: [
      createMessageEmbed({
        title: "Example embed",
        description: "Use embeds for structured announcements. Add fields, images, and a footer.",
        color: "#5865f2",
        footerText: "HookStudio preview",
        fields: [createMessageField({ name: "Status", value: "Draft", inline: true })],
      }),
    ],
  };
}
