import type { HTMLAttributes, ReactNode } from "react";

interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

interface PanelHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function Panel({ children, className = "", ...props }: PanelProps) {
  return (
    <section
      className={[
        "rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)]",
        className,
      ].join(" ")}
      {...props}
    >
      {children}
    </section>
  );
}

export function PanelHeader({ title, description, actions }: PanelHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] px-4 py-3">
      <div className="min-w-0">
        <h2 className="text-[13px] font-semibold text-[var(--text)]">{title}</h2>
        {description ? (
          <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function PanelBody({ children, className = "", ...props }: PanelProps) {
  return (
    <div className={["p-4", className].join(" ")} {...props}>
      {children}
    </div>
  );
}
