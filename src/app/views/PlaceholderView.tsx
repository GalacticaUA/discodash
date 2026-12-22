import type { LucideIcon } from "lucide-react";
import { Badge, Button, EmptyState, Panel, PanelBody, PanelHeader } from "../../components/ui";

interface PlaceholderAction {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

interface PlaceholderViewProps {
  icon: LucideIcon;
  title: string;
  description: string;
  items: string[];
  primaryAction?: PlaceholderAction;
  secondaryAction?: PlaceholderAction;
}

export function PlaceholderView({
  icon,
  title,
  description,
  items,
  primaryAction,
  secondaryAction,
}: PlaceholderViewProps) {
  return (
    <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <Panel className="min-w-0">
        <PanelHeader
          title={title}
          description={description}
          actions={<Badge tone="neutral">Not implemented yet</Badge>}
        />
        <PanelBody>
          <EmptyState
            icon={icon}
            title={title}
            description="This section is part of the app shell and navigation is ready. The data and actions for it will be implemented in a later step."
            action={
              primaryAction || secondaryAction ? (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {primaryAction ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={primaryAction.onClick}
                      disabled={primaryAction.disabled ?? false}
                    >
                      {primaryAction.label}
                    </Button>
                  ) : null}
                  {secondaryAction ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={secondaryAction.onClick}
                      disabled={secondaryAction.disabled ?? false}
                    >
                      {secondaryAction.label}
                    </Button>
                  ) : null}
                </div>
              ) : undefined
            }
          />
        </PanelBody>
      </Panel>

      <Panel className="h-fit min-w-0">
        <PanelHeader
          title="Planned in this area"
          description="Scope for the next implementation pass."
        />
        <PanelBody>
          <ul className="space-y-2.5">
            {items.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-[13px] text-[var(--text-muted)]"
              >
                <span
                  className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                  aria-hidden="true"
                />
                <span className="leading-6">{item}</span>
              </li>
            ))}
          </ul>
        </PanelBody>
      </Panel>
    </div>
  );
}
