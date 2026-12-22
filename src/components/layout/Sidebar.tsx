import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import type { NavId, NavItemDef } from "../../types/navigation";
import { IconButton } from "../ui/IconButton";

interface SidebarProps {
  items: NavItemDef[];
  activeId: NavId;
  collapsed: boolean;
  onSelect: (id: NavId) => void;
  onToggleCollapsed: () => void;
}

export function Sidebar({ items, activeId, collapsed, onSelect, onToggleCollapsed }: SidebarProps) {
  return (
    <aside
      className={[
        "flex shrink-0 flex-col border-r border-[var(--border)] bg-[var(--bg-elevated)] transition-[width] duration-[180ms] ease-out",
        collapsed ? "w-[68px]" : "w-[240px]",
      ].join(" ")}
    >
      <div className="flex h-14 items-center justify-between border-b border-[var(--border)] px-3">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[var(--accent-border)] bg-[var(--accent-muted)] text-[13px] font-semibold text-[#d7dbff]"
            aria-hidden="true"
          >
            H
          </div>
          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold tracking-[-0.01em] text-[var(--text)]">
                HookStudio
              </p>
              <p className="truncate text-[11px] text-[var(--text-muted)]">Webhook workspace</p>
            </div>
          ) : null}
        </div>

        <IconButton
          label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          icon={collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          onClick={onToggleCollapsed}
          size="sm"
          className={collapsed ? "mx-auto" : ""}
        />
      </div>

      <nav aria-label="Main" className="flex-1 px-2 py-3">
        {!collapsed ? (
          <p className="px-2 pb-2 text-[11px] font-medium tracking-[0.04em] text-[var(--text-faint)]">
            Workspace
          </p>
        ) : null}
        <ul className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeId;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelect(item.id);
                  }}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "group flex w-full items-center gap-3 rounded-[var(--radius-sm)] border px-2.5 py-2 text-left transition-[background-color,border-color,color] duration-[var(--transition)]",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]",
                    active
                      ? "border-[var(--accent-border)] bg-[var(--accent-muted)] text-[var(--text)]"
                      : "border-transparent text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] active:bg-[var(--surface-active)]",
                    collapsed ? "justify-center px-0" : "",
                  ].join(" ")}
                >
                  <Icon
                    size={18}
                    className={[
                      "shrink-0",
                      active
                        ? "text-[#b9c2ff]"
                        : "text-[var(--text-muted)] group-hover:text-[var(--text)]",
                    ].join(" ")}
                    aria-hidden="true"
                  />
                  {!collapsed ? (
                    <span className="truncate text-[13px] font-medium">{item.label}</span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-[var(--border)] px-3 py-3">
        {!collapsed ? (
          <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[rgba(255,255,255,0.02)] px-3 py-2.5">
            <p className="text-[11px] font-medium text-[var(--text-muted)]">Local data</p>
            <p className="mt-1 text-[11px] leading-5 text-[var(--text-faint)]">
              Stored in your app data folder. Webhook URLs stay in OS credential storage.
            </p>
          </div>
        ) : (
          <div className="flex justify-center">
            <span className="size-2 rounded-full bg-[var(--success)]" title="Local storage mode" />
          </div>
        )}
      </div>
    </aside>
  );
}
