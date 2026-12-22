import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--accent)] text-white border-transparent hover:bg-[var(--accent-hover)] active:bg-[#5f6ae0]",
  secondary:
    "bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)] active:bg-[var(--surface-active)]",
  ghost:
    "bg-transparent text-[var(--text-muted)] border-transparent hover:bg-[var(--surface-hover)] hover:text-[var(--text)] active:bg-[var(--surface-active)]",
  danger:
    "bg-transparent text-[var(--danger)] border-[rgba(224,98,102,0.35)] hover:bg-[rgba(224,98,102,0.1)] active:bg-[rgba(224,98,102,0.16)]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-2.5 text-[13px] gap-1.5",
  md: "h-9 px-3 text-sm gap-2",
};

export function Button({
  variant = "secondary",
  size = "md",
  icon,
  className = "",
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={[
        "inline-flex items-center justify-center rounded-[var(--radius-sm)] border font-medium transition-[background-color,border-color,color,opacity] duration-[var(--transition)]",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]",
        "disabled:pointer-events-none disabled:opacity-45",
        "select-none whitespace-nowrap",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      ].join(" ")}
      {...props}
    >
      {icon ? <span className="shrink-0 [&_svg]:size-4">{icon}</span> : null}
      <span>{children}</span>
    </button>
  );
}
