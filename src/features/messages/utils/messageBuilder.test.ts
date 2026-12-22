import { describe, expect, it } from "vitest";
import { createEmptyDraft, createMessageEmbed, createMessageField } from "../defaults";
import {
  buildDiscordPayload,
  getTotalEmbedCharacterCount,
  parseHexColor,
  serializePayload,
} from "./messageBuilder";
import { validateMessageDraft, validatePayload } from "./validation";

describe("messageBuilder", () => {
  it("builds a discord payload with trimmed content and no empty embeds", () => {
    const draft = createEmptyDraft();
    draft.content = "  hello world  ";
    draft.username = "  HookBot  ";
    draft.embeds.push(
      createMessageEmbed({ title: "  Title  ", description: "  Desc  ", color: "#5865f2" }),
    );
    draft.embeds.push(createMessageEmbed()); // empty should be dropped

    const payload = buildDiscordPayload(draft);

    expect(payload.content).toBe("hello world");
    expect(payload.username).toBe("HookBot");
    expect(payload.allowed_mentions).toEqual({ parse: [] });
    expect(payload.embeds).toHaveLength(1);
    expect(payload.embeds?.[0]).toMatchObject({
      title: "Title",
      description: "Desc",
      color: 0x5865f2,
    });
  });

  it("serializes payload as formatted JSON", () => {
    const payload = buildDiscordPayload({ ...createEmptyDraft(), content: "hi" });
    const json = serializePayload(payload);
    expect(JSON.parse(json)).toEqual(payload);
    expect(json).toContain('\n  "content": "hi"');
  });

  it("parses hex colors and rejects invalid values", () => {
    expect(parseHexColor("#5865F2")).toBe(0x5865f2);
    expect(parseHexColor("5865f2")).toBe(0x5865f2);
    expect(parseHexColor("#xyzxyz")).toBeUndefined();
    expect(parseHexColor("")).toBeUndefined();
  });

  it("omits incomplete fields but keeps complete ones", () => {
    const draft = createEmptyDraft();
    draft.embeds.push(
      createMessageEmbed({
        title: "Embed",
        fields: [
          createMessageField({ name: "A", value: "1", inline: true }),
          createMessageField({ name: "broken", value: "" }),
        ],
      }),
    );
    const payload = buildDiscordPayload(draft);
    expect(payload.embeds?.[0]?.fields).toEqual([{ name: "A", value: "1", inline: true }]);
  });
});

describe("validation", () => {
  it("flags missing content/embed payload", () => {
    const payload = buildDiscordPayload(createEmptyDraft());
    const issues = validatePayload(payload);
    expect(issues.some((i) => i.path === "payload")).toBe(true);
  });

  it("validates limits and URL/color issues", () => {
    const draft = createEmptyDraft();
    draft.content = "x".repeat(2001);
    draft.avatarUrl = "not-a-url";
    draft.embeds.push(
      createMessageEmbed({
        title: "t",
        color: "nope",
        authorUrl: "bad",
        authorName: "", // missing name with author url
        footerIconUrl: "https://example.com/icon.png",
        footerText: "",
        fields: [createMessageField({ name: "only-name", value: "" })],
      }),
    );

    const issues = validateMessageDraft(draft);
    const paths = issues.map((i) => i.path);
    expect(paths).toContain("content");
    expect(paths).toContain("avatarUrl");
    expect(paths).toContain("embeds[0].color");
    expect(paths).toContain("embeds[0].authorUrl");
    expect(paths).toContain("embeds[0].authorName");
    expect(paths).toContain("embeds[0].footerText");
    expect(paths).toContain("embeds[0].fields[0]");
  });

  it("counts total embed characters", () => {
    const draft = createEmptyDraft();
    draft.embeds.push(
      createMessageEmbed({ title: "abcd", description: "efg", footerText: "hi", authorName: "zz" }),
    );
    const payload = buildDiscordPayload(draft);
    expect(getTotalEmbedCharacterCount(payload)).toBe(11);
  });
});
