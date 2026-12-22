import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  CircleAlert,
  Link2,
  Pencil,
  PlugZap,
  Plus,
  Save,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  Badge,
  Button,
  EmptyState,
  Panel,
  PanelBody,
  PanelHeader,
  TextInput,
} from "../../components/ui";
import {
  createWebhook,
  deleteWebhook,
  listWebhooks,
  setActiveWebhook,
  testWebhook,
  updateWebhook,
  type WebhookTestResult,
  type WebhookView,
} from "../../lib/tauri/webhooks";
import {
  hasErrors,
  validateNewWebhookInput,
  validateWebhookEditInput,
  type WebhookFieldErrors,
} from "./utils/webhookValidation";

interface WebhooksViewProps {
  onNotice?: (message: string) => void;
}

interface FormState {
  name: string;
  group: string;
  url: string;
}

const EMPTY_FORM: FormState = { name: "", group: "", url: "" };

export function WebhooksView({ onNotice }: WebhooksViewProps) {
  const [webhooks, setWebhooks] = useState<WebhookView[]>([]);
  const [activeWebhookId, setActiveWebhookIdState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<WebhookTestResult | null>(null);
  const [createForm, setCreateForm] = useState<FormState>(EMPTY_FORM);
  const [createErrors, setCreateErrors] = useState<WebhookFieldErrors>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<FormState>(EMPTY_FORM);
  const [editErrors, setEditErrors] = useState<WebhookFieldErrors>({});

  const groups = useMemo(() => {
    const names = new Set<string>();
    for (const w of webhooks) {
      if (w.group.trim()) names.add(w.group.trim());
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [webhooks]);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const state = await listWebhooks();
      setWebhooks(state.webhooks);
      setActiveWebhookIdState(state.activeWebhookId);
    } catch (e) {
      setError(toMessage(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh();
    }, 0);
    return () => {
      window.clearTimeout(timer);
    };
    // Initial load only.
  }, []);

  const handleCreate = async () => {
    const nextErrors = validateNewWebhookInput(createForm);
    setCreateErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setBusy("create");
    setError(null);
    setTestResult(null);
    try {
      await createWebhook({
        name: createForm.name.trim(),
        group: createForm.group.trim(),
        url: createForm.url.trim(),
      });
      setCreateForm(EMPTY_FORM);
      setCreateErrors({});
      await refresh();
      onNotice?.("Webhook saved.");
    } catch (e) {
      setError(toMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const startEdit = (webhook: WebhookView) => {
    setEditingId(webhook.id);
    setEditForm({ name: webhook.name, group: webhook.group, url: "" });
    setEditErrors({});
    setTestResult(null);
    setError(null);
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;
    const nextErrors = validateWebhookEditInput(editForm);
    setEditErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    setBusy(`edit:${editingId}`);
    setError(null);
    try {
      await updateWebhook({
        id: editingId,
        name: editForm.name.trim(),
        group: editForm.group.trim(),
        ...(editForm.url.trim() ? { url: editForm.url.trim() } : {}),
      });
      setEditingId(null);
      setEditForm(EMPTY_FORM);
      setEditErrors({});
      await refresh();
      onNotice?.("Webhook updated.");
    } catch (e) {
      setError(toMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const handleDelete = async (webhook: WebhookView) => {
    const confirmed = window.confirm(`Remove "${webhook.name}"? This cannot be undone.`);
    if (!confirmed) return;
    setBusy(`delete:${webhook.id}`);
    setError(null);
    setTestResult(null);
    try {
      await deleteWebhook(webhook.id);
      if (editingId === webhook.id) {
        setEditingId(null);
        setEditForm(EMPTY_FORM);
      }
      await refresh();
      onNotice?.("Webhook removed.");
    } catch (e) {
      setError(toMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const handleSetActive = async (id: string | null) => {
    setBusy(`active:${id ?? "none"}`);
    setError(null);
    try {
      const next = await setActiveWebhook(id);
      setActiveWebhookIdState(next);
      onNotice?.(next ? "Active webhook selected." : "Active webhook cleared.");
    } catch (e) {
      setError(toMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const handleTest = async (webhook: WebhookView) => {
    setBusy(`test:${webhook.id}`);
    setError(null);
    setTestResult(null);
    try {
      const result = await testWebhook(webhook.id);
      setTestResult(result);
    } catch (e) {
      setError(toMessage(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <Panel className="h-fit min-w-0">
        <PanelHeader
          title="Add webhook"
          description="Webhook URLs are stored in the OS credential store. Only names and IDs are saved in JSON."
          actions={<Badge tone="neutral">{groups.length} groups</Badge>}
        />
        <PanelBody className="space-y-4">
          <div className="space-y-1">
            <TextInput
              label="Display name"
              value={createForm.name}
              onChange={(e) => {
                const value = e.target.value;
                setCreateForm((v) => ({ ...v, name: value }));
                if (createErrors.name) setCreateErrors((v) => ({ ...v, name: undefined }));
              }}
              placeholder="Announcements"
              hint="Required"
              aria-invalid={Boolean(createErrors.name)}
            />
            <FieldError message={createErrors.name} />
          </div>
          <div className="space-y-1">
            <TextInput
              label="Group"
              value={createForm.group}
              onChange={(e) => {
                const value = e.target.value;
                setCreateForm((v) => ({ ...v, group: value }));
                if (createErrors.group) setCreateErrors((v) => ({ ...v, group: undefined }));
              }}
              placeholder="Ops / Marketing / Dev"
              hint="Optional"
              aria-invalid={Boolean(createErrors.group)}
            />
            <FieldError message={createErrors.group} />
          </div>
          <div className="space-y-1">
            <TextInput
              label="Webhook URL"
              value={createForm.url}
              onChange={(e) => {
                const value = e.target.value;
                setCreateForm((v) => ({ ...v, url: value }));
                if (createErrors.url) setCreateErrors((v) => ({ ...v, url: undefined }));
              }}
              placeholder="https://discord.com/api/webhooks/..."
              hint="Stored securely"
              type="password"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={Boolean(createErrors.url)}
            />
            <FieldError message={createErrors.url} />
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
            <p className="text-[12px] text-[var(--text-muted)]">
              The URL is never shown in logs or error messages.
            </p>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus size={14} />}
              onClick={() => void handleCreate()}
              disabled={busy === "create"}
            >
              {busy === "create" ? "Saving..." : "Add webhook"}
            </Button>
          </div>
        </PanelBody>
      </Panel>

      <Panel className="min-w-0">
        <PanelHeader
          title="Saved webhooks"
          description="Select an active webhook, test the connection, or edit details."
          actions={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void refresh()}
              disabled={loading || busy !== null}
            >
              Refresh
            </Button>
          }
        />
        <PanelBody className="space-y-3">
          {error ? <Notice tone="danger" message={error} /> : null}
          {testResult ? (
            <Notice tone={testResult.ok ? "success" : "danger"} message={testResult.message} />
          ) : null}

          {loading ? (
            <p className="text-[13px] text-[var(--text-muted)]">Loading webhooks...</p>
          ) : webhooks.length === 0 ? (
            <EmptyState
              icon={Link2}
              title="No webhooks yet"
              description="Add a Discord webhook to store it securely and reuse it from the editor."
            />
          ) : (
            <div className="space-y-3">
              {webhooks.map((webhook) => {
                const isActive = webhook.id === activeWebhookId;
                const isEditing = webhook.id === editingId;
                return (
                  <div
                    key={webhook.id}
                    className={[
                      "rounded-[var(--radius-md)] border p-3",
                      isActive
                        ? "border-[var(--accent-border)] bg-[var(--accent-muted)]/30"
                        : "border-[var(--border)] bg-[rgba(255,255,255,0.015)]",
                    ].join(" ")}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-[14px] font-medium text-[var(--text)]">
                            {webhook.name}
                          </p>
                          {isActive ? <Badge tone="accent">Active</Badge> : null}
                          {webhook.group.trim() ? (
                            <Badge tone="neutral">{webhook.group}</Badge>
                          ) : (
                            <Badge tone="neutral">Ungrouped</Badge>
                          )}
                          {!webhook.hasSecret ? <Badge tone="warning">Missing URL</Badge> : null}
                        </div>
                        <p className="mt-1 text-[11px] text-[var(--text-faint)]">
                          ID: {webhook.id}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          variant={isActive ? "secondary" : "ghost"}
                          size="sm"
                          icon={<Star size={14} />}
                          onClick={() => void handleSetActive(isActive ? null : webhook.id)}
                          disabled={busy !== null}
                          aria-label={isActive ? "Clear active webhook" : "Set active webhook"}
                        >
                          {isActive ? "Active" : "Set active"}
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={<PlugZap size={14} />}
                          onClick={() => void handleTest(webhook)}
                          disabled={busy !== null}
                        >
                          {busy === `test:${webhook.id}` ? "Testing..." : "Test"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={isEditing ? <X size={14} /> : <Pencil size={14} />}
                          onClick={() => {
                            if (isEditing) {
                              setEditingId(null);
                              setEditForm(EMPTY_FORM);
                            } else {
                              startEdit(webhook);
                            }
                          }}
                          disabled={busy !== null}
                        >
                          {isEditing ? "Cancel" : "Edit"}
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          icon={<Trash2 size={14} />}
                          onClick={() => void handleDelete(webhook)}
                          disabled={busy !== null}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="mt-4 space-y-3 border-t border-[var(--border)] pt-3">
                        <div className="grid gap-3 md:grid-cols-2">
                          <div className="space-y-1">
                            <TextInput
                              label="Display name"
                              value={editForm.name}
                              onChange={(e) => {
                                const value = e.target.value;
                                setEditForm((v) => ({ ...v, name: value }));
                                if (editErrors.name) setEditErrors((v) => ({ ...v, name: undefined }));
                              }}
                              aria-invalid={Boolean(editErrors.name)}
                            />
                            <FieldError message={editErrors.name} />
                          </div>
                          <div className="space-y-1">
                            <TextInput
                              label="Group"
                              value={editForm.group}
                              onChange={(e) => {
                                const value = e.target.value;
                                setEditForm((v) => ({ ...v, group: value }));
                                if (editErrors.group) setEditErrors((v) => ({ ...v, group: undefined }));
                              }}
                              placeholder="Optional"
                              aria-invalid={Boolean(editErrors.group)}
                            />
                            <FieldError message={editErrors.group} />
                          </div>
                        </div>
                        <div className="space-y-1">
                          <TextInput
                            label="New webhook URL"
                            value={editForm.url}
                            onChange={(e) => {
                              const value = e.target.value;
                              setEditForm((v) => ({ ...v, url: value }));
                              if (editErrors.url) setEditErrors((v) => ({ ...v, url: undefined }));
                            }}
                            placeholder="Leave blank to keep the stored URL"
                            hint="Optional"
                            type="password"
                            autoComplete="off"
                            spellCheck={false}
                            aria-invalid={Boolean(editErrors.url)}
                          />
                          <FieldError message={editErrors.url} />
                        </div>
                        <div className="flex justify-end">
                          <Button
                            variant="primary"
                            size="sm"
                            icon={<Save size={14} />}
                            onClick={() => void handleSaveEdit()}
                            disabled={busy !== null}
                          >
                            {busy === `edit:${webhook.id}` ? "Saving..." : "Save changes"}
                          </Button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </PanelBody>
      </Panel>
    </div>
  );
}

function Notice({ tone, message }: { tone: "danger" | "success"; message: string }) {
  const isDanger = tone === "danger";
  return (
    <div
      className={[
        "flex items-start gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-[12px]",
        isDanger
          ? "border-[rgba(224,98,102,0.28)] bg-[rgba(224,98,102,0.08)] text-[#f0a8ab]"
          : "border-[rgba(67,179,111,0.28)] bg-[rgba(67,179,111,0.08)] text-[#9adbb2]",
      ].join(" ")}
      role="status"
      aria-live="polite"
    >
      {isDanger ? (
        <CircleAlert size={14} className="mt-0.5 shrink-0" />
      ) : (
        <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
      )}
      <span>{message}</span>
    </div>
  );
}

function toMessage(error: unknown): string {
  if (typeof error === "string") return sanitizeError(error);
  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message?: unknown }).message === "string"
  ) {
    return sanitizeError((error as { message: string }).message);
  }
  return "Something went wrong. Please try again.";
}

function sanitizeError(message: string): string {
  // Defense in depth: never surface anything that looks like a Discord webhook URL.
  if (
    message.includes("discord.com/api/webhooks") ||
    message.includes("discordapp.com/api/webhooks")
  ) {
    return "The webhook request failed. Check the webhook configuration and try again.";
  }
  return message;
}
