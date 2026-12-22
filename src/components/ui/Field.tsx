import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

interface FieldLabelProps {
  label: string;
  hint?: string | undefined;
  htmlFor?: string | undefined;
}

export function FieldLabel({ label, hint, htmlFor }: FieldLabelProps) {
  return (
    <div className="mb-1.5 flex items-center justify-between gap-3">
      <label htmlFor={htmlFor} className="text-[12px] font-medium text-[var(--text)]">
        {label}
      </label>
      {hint ? <span className="text-[11px] text-[var(--text-faint)]">{hint}</span> : null}
    </div>
  );
}

const inputBaseClasses = [
  "w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg)] px-3 text-[13px] text-[var(--text)]",
  "placeholder:text-[var(--text-faint)]",
  "transition-[border-color,background-color,box-shadow] duration-[var(--transition)]",
  "hover:border-[var(--border-strong)]",
  "focus-visible:outline-none focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent-muted)]",
  "disabled:cursor-not-allowed disabled:opacity-50",
].join(" ");

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string | undefined;
}

export function TextInput({ label, hint, id, className = "", ...props }: TextInputProps) {
  const inputId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="min-w-0">
      <FieldLabel label={label} hint={hint} htmlFor={inputId} />
      <input id={inputId} className={[inputBaseClasses, "h-9", className].join(" ")} {...props} />
    </div>
  );
}

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: string | undefined;
}

export function TextArea({ label, hint, id, className = "", ...props }: TextAreaProps) {
  const inputId = id ?? props.name ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="min-w-0">
      <FieldLabel label={label} hint={hint} htmlFor={inputId} />
      <textarea
        id={inputId}
        className={[inputBaseClasses, "min-h-[140px] resize-y py-2.5 leading-6", className].join(
          " ",
        )}
        {...props}
      />
    </div>
  );
}
