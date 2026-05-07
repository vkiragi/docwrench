import { CitationChip } from "./citation-chip";
import { tokenizeBody, type ParsedSource } from "@/lib/parse-message";

// Lightweight markdown renderer scoped to what DocWrench's prompt actually
// produces: paragraphs, **bold**, `inline code`, and [N] citation markers.
// We deliberately avoid pulling in react-markdown — the format is constrained.

export function MarkdownBody({
  body,
  sources,
  onScrollToSource,
}: {
  body: string;
  sources: ParsedSource[];
  onScrollToSource?: (n: number) => void;
}) {
  const sourceByN = new Map(sources.map((s) => [s.n, s]));
  const blocks = body.split(/\n{2,}/).filter((b) => b.trim().length);

  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-foreground/95">
      {blocks.map((block, i) => (
        <Block
          key={i}
          text={block}
          sourceByN={sourceByN}
          onScrollToSource={onScrollToSource}
        />
      ))}
    </div>
  );
}

function Block({
  text,
  sourceByN,
  onScrollToSource,
}: {
  text: string;
  sourceByN: Map<number, ParsedSource>;
  onScrollToSource?: (n: number) => void;
}) {
  // Headers
  if (text.startsWith("### ")) {
    return (
      <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground mt-5 mb-1">
        {text.slice(4)}
      </h3>
    );
  }
  if (text.startsWith("## ")) {
    return (
      <h2 className="font-mono text-[12px] uppercase tracking-[0.18em] text-amber-300/90 mt-6 mb-1">
        {text.slice(3)}
      </h2>
    );
  }

  // Lists (very light)
  if (text.split("\n").every((l) => /^\s*[-*]\s/.test(l))) {
    return (
      <ul className="space-y-1.5 list-none pl-0">
        {text.split("\n").map((line, i) => (
          <li key={i} className="flex gap-3">
            <span className="text-amber-400/60 select-none mt-[2px] font-mono text-xs">
              ▸
            </span>
            <span className="flex-1">
              <Inline
                text={line.replace(/^\s*[-*]\s/, "")}
                sourceByN={sourceByN}
                onScrollToSource={onScrollToSource}
              />
            </span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <p>
      <Inline
        text={text}
        sourceByN={sourceByN}
        onScrollToSource={onScrollToSource}
      />
    </p>
  );
}

function Inline({
  text,
  sourceByN,
  onScrollToSource,
}: {
  text: string;
  sourceByN: Map<number, ParsedSource>;
  onScrollToSource?: (n: number) => void;
}) {
  const tokens = tokenizeBody(text);
  return (
    <>
      {tokens.map((t, i) => {
        if (t.kind === "citation") {
          return (
            <CitationChip
              key={i}
              n={t.n}
              source={sourceByN.get(t.n)}
              onScrollToSource={onScrollToSource}
            />
          );
        }
        return <FormattedText key={i} text={t.text} />;
      })}
    </>
  );
}

// Handles **bold**, `code`, and \n soft-breaks within a single text token.
function FormattedText({ text }: { text: string }) {
  // Split by **bold** and `code` markers while preserving them.
  const parts: Array<{ kind: "plain" | "bold" | "code" | "br"; value: string }> = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\n)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push({ kind: "plain", value: text.slice(last, m.index) });
    const tok = m[0];
    if (tok === "\n") parts.push({ kind: "br", value: "" });
    else if (tok.startsWith("**")) parts.push({ kind: "bold", value: tok.slice(2, -2) });
    else if (tok.startsWith("`")) parts.push({ kind: "code", value: tok.slice(1, -1) });
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push({ kind: "plain", value: text.slice(last) });

  return (
    <>
      {parts.map((p, i) => {
        if (p.kind === "br") return <br key={i} />;
        if (p.kind === "bold")
          return (
            <strong key={i} className="font-semibold text-foreground">
              {p.value}
            </strong>
          );
        if (p.kind === "code")
          return (
            <code
              key={i}
              className="font-mono text-[13px] px-1 py-0.5 rounded-sm bg-card/70 border border-border/50 text-amber-200/90"
            >
              {p.value}
            </code>
          );
        return <span key={i}>{p.value}</span>;
      })}
    </>
  );
}
