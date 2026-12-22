import { Hash } from "lucide-react";
import type { DiscordWebhookPayload } from "../types";
import { MarkdownContent } from "./MarkdownContent";

interface DiscordPreviewProps {
  payload: DiscordWebhookPayload;
}

export function DiscordPreview({ payload }: DiscordPreviewProps) {
  const username = payload.username?.trim() ? payload.username.trim() : "HookStudio";
  const avatarUrl = payload.avatar_url?.trim() ? payload.avatar_url.trim() : "";
  const content = payload.content ?? "";
  const embeds = payload.embeds ?? [];
  const hasAnything = content.trim().length > 0 || embeds.length > 0;

  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[#313338] p-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#5865f2] text-white">
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <Hash size={18} aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-[15px] font-medium text-[#f2f3f5]">{username}</span>
            <span className="rounded-[3px] bg-[#5865f2] px-1 py-[1px] text-[10px] font-semibold uppercase tracking-[0.02em] text-white">
              App
            </span>
            <span className="text-[11px] text-[#949ba4]">Today at 12:00</span>
          </div>

          {!hasAnything ? (
            <p className="mt-1 text-[14px] leading-[1.375rem] text-[#949ba4]">
              Your message preview will appear here.
            </p>
          ) : null}

          {content ? <MarkdownContent content={content} className="mt-1" /> : null}

          {embeds.length > 0 ? (
            <div className="mt-2 space-y-2">
              {embeds.map((embed, index) => (
                <EmbedPreview key={index} embed={embed} />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function EmbedPreview({ embed }: { embed: NonNullable<DiscordWebhookPayload["embeds"]>[number] }) {
  const color =
    typeof embed.color === "number" ? `#${embed.color.toString(16).padStart(6, "0")}` : "#202225";
  const hasFields = (embed.fields?.length ?? 0) > 0;

  return (
    <div className="overflow-hidden rounded-[4px] border border-[#1f2023] bg-[#2b2d31]">
      <div className="flex">
        <div className="w-1 shrink-0" style={{ backgroundColor: color }} aria-hidden="true" />
        <div className="min-w-0 flex-1 p-3">
          <div className="flex gap-4">
            <div className="min-w-0 flex-1">
              {embed.author?.name ? (
                <div className="mb-2 flex items-center gap-2">
                  {embed.author.icon_url ? (
                    <img
                      src={embed.author.icon_url}
                      alt=""
                      className="size-6 rounded-full object-cover"
                      loading="lazy"
                    />
                  ) : null}
                  {embed.author.url ? (
                    <a
                      href={embed.author.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="text-[13px] font-medium text-[#f2f3f5] hover:underline"
                    >
                      {embed.author.name}
                    </a>
                  ) : (
                    <span className="text-[13px] font-medium text-[#f2f3f5]">
                      {embed.author.name}
                    </span>
                  )}
                </div>
              ) : null}

              {embed.title ? (
                embed.url ? (
                  <a
                    href={embed.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="block text-[15px] font-semibold text-[#00a8fc] hover:underline"
                  >
                    {embed.title}
                  </a>
                ) : (
                  <p className="text-[15px] font-semibold text-[#f2f3f5]">{embed.title}</p>
                )
              ) : null}

              {embed.description ? (
                <MarkdownContent content={embed.description} className="mt-2 text-[14px]" />
              ) : null}

              {hasFields ? (
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(embed.fields ?? []).map((field, i) => (
                    <div
                      key={`${field.name}-${String(i)}`}
                      className={field.inline ? "" : "sm:col-span-2"}
                    >
                      <p className="text-[13px] font-semibold text-[#f2f3f5]">{field.name}</p>
                      <MarkdownContent content={field.value} className="mt-0.5 text-[13px]" />
                    </div>
                  ))}
                </div>
              ) : null}

              {embed.image?.url ? (
                <img
                  src={embed.image.url}
                  alt=""
                  className="mt-3 max-h-[300px] w-full rounded-[4px] object-cover"
                  loading="lazy"
                />
              ) : null}

              {embed.footer?.text ? (
                <div className="mt-3 flex items-center gap-2 text-[12px] text-[#dbdee1]">
                  {embed.footer.icon_url ? (
                    <img
                      src={embed.footer.icon_url}
                      alt=""
                      className="size-5 rounded-full object-cover"
                      loading="lazy"
                    />
                  ) : null}
                  <span className="min-w-0 truncate">{embed.footer.text}</span>
                </div>
              ) : null}
            </div>

            {embed.thumbnail?.url ? (
              <img
                src={embed.thumbnail.url}
                alt=""
                className="hidden size-20 shrink-0 rounded-[4px] object-cover sm:block"
                loading="lazy"
              />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
