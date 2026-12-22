import type { ReactNode } from "react";
import type { NavId } from "../../types/navigation";
import type { NavItemDef } from "../../app/navigation";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

type AppStatus = "loading" | "ready" | "offline";

interface AppShellProps {
  navItems: NavItemDef[];
  activeNavId: NavId;
  onSelectNav: (id: NavId) => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  status: AppStatus;
  statusLabel: string;
  version: string;
  busyAction: string | null;
  onNewMessage: () => void;
  onSendDisabledClick: () => void;
  children: ReactNode;
}

export function AppShell({
  navItems,
  activeNavId,
  onSelectNav,
  sidebarCollapsed,
  onToggleSidebar,
  status,
  statusLabel,
  version,
  busyAction,
  onNewMessage,
  onSendDisabledClick,
  children,
}: AppShellProps) {
  const activeItem = navItems.find((item) => item.id === activeNavId) ?? navItems[0];
  if (!activeItem) {
    throw new Error("AppShell requires at least one navigation item");
  }

  return (
    <div className="flex h-screen min-h-[560px] min-w-[320px] overflow-hidden bg-[var(--bg)] text-[var(--text)]">
      <Sidebar
        items={navItems}
        activeId={activeNavId}
        collapsed={sidebarCollapsed}
        onSelect={onSelectNav}
        onToggleCollapsed={onToggleSidebar}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeItem={activeItem}
          status={status}
          statusLabel={statusLabel}
          version={version}
          busyAction={busyAction}
          onNewMessage={onNewMessage}
          onSendDisabledClick={onSendDisabledClick}
        />

        <main className="min-h-0 flex-1 overflow-auto bg-[linear-gradient(180deg,rgba(255,255,255,0.012)_0%,rgba(255,255,255,0)_120px)]">
          <div className="mx-auto flex min-h-full w-full max-w-[1520px] flex-col p-4 md:p-5">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
