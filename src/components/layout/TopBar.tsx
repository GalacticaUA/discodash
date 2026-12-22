import { Minus, Plus, Send } from "lucide-react";
import type { NavItemDef } from "../../types/navigation";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { IconButton } from "../ui/IconButton";

type AppStatus = "loading" | "ready" | "offline";

interface TopBarProps {
  activeItem: NavItemDef;
  status: AppStatus;
  statusLabel: string;
  version: string;
  busyAction: string | null;
  onNewMessage: () => void;
  onSendDisabledClick: () => void;
}

export function TopBar({
  activeItem,
  status,
  statusLabel,
  version,
  busyAction,
  onNewMessage,
  onSendDisabledClick,
}: TopBarProps) {
  const statusTone = status === "ready" ? "success" : status === "loading" ? "warning" : "neutral";

  return (
    <header className="flex min-h-14 items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h1 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-[var(--text)]">
            {activeItem.label}
          </h1>
          <span className="hidden text-[var(--text-faint)] sm:inline">/</span>
          <p className="hidden truncate text-[12px] text-[var(--text-muted)] sm:block">
            {activeItem.description}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="mr-1 hidden items-center gap-2 md:flex">
          <Badge tone={statusTone} dot>
            {statusLabel}
          </Badge>
          <span className="text-[11px] text-[var(--text-faint)]">v{version}</span>
        </div>

        <div className="hidden h-6 w-px bg-[var(--border)] md:block" aria-hidden="true" />

        <div className="flex items-center gap-1">
          <IconButton label="Zoom out (not available yet)" icon={<Minus />} disabled />
          <IconButton label="Zoom in (not available yet)" icon={<Plus />} disabled />
        </div>

        <div className="hidden h-6 w-px bg-[var(--border)] sm:block" aria-hidden="true" />

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={onNewMessage}
            icon={<Plus />}
            className="hidden sm:inline-flex"
          >
            New message
          </Button>
          <IconButton
            label="New message"
            icon={<Plus />}
            onClick={onNewMessage}
            className="sm:hidden"
          />
          <Button
            variant="primary"
            size="sm"
            icon={<Send />}
            onClick={onSendDisabledClick}
            disabled={busyAction === "send"}
            title="Sending will be available when webhook delivery is implemented"
          >
            Send
          </Button>
        </div>
      </div>
    </header>
  );
}
