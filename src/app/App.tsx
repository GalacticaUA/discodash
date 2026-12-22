import { useEffect, useState } from "react";
import { Files, LayoutTemplate, Settings } from "lucide-react";
import { AppShell } from "../components/layout/AppShell";
import { NAV_ITEMS, getNavItem } from "./navigation";
import { PlaceholderView } from "./views/PlaceholderView";
import { MessageEditor } from "../features/messages/components/MessageEditor";
import { WebhooksView } from "../features/webhooks/WebhooksView";
import { createEmptyDraft, createStarterDraft } from "../features/messages/defaults";
import type { MessageDraft } from "../features/messages/types";
import { getAppBootstrap, type AppBootstrap } from "../lib/tauri/app";
import type { NavId } from "../types/navigation";

const FALLBACK_BOOTSTRAP: AppBootstrap = {
  appName: "HookStudio",
  version: "0.1.0",
  schemaVersion: 1,
  storageReady: false,
  message: "Frontend loaded. Connect to the Tauri backend to verify storage initialization.",
};

type AppStatus = "loading" | "ready" | "offline";

export function App() {
  const [bootstrap, setBootstrap] = useState<AppBootstrap>(FALLBACK_BOOTSTRAP);
  const [status, setStatus] = useState<AppStatus>("loading");
  const [activeNav, setActiveNav] = useState<NavId>("editor");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [draft, setDraft] = useState<MessageDraft>(createStarterDraft());
  const [notice, setNotice] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void getAppBootstrap()
      .then((data) => {
        if (!active) return;
        setBootstrap(data);
        setStatus("ready");
      })
      .catch(() => {
        if (!active) return;
        setStatus("offline");
      });

    return () => {
      active = false;
    };
  }, []);

  const statusLabel =
    status === "ready"
      ? "Backend connected"
      : status === "loading"
        ? "Connecting"
        : "Frontend preview";

  const handleSelectNav = (id: NavId) => {
    setActiveNav(id);
    setNotice(null);
  };

  const handleNewMessage = () => {
    setActiveNav("editor");
    setDraft(createEmptyDraft());
    setNotice("Started a new draft.");
  };

  const handleSendDisabledClick = () => {
    setActiveNav("editor");
    setNotice("Sending is not available yet. Webhook delivery will be added in a later step.");
  };

  const handleShowStorageStatus = () => {
    setBusyAction("status");
    const message = bootstrap.storageReady
      ? `Local storage initialized (schema v${String(bootstrap.schemaVersion)}).`
      : "Storage will initialize when the Tauri backend is connected.";
    setNotice(message);
    window.setTimeout(() => {
      setBusyAction(null);
    }, 0);
  };

  return (
    <AppShell
      navItems={NAV_ITEMS}
      activeNavId={activeNav}
      onSelectNav={handleSelectNav}
      sidebarCollapsed={sidebarCollapsed}
      onToggleSidebar={() => {
        setSidebarCollapsed((value) => !value);
      }}
      status={status}
      statusLabel={statusLabel}
      version={bootstrap.version}
      busyAction={busyAction}
      onNewMessage={handleNewMessage}
      onSendDisabledClick={handleSendDisabledClick}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4">
        <WorkspaceHeader
          title={getNavItem(activeNav).label}
          description={getNavItem(activeNav).description}
          storageReady={bootstrap.storageReady}
          schemaVersion={bootstrap.schemaVersion}
        />

        {activeNav === "editor" ? (
          <div className="flex min-h-0 flex-1 flex-col gap-3">
            {notice ? (
              <div
                className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[12px] text-[var(--text-muted)]"
                role="status"
                aria-live="polite"
              >
                {notice}
              </div>
            ) : null}
            <MessageEditor
              draft={draft}
              onChange={(next) => {
                setDraft(next);
                if (notice) setNotice(null);
              }}
              onReset={() => {
                setDraft(createEmptyDraft());
                setNotice("Draft reset.");
              }}
            />
          </div>
        ) : null}

        {activeNav === "messages" ? (
          <PlaceholderView
            icon={Files}
            title="Messages"
            description="Saved drafts and sent-message records will appear here."
            items={[
              "Store messages locally as JSON in the app data directory.",
              "Open a saved message back into the editor.",
              "Keep message history available between app updates.",
            ]}
            primaryAction={{ label: "Create a message", onClick: handleNewMessage }}
            secondaryAction={{ label: "Check storage status", onClick: handleShowStorageStatus }}
          />
        ) : null}

        {activeNav === "templates" ? (
          <PlaceholderView
            icon={LayoutTemplate}
            title="Templates"
            description="Reusable message starters for announcements and updates."
            items={[
              "Save reusable message templates locally.",
              "Start a new draft from a template.",
              "Keep templates lightweight and easy to scan.",
            ]}
            primaryAction={{ label: "Start from blank draft", onClick: handleNewMessage }}
            secondaryAction={{ label: "Check storage status", onClick: handleShowStorageStatus }}
          />
        ) : null}

        {activeNav === "webhooks" ? (
          <div className="flex min-h-0 flex-1 flex-col gap-3">
            {notice ? (
              <div
                className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[12px] text-[var(--text-muted)]"
                role="status"
                aria-live="polite"
              >
                {notice}
              </div>
            ) : null}
            <WebhooksView
              onNotice={(message) => {
                setNotice(message);
              }}
            />
          </div>
        ) : null}

        {activeNav === "settings" ? (
          <PlaceholderView
            icon={Settings}
            title="Settings"
            description="Preferences for the HookStudio desktop app."
            items={[
              "Theme and layout preferences.",
              "Local data and storage diagnostics.",
              "Safe defaults with no external services required.",
            ]}
            primaryAction={{ label: "Check storage status", onClick: handleShowStorageStatus }}
            secondaryAction={{
              label: "Open editor",
              onClick: () => {
                setActiveNav("editor");
              },
            }}
          />
        ) : null}

        {notice && activeNav !== "editor" ? (
          <div
            className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[12px] text-[var(--text-muted)]"
            role="status"
            aria-live="polite"
          >
            {notice}
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}

function WorkspaceHeader({
  title,
  description,
  storageReady,
  schemaVersion,
}: {
  title: string;
  description: string;
  storageReady: boolean;
  schemaVersion: number;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-medium tracking-[0.04em] text-[var(--text-faint)]">
          HookStudio
        </p>
        <h2 className="mt-1 text-[20px] font-semibold tracking-[-0.02em] text-[var(--text)]">
          {title}
        </h2>
        <p className="mt-1 max-w-3xl text-[13px] leading-6 text-[var(--text-muted)]">
          {description}
        </p>
      </div>
      <div className="flex items-center gap-2 text-[11px] text-[var(--text-faint)]">
        <span className="rounded-md border border-[var(--border)] bg-[rgba(255,255,255,0.02)] px-2 py-1">
          Schema v{String(schemaVersion)}
        </span>
        <span className="rounded-md border border-[var(--border)] bg-[rgba(255,255,255,0.02)] px-2 py-1">
          {storageReady ? "Storage ready" : "Storage pending"}
        </span>
      </div>
    </div>
  );
}
