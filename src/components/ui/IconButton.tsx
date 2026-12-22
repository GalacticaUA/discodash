import type { ButtonHTMLAttributes, ReactNode } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon: ReactNode;
  active?: boolean;
  size?: "sm" | "md";
}

export function IconButton({
  label,
  icon,
  active = false,
  size = "md",
  className = "",
  type = "button",
  ...props
}: IconButtonProps) {
  const sizeClass = size === "sm" ? "size-8 [&_svg]:size-4" : "size-9 [&_svg]:size-[18px]";

  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={[
        "inline-flex items-center justify-center rounded-[var(--radius-sm)] border transition-[background-color,border-color,color,opacity] duration-[var(--transition)]",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]",
        "disabled:pointer-events-none disabled:opacity-45",
        active
          ? "border-[var(--border-strong)] bg-[var(--surface-active)] text-[var(--text)]"
          : "border-transparent bg-transparent text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] active:bg-[var(--surface-active)]",
        sizeClass,
        className,
      ].join(" ")}
      {...props}
    >
      {icon}
    </button>
  );
}
