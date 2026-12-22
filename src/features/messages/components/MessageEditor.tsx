import { Braces, Eye, Plus, RotateCcw } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import {
  Badge,
  Button,
  EmptyState,
  Panel,
  PanelBody,
  PanelHeader,
  TextArea,
  TextInput,
} from "../../../components/ui";
import { createMessageEmbed, createMessageField, createStarterDraft } from "../defaults";
import type { MessageDraft, MessageEmbed, MessageField } from "../types";
import {
  buildDiscordPayload,
  DISCORD_LIMITS,
  getTotalEmbedCharacterCount,
  hasPayloadContent,
  serializePayload,
} from "../utils/messageBuilder";
import { formatIssues, validateMessageDraft, validatePayload } from "../utils/validation";
import { DiscordPreview } from "./DiscordPreview";
import { EmbedEditorCard } from "./EmbedEditorCard";
import { JsonPayloadPanel } from "./JsonPayloadPanel";

interface MessageEditorProps {
  draft: MessageDraft;
  onChange: (next: MessageDraft) => void;
  onReset?: () => void;
}

type RightTab = "preview" | "json";

function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length || from === to) return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item === undefined) return items;
  next.splice(to, 0, item);
  return next;
}

export function MessageEditor({ draft, onChange, onReset }: MessageEditorProps) {
  const [tab, setTab] = useState<RightTab>("preview");

  const payload = useMemo(() => buildDiscordPayload(draft), [draft]);
  const json = useMemo(() => serializePayload(payload), [payload]);
  const draftIssues = useMemo(() => validateMessageDraft(draft), [draft]);
  const payloadIssues = useMemo(() => validatePayload(payload), [payload]);
  const allIssues = useMemo(() => [...draftIssues, ...payloadIssues], [draftIssues, payloadIssues]);
  const totalEmbedChars = useMemo(() => getTotalEmbedCharacterCount(payload), [payload]);

  const setDraft = (next: MessageDraft) => {
    onChange(next);
  };

  const patchDraft = (patch: Partial<MessageDraft>) => {
    setDraft({ ...draft, ...patch });
  };

  const updateEmbed = (embedId: string, patch: Partial<MessageEmbed>) => {
    setDraft({
      ...draft,
      embeds: draft.embeds.map((embed) => (embed.id === embedId ? { ...embed, ...patch } : embed)),
    });
  };

  const removeEmbed = (embedId: string) => {
    setDraft({ ...draft, embeds: draft.embeds.filter((embed) => embed.id !== embedId) });
  };

  const duplicateEmbed = (embedId: string) => {
    const index = draft.embeds.findIndex((embed) => embed.id === embedId);
    if (index < 0) return;
    const source = draft.embeds[index];
    if (!source) return;
    const copy: MessageEmbed = {
      ...source,
      id: createMessageEmbed().id,
      fields: source.fields.map((field) => ({ ...field, id: createMessageField().id })),
      title: source.title ? `${source.title} (copy)` : "",
    };
    const next = [...draft.embeds];
    next.splice(index + 1, 0, copy);
    setDraft({ ...draft, embeds: next });
  };

  const moveEmbed = (embedId: string, direction: -1 | 1) => {
    const index = draft.embeds.findIndex((embed) => embed.id === embedId);
    setDraft({ ...draft, embeds: moveItem(draft.embeds, index, index + direction) });
  };

  const addEmbed = () => {
    if (draft.embeds.length >= DISCORD_LIMITS.embedsMax) return;
    setDraft({ ...draft, embeds: [...draft.embeds, createMessageEmbed()] });
  };

  const addField = (embedId: string) => {
    setDraft({
      ...draft,
      embeds: draft.embeds.map((embed) => {
        if (embed.id !== embedId || embed.fields.length >= DISCORD_LIMITS.fieldsMax) return embed;
        return { ...embed, fields: [...embed.fields, createMessageField()] };
      }),
    });
  };

  const changeField = (embedId: string, fieldId: string, patch: Partial<MessageField>) => {
    setDraft({
      ...draft,
      embeds: draft.embeds.map((embed) => {
        if (embed.id !== embedId) return embed;
        return {
          ...embed,
          fields: embed.fields.map((field) =>
            field.id === fieldId ? { ...field, ...patch } : field,
          ),
        };
      }),
    });
  };

  const removeField = (embedId: string, fieldId: string) => {
    setDraft({
      ...draft,
      embeds: draft.embeds.map((embed) =>
        embed.id === embedId
          ? { ...embed, fields: embed.fields.filter((field) => field.id !== fieldId) }
          : embed,
      ),
    });
  };

  const moveField = (embedId: string, fieldId: string, direction: -1 | 1) => {
    setDraft({
      ...draft,
      embeds: draft.embeds.map((embed) => {
        if (embed.id !== embedId) return embed;
        const index = embed.fields.findIndex((field) => field.id === fieldId);
        return { ...embed, fields: moveItem(embed.fields, index, index + direction) };
      }),
    });
  };

  const loadStarter = () => {
    setDraft(createStarterDraft());
  };

  const canSendShape = hasPayloadContent(payload) && allIssues.length === 0;

  return (
    <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
      <Panel className="min-w-0">
        <PanelHeader
          title="Message editor"
          description="Build a Discord-compatible webhook payload. Preview and JSON update as you type."
          actions={
            <div className="flex items-center gap-2">
              <Badge tone={canSendShape ? "success" : "warning"}>
                {canSendShape ? "Valid" : "Needs attention"}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                icon={<RotateCcw />}
                onClick={onReset ?? loadStarter}
              >
                {onReset ? "Reset" : "Load example"}
              </Button>
            </div>
          }
        />
        <PanelBody className="space-y-5">
          <div className="grid gap-3 md:grid-cols-2">
            <TextInput
              label="Webhook username override"
              value={draft.username}
              onChange={(e) => {
                patchDraft({ username: e.target.value });
              }}
              placeholder="Optional display name"
              hint={`${String(draft.username.trim().length)}/${String(DISCORD_LIMITS.username)}`}
            />
            <TextInput
              label="Avatar URL override"
              value={draft.avatarUrl}
              onChange={(e) => {
                patchDraft({ avatarUrl: e.target.value });
              }}
              placeholder="https://..."
              hint="Optional"
            />
          </div>

          <TextArea
            label="Message content"
            value={draft.content}
            onChange={(e) => {
              patchDraft({ content: e.target.value });
            }}
            placeholder="Write a message. Discord markdown is supported in the preview."
            hint={`${String(draft.content.length)}/${String(DISCORD_LIMITS.content)}`}
            className="min-h-[180px]"
          />

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[13px] font-medium text-[var(--text)]">Embeds</p>
                <p className="text-[12px] text-[var(--text-muted)]">
                  {String(draft.embeds.length)}/{String(DISCORD_LIMITS.embedsMax)} embeds ·{" "}
                  {String(totalEmbedChars)}/{String(DISCORD_LIMITS.totalEmbedChars)} embed
                  characters
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                icon={<Plus />}
                onClick={addEmbed}
                disabled={draft.embeds.length >= DISCORD_LIMITS.embedsMax}
              >
                Add embed
              </Button>
            </div>

            {draft.embeds.length === 0 ? (
              <EmptyState
                icon={Braces}
                title="No embeds"
                description="Add an embed for a structured Discord message with title, color, images, and fields."
                action={
                  <Button variant="primary" size="sm" icon={<Plus />} onClick={addEmbed}>
                    Add embed
                  </Button>
                }
              />
            ) : (
              <div className="space-y-3">
                {draft.embeds.map((embed, index) => (
                  <EmbedEditorCard
                    key={embed.id}
                    index={index}
                    embed={embed}
                    canMoveUp={index > 0}
                    canMoveDown={index < draft.embeds.length - 1}
                    onChange={(patch) => {
                      updateEmbed(embed.id, patch);
                    }}
                    onRemove={() => {
                      removeEmbed(embed.id);
                    }}
                    onDuplicate={() => {
                      duplicateEmbed(embed.id);
                    }}
                    onMoveUp={() => {
                      moveEmbed(embed.id, -1);
                    }}
                    onMoveDown={() => {
                      moveEmbed(embed.id, 1);
                    }}
                    onAddField={() => {
                      addField(embed.id);
                    }}
                    onRemoveField={(fieldId) => {
                      removeField(embed.id, fieldId);
                    }}
                    onMoveField={(fieldId, direction) => {
                      moveField(embed.id, fieldId, direction);
                    }}
                    onChangeField={(fieldId, patch) => {
                      changeField(embed.id, fieldId, patch);
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {allIssues.length > 0 ? (
            <div className="rounded-[var(--radius-sm)] border border-[rgba(224,98,102,0.28)] bg-[rgba(224,98,102,0.08)] px-3 py-2.5">
              <p className="text-[12px] font-medium text-[#f0a8ab]">Fix these before sending</p>
              <p className="mt-1 whitespace-pre-line text-[12px] leading-5 text-[#e9c1c3]">
                {formatIssues(allIssues.slice(0, 6))}
              </p>
              {allIssues.length > 6 ? (
                <p className="mt-1 text-[11px] text-[#e9c1c3]">
                  +{String(allIssues.length - 6)} more issue(s)
                </p>
              ) : null}
            </div>
          ) : null}
        </PanelBody>
      </Panel>

      <Panel className="min-w-0">
        <PanelHeader
          title={tab === "preview" ? "Live preview" : "Payload JSON"}
          description={
            tab === "preview"
              ? "Approximate Discord rendering for content and embeds."
              : "The Discord webhook payload that will be sent later."
          }
          actions={
            <div className="flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg)] p-0.5">
              <TabButton
                active={tab === "preview"}
                onClick={() => {
                  setTab("preview");
                }}
                icon={<Eye size={14} />}
                label="Preview"
              />
              <TabButton
                active={tab === "json"}
                onClick={() => {
                  setTab("json");
                }}
                icon={<Braces size={14} />}
                label="JSON"
              />
            </div>
          }
        />
        <PanelBody>
          {tab === "preview" ? (
            <DiscordPreview payload={payload} />
          ) : (
            <JsonPayloadPanel
              json={json}
              validationErrors={allIssues.map((i) => `${i.path}: ${i.message}`)}
            />
          )}
        </PanelBody>
      </Panel>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1.5 text-[12px] font-medium transition-colors duration-[var(--transition)]",
        active
          ? "bg-[var(--surface-hover)] text-[var(--text)]"
          : "text-[var(--text-muted)] hover:text-[var(--text)]",
      ].join(" ")}
    >
      {icon}
      {label}
    </button>
  );
}
