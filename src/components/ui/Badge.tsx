import type { ReactNode } from "react";

type BadgeTone = "neutral" | "accent" | "success" | "warning" | "danger";

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "border-[var(--border)] bg-[rgba(255,255,255,0.03)] text-[var(--text-muted)]",
  accent: "border-[var(--accent-border)] bg-[var(--accent-muted)] text-[#c7cdff]",
  success: "border-[rgba(67,179,111,0.35)] bg-[rgba(67,179,111,0.12)] text-[#8dd9aa]",
  warning: "border-[rgba(214,160,74,0.35)] bg-[rgba(214,160,74,0.12)] text-[#e9c88f]",
  danger: "border-[rgba(224,98,102,0.35)] bg-[rgba(224,98,102,0.12)] text-[#f0a8ab]",
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-[var(--text-muted)]",
  accent: "bg-[var(--accent)]",
  success: "bg-[var(--success)]",
  warning: "bg-[var(--warning)]",
  danger: "bg-[var(--danger)]",
};

export function Badge({ children, tone = "neutral", dot = false, className = "" }: BadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-5 whitespace-nowrap",
        TONE_CLASSES[tone],
        className,
      ].join(" ")}
    >
      {dot ? (
        <span className={`size-1.5 rounded-full ${DOT_CLASSES[tone]}`} aria-hidden="true" />
      ) : null}
      {children}
    </span>
  );
}
