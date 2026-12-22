import { describe, expect, it } from "vitest";
import {
  validateNewWebhookInput,
  validateWebhookEditInput,
  validateWebhookGroup,
  validateWebhookName,
  validateWebhookUrl,
} from "./webhookValidation";

describe("webhook validation", () => {
  it("validates required name", () => {
    expect(validateWebhookName("")).toBe("Webhook name is required.");
    expect(validateWebhookName("  ")).toBe("Webhook name is required.");
    expect(validateWebhookName("Alerts")).toBeUndefined();
  });

  it("validates group length", () => {
    expect(validateWebhookGroup("")).toBeUndefined();
    expect(validateWebhookGroup("a".repeat(41))).toContain("40");
  });

  it("validates discord webhook URLs", () => {
    expect(validateWebhookUrl("https://discord.com/api/webhooks/123/abc_DEF-1")).toBeUndefined();
    expect(validateWebhookUrl("https://canary.discord.com/api/webhooks/123/token")).toBeUndefined();
    expect(validateWebhookUrl("")).toBe("Webhook URL is required.");
    expect(validateWebhookUrl("http://discord.com/api/webhooks/123/token")).toContain("https");
    expect(validateWebhookUrl("https://example.com/api/webhooks/123/token")).toContain("Discord");
    expect(validateWebhookUrl("https://discord.com/api/webhooks/abc/token")).toContain(
      "not a valid",
    );
    expect(validateWebhookUrl("https://discord.com/api/webhooks/123")).toContain("not a valid");
  });

  it("treats URL as optional for edits but validates when provided", () => {
    const noUrl = validateWebhookEditInput({ name: "Name", group: "", url: "" });
    expect(noUrl.url).toBeUndefined();

    const badUrl = validateWebhookEditInput({ name: "Name", group: "", url: "not-a-url" });
    expect(badUrl.url).toBe("Webhook URL is not valid.");
  });

  it("returns field errors for invalid create input", () => {
    const errors = validateNewWebhookInput({ name: "", group: "x".repeat(50), url: "nope" });
    expect(errors.name).toBeTruthy();
    expect(errors.group).toBeTruthy();
    expect(errors.url).toBeTruthy();
  });
});
