import type { ReactNode } from "react";

interface MarkdownContentProps {
  content: string;
  className?: string;
}

interface InlineRule {
  pattern: RegExp;
  render: (match: RegExpMatchArray, key: string) => ReactNode;
}

const INLINE_RULES: InlineRule[] = [
  {
    pattern: /^\|\|([\s\S]+?)\|\|/,
    render: (m, key) => (
      <span
        key={key}
        className="rounded bg-[#2b2d31] px-1 text-[#2b2d31] transition-colors hover:text-[#dbdee1]"
      >
        {renderInline(m[1] ?? "", `${key}-sp`)}
      </span>
    ),
  },
  {
    pattern: /^\*\*([\s\S]+?)\*\*/,
    render: (m, key) => (
      <strong key={key} className="font-semibold text-[#f2f3f5]">
        {renderInline(m[1] ?? "", `${key}-b`)}
      </strong>
    ),
  },
  {
    pattern: /^__([\s\S]+?)__/,
    render: (m, key) => (
      <span key={key} className="underline">
        {renderInline(m[1] ?? "", `${key}-u`)}
      </span>
    ),
  },
  {
    pattern: /^\*([\s\S]+?)\*|^_([\s\S]+?)_/,
    render: (m, key) => <em key={key}>{renderInline(m[1] ?? m[2] ?? "", `${key}-i`)}</em>,
  },
  {
    pattern: /^~~([\s\S]+?)~~/,
    render: (m, key) => (
      <span key={key} className="line-through">
        {renderInline(m[1] ?? "", `${key}-s`)}
      </span>
    ),
  },
  {
    pattern: /^`([^`\n]+)`/,
    render: (m, key) => (
      <code
        key={key}
        className="rounded bg-[#1e1f22] px-1 py-0.5 font-mono text-[0.9em] text-[#dbdee1]"
      >
        {m[1] ?? ""}
      </code>
    ),
  },
  {
    pattern: /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/,
    render: (m, key) => (
      <a
        key={key}
        href={m[2]}
        target="_blank"
        rel="noreferrer noopener"
        className="text-[#00a8fc] underline-offset-2 hover:underline"
      >
        {renderInline(m[1] ?? "", `${key}-l`)}
      </a>
    ),
  },
];

function renderInline(text: string, seed: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let remaining = text;
  let index = 0;

  while (remaining.length > 0) {
    let matched = false;
    for (const rule of INLINE_RULES) {
      const match = rule.pattern.exec(remaining);
      if (match) {
        nodes.push(rule.render(match, `${seed}-${String(index)}`));
        remaining = remaining.slice(match[0].length);
        index += 1;
        matched = true;
        break;
      }
    }
    if (!matched) {
      // consume until next potential marker
      const next = remaining.slice(1).search(/[`*_~|[]/);
      const take = next === -1 ? remaining.length : next + 1;
      const chunk = remaining.slice(0, take);
      const prev = nodes[nodes.length - 1];
      if (typeof prev === "string") {
        nodes[nodes.length - 1] = prev + chunk;
      } else {
        nodes.push(chunk);
      }
      remaining = remaining.slice(take);
    }
  }

  return nodes;
}

function renderBlocks(content: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // Split code blocks first
  const parts = content.split(/(```(?:[a-zA-Z0-9_-]+)?\n?[\s\S]*?```)/g);
  let key = 0;
  for (const part of parts) {
    if (!part) continue;
    const codeBlock = /^```(?:([a-zA-Z0-9_-]+)?\n)?([\s\S]*?)```$/.exec(part);
    if (codeBlock) {
      const code = (codeBlock[2] ?? "").replace(/\n$/, "");
      nodes.push(
        <pre
          key={`cb-${String(key)}`}
          className="my-2 overflow-x-auto rounded-md border border-[#1e1f22] bg-[#2b2d31] p-3 text-[12px] leading-5 text-[#dbdee1]"
        >
          <code>{code}</code>
        </pre>,
      );
      key += 1;
      continue;
    }

    const lines = part.split("\n");
    let i = 0;
    while (i < lines.length) {
      const line = lines[i] ?? "";
      // block quote
      if (line.startsWith("> ")) {
        const quoteLines: string[] = [];
        while (i < lines.length && (lines[i] ?? "").startsWith("> ")) {
          quoteLines.push((lines[i] ?? "").slice(2));
          i += 1;
        }
        nodes.push(
          <div
            key={`q-${String(key)}`}
            className="my-1 border-l-4 border-[#4e5058] pl-3 text-[#dbdee1]"
          >
            {quoteLines.map((ql, qi) => (
              <p key={qi} className="min-h-[1.375rem] whitespace-pre-wrap break-words">
                {renderInline(ql, `q${String(key)}-${String(qi)}`)}
              </p>
            ))}
          </div>,
        );
        key += 1;
        continue;
      }

      // heading-ish lines (#, ##, ###) for basic support
      const heading = /^(#{1,3})\s+(.+)$/.exec(line);
      if (heading) {
        const level = heading[1]?.length ?? 1;
        const cls =
          level === 1
            ? "text-[1.25rem] font-bold text-[#f2f3f5]"
            : level === 2
              ? "text-[1.1rem] font-bold text-[#f2f3f5]"
              : "text-[0.95rem] font-bold text-[#f2f3f5]";
        nodes.push(
          <p key={`h-${String(key)}`} className={`my-1 ${cls}`}>
            {renderInline(heading[2] ?? "", `h${String(key)}`)}
          </p>,
        );
        key += 1;
        i += 1;
        continue;
      }

      // normal line
      nodes.push(
        <p key={`p-${String(key)}`} className="min-h-[1.375rem] whitespace-pre-wrap break-words">
          {line.length === 0 ? "\u00A0" : renderInline(line, `p${String(key)}`)}
        </p>,
      );
      key += 1;
      i += 1;
    }
  }
  return nodes;
}

export function MarkdownContent({ content, className = "" }: MarkdownContentProps) {
  if (!content) return null;
  return (
    <div className={["text-[14px] leading-[1.375rem] text-[#dbdee1]", className].join(" ")}>
      {renderBlocks(content)}
    </div>
  );
}
