import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Copy, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Badge, Button, FieldLabel, IconButton, TextArea, TextInput } from "../../../components/ui";
import type { MessageEmbed } from "../types";
import { parseHexColor } from "../utils/messageBuilder";

interface EmbedEditorCardProps {
  index: number;
  embed: MessageEmbed;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onChange: (patch: Partial<MessageEmbed>) => void;
  onRemove: () => void;
  onDuplicate: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onAddField: () => void;
  onRemoveField: (fieldId: string) => void;
  onMoveField: (fieldId: string, direction: -1 | 1) => void;
  onChangeField: (fieldId: string, patch: Partial<MessageEmbed["fields"][number]>) => void;
}

export function EmbedEditorCard({
  index,
  embed,
  canMoveUp,
  canMoveDown,
  onChange,
  onRemove,
  onDuplicate,
  onMoveUp,
  onMoveDown,
  onAddField,
  onRemoveField,
  onMoveField,
  onChangeField,
}: EmbedEditorCardProps) {
  const [open, setOpen] = useState(true);
  const colorValue = parseHexColor(embed.color);
  const previewColor =
    colorValue !== undefined ? `#${colorValue.toString(16).padStart(6, "0")}` : "#3f4248";
  const title = embed.title.trim() || `Embed ${String(index + 1)}`;

  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--border)] bg-[rgba(255,255,255,0.015)]">
      <div className="flex items-center gap-2 px-3 py-2.5">
        <button
          type="button"
          onClick={() => {
            setOpen((v) => !v);
          }}
          className="inline-flex min-w-0 flex-1 items-center gap-2 rounded-[var(--radius-sm)] text-left text-[13px] font-medium text-[var(--text)] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]"
          aria-expanded={open}
        >
          {open ? (
            <ChevronDown size={16} className="shrink-0 text-[var(--text-muted)]" />
          ) : (
            <ChevronRight size={16} className="shrink-0 text-[var(--text-muted)]" />
          )}
          <span
            className="size-3 shrink-0 rounded-sm border border-black/20"
            style={{ backgroundColor: previewColor }}
            aria-hidden="true"
          />
          <span className="truncate">{title}</span>
        </button>
        <div className="flex items-center gap-1">
          <Badge tone="neutral">{embed.fields.length} fields</Badge>
          <IconButton
            label="Move embed up"
            icon={<ArrowUp />}
            size="sm"
            onClick={onMoveUp}
            disabled={!canMoveUp}
          />
          <IconButton
            label="Move embed down"
            icon={<ArrowDown />}
            size="sm"
            onClick={onMoveDown}
            disabled={!canMoveDown}
          />
          <IconButton label="Duplicate embed" icon={<Copy />} size="sm" onClick={onDuplicate} />
          <IconButton
            label="Remove embed"
            icon={<Trash2 />}
            size="sm"
            onClick={onRemove}
            className="hover:text-[var(--danger)]"
          />
        </div>
      </div>

      {open ? (
        <div className="space-y-4 border-t border-[var(--border)] px-3 py-3">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px]">
            <TextInput
              label="Title"
              value={embed.title}
              onChange={(e) => {
                onChange({ title: e.target.value });
              }}
              placeholder="Embed title"
            />
            <div className="min-w-0">
              <FieldLabel
                label="Color"
                hint={colorValue !== undefined ? previewColor.toUpperCase() : "Invalid"}
                htmlFor={`${embed.id}-color`}
              />
              <div className="flex items-center gap-2">
                <input
                  id={`${embed.id}-color`}
                  type="color"
                  value={colorValue !== undefined ? previewColor : "#5865f2"}
                  onChange={(e) => {
                    onChange({ color: e.target.value });
                  }}
                  className="h-9 w-11 cursor-pointer rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg)] p-1"
                  aria-label="Embed color picker"
                />
                <input
                  value={embed.color}
                  onChange={(e) => {
                    onChange({ color: e.target.value });
                  }}
                  placeholder="#5865F2"
                  className="h-9 min-w-0 flex-1 rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg)] px-3 text-[13px] text-[var(--text)] placeholder:text-[var(--text-faint)] hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent-muted)]"
                  aria-label="Embed color hex value"
                />
              </div>
            </div>
          </div>

          <TextArea
            label="Description"
            value={embed.description}
            onChange={(e) => {
              onChange({ description: e.target.value });
            }}
            placeholder="Embed description (supports Discord-style markdown)"
            className="min-h-[120px]"
          />

          <div className="grid gap-3 md:grid-cols-2">
            <TextInput
              label="Embed URL"
              value={embed.url}
              onChange={(e) => {
                onChange({ url: e.target.value });
              }}
              placeholder="https://..."
            />
            <TextInput
              label="Thumbnail URL"
              value={embed.thumbnailUrl}
              onChange={(e) => {
                onChange({ thumbnailUrl: e.target.value });
              }}
              placeholder="https://..."
            />
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <TextInput
              label="Author name"
              value={embed.authorName}
              onChange={(e) => {
                onChange({ authorName: e.target.value });
              }}
              placeholder="Author name"
            />
            <TextInput
              label="Author URL"
              value={embed.authorUrl}
              onChange={(e) => {
                onChange({ authorUrl: e.target.value });
              }}
              placeholder="https://..."
            />
          </div>
          <TextInput
            label="Author icon URL"
            value={embed.authorIconUrl}
            onChange={(e) => {
              onChange({ authorIconUrl: e.target.value });
            }}
            placeholder="https://..."
          />

          <div className="grid gap-3 md:grid-cols-2">
            <TextInput
              label="Footer text"
              value={embed.footerText}
              onChange={(e) => {
                onChange({ footerText: e.target.value });
              }}
              placeholder="Footer text"
            />
            <TextInput
              label="Footer icon URL"
              value={embed.footerIconUrl}
              onChange={(e) => {
                onChange({ footerIconUrl: e.target.value });
              }}
              placeholder="https://..."
            />
          </div>

          <TextInput
            label="Image URL"
            value={embed.imageUrl}
            onChange={(e) => {
              onChange({ imageUrl: e.target.value });
            }}
            placeholder="https://..."
          />

          <div className="border-t border-[var(--border)] pt-3">
            <div className="mb-2 flex items-center justify-between gap-3">
              <div>
                <p className="text-[12px] font-medium text-[var(--text)]">Fields</p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Up to 25 fields. Name and value are both required.
                </p>
              </div>
              <Button variant="secondary" size="sm" icon={<Plus />} onClick={onAddField}>
                Add field
              </Button>
            </div>

            {embed.fields.length === 0 ? (
              <p className="rounded-[var(--radius-sm)] border border-dashed border-[var(--border)] px-3 py-3 text-[12px] text-[var(--text-muted)]">
                No fields yet.
              </p>
            ) : (
              <div className="space-y-2">
                {embed.fields.map((field, fieldIndex) => (
                  <div
                    key={field.id}
                    className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg)]/40 p-3"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <p className="text-[11px] font-medium text-[var(--text-muted)]">
                        Field {String(fieldIndex + 1)}
                      </p>
                      <div className="flex items-center gap-1">
                        <label className="mr-1 inline-flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                          <input
                            type="checkbox"
                            checked={field.inline}
                            onChange={(e) => {
                              onChangeField(field.id, { inline: e.target.checked });
                            }}
                            className="size-3.5 accent-[var(--accent)]"
                          />
                          Inline
                        </label>
                        <IconButton
                          label="Move field up"
                          icon={<ArrowUp />}
                          size="sm"
                          onClick={() => {
                            onMoveField(field.id, -1);
                          }}
                          disabled={fieldIndex === 0}
                        />
                        <IconButton
                          label="Move field down"
                          icon={<ArrowDown />}
                          size="sm"
                          onClick={() => {
                            onMoveField(field.id, 1);
                          }}
                          disabled={fieldIndex === embed.fields.length - 1}
                        />
                        <IconButton
                          label="Remove field"
                          icon={<Trash2 />}
                          size="sm"
                          onClick={() => {
                            onRemoveField(field.id);
                          }}
                          className="hover:text-[var(--danger)]"
                        />
                      </div>
                    </div>
                    <div className="grid gap-3 md:grid-cols-2">
                      <TextInput
                        label="Name"
                        value={field.name}
                        onChange={(e) => {
                          onChangeField(field.id, { name: e.target.value });
                        }}
                        placeholder="Field name"
                      />
                      <TextArea
                        label="Value"
                        value={field.value}
                        onChange={(e) => {
                          onChangeField(field.id, { value: e.target.value });
                        }}
                        placeholder="Field value"
                        className="min-h-[72px]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
