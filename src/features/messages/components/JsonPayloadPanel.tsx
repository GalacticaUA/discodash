import { useState } from "react";
import { Button } from "../../../components/ui";

interface JsonPayloadPanelProps {
  json: string;
  validationErrors: string[];
}

export function JsonPayloadPanel({ json, validationErrors }: JsonPayloadPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
      }, 1200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[12px] text-[var(--text-muted)]">
          Read-only Discord webhook payload preview.
        </p>
        <Button variant="secondary" size="sm" onClick={() => void handleCopy()}>
          {copied ? "Copied" : "Copy JSON"}
        </Button>
      </div>

      <pre className="max-h-[420px] overflow-auto rounded-[var(--radius-sm)] border border-[var(--border)] bg-[#111318] p-3 text-[12px] leading-5 text-[#cfd5e2]">
        <code>{json}</code>
      </pre>

      <div className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[rgba(255,255,255,0.02)] p-3">
        <p className="text-[12px] font-medium text-[var(--text)]">Validation</p>
        {validationErrors.length === 0 ? (
          <p className="mt-1 text-[12px] text-[#8dd9aa]">
            Payload is valid for the checks currently implemented.
          </p>
        ) : (
          <ul className="mt-2 space-y-1.5 text-[12px] text-[#f0a8ab]">
            {validationErrors.map((error) => (
              <li key={error} className="leading-5">
                {error}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
