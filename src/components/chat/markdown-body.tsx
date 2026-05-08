'use client';

import { Children, cloneElement, Fragment, isValidElement } from 'react';
import type { ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CitationChip } from './citation-chip';
import type { ParsedSource } from '@/lib/parse-message';

// Renders the assistant body. Markdown layer is react-markdown + GFM
// (tables, ordered lists, strikethrough, autolinks). On top, a recursive
// post-pass walks the rendered children and replaces `[N]` substrings with
// CitationChip elements so chips work inside paragraphs, list items, table
// cells, bold, etc. — anywhere the model decides to drop a citation.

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
  const cite = (children: ReactNode) =>
    injectCitations(children, sourceByN, onScrollToSource);

  return (
    <div className="docwrench-md text-[15px] leading-relaxed text-foreground/95 space-y-3">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // -- block --
          h1: ({ children }) => (
            <h2 className="font-mono text-[12px] uppercase tracking-[0.18em] text-amber-300/90 mt-6 mb-1">
              {cite(children)}
            </h2>
          ),
          h2: ({ children }) => (
            <h2 className="font-mono text-[12px] uppercase tracking-[0.18em] text-amber-300/90 mt-6 mb-1">
              {cite(children)}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground mt-5 mb-1">
              {cite(children)}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground/80 mt-4 mb-1">
              {cite(children)}
            </h4>
          ),
          p: ({ children }) => <p className="my-2">{cite(children)}</p>,
          ul: ({ children }) => (
            <ul className="space-y-1.5 list-none pl-0 my-2">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="space-y-2 list-none pl-0 my-2 [counter-reset:step]">
              {children}
            </ol>
          ),
          li: ({ children, ...props }) => {
            // remark-gfm tags ordered-list items differently from unordered.
            // We use a CSS counter for ordered lists so numbers align tabular
            // and accent-colored without giving up our flex layout.
            const isOrdered = (props as { node?: { ordered?: boolean } }).node
              ?.ordered;
            return (
              <li
                className={
                  isOrdered
                    ? 'flex gap-3 [counter-increment:step] before:content-[counter(step)"."] before:flex-none before:font-mono before:text-amber-400/80 before:text-[12px] before:leading-[1.6] before:tabular-nums before:min-w-[1.4em]'
                    : 'flex gap-3'
                }
              >
                {!isOrdered && (
                  <span className="text-amber-400/60 select-none mt-[2px] font-mono text-xs flex-none">
                    ▸
                  </span>
                )}
                <span className="flex-1 min-w-0">{cite(children)}</span>
              </li>
            );
          },
          blockquote: ({ children }) => (
            <blockquote className="border-l-2 border-amber-400/40 pl-3 my-3 text-foreground/85 italic">
              {cite(children)}
            </blockquote>
          ),
          hr: () => <hr className="my-5 border-border/40" />,

          // -- tables (GFM) --
          table: ({ children }) => (
            <div className="my-3 overflow-x-auto rounded-sm border border-border/60 bg-card/30">
              <table className="w-full text-[14px] border-collapse">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-card/50">{children}</thead>
          ),
          tbody: ({ children }) => <tbody>{children}</tbody>,
          tr: ({ children }) => (
            <tr className="border-b border-border/40 last:border-b-0">
              {children}
            </tr>
          ),
          th: ({ children }) => (
            <th className="text-left px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-normal">
              {cite(children)}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-2 align-top">{cite(children)}</td>
          ),

          // -- inline --
          strong: ({ children }) => (
            <strong className="font-semibold text-foreground">{children}</strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="text-amber-300/90 underline decoration-amber-400/40 underline-offset-2 hover:decoration-amber-300"
            >
              {children}
            </a>
          ),
          code: ({ children, className }) => {
            // Block code (```fenced```) gets a className like "language-xyz".
            // Inline code does not. react-markdown 10 hands both to this
            // single component.
            const isBlock = !!className;
            if (isBlock) {
              return (
                <code className="block font-mono text-[13px] text-foreground/90">
                  {children}
                </code>
              );
            }
            return (
              <code className="font-mono text-[13px] px-1 py-0.5 rounded-sm bg-card/70 border border-border/50 text-amber-200/90">
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="my-3 p-3 rounded-sm bg-card/50 border border-border/60 overflow-x-auto">
              {children}
            </pre>
          ),
        }}
      >
        {body}
      </ReactMarkdown>
    </div>
  );
}

// Recursively walks children, splitting any string occurrences of `[N]` into
// a sequence of [text, <CitationChip/>, text...] segments. Idempotent:
// strings with no `[N]` pass through unchanged; once a chip is inserted, it
// replaces the matched text so subsequent passes won't re-process it.
function injectCitations(
  node: ReactNode,
  sourceByN: Map<number, ParsedSource>,
  onScrollToSource?: (n: number) => void,
): ReactNode {
  if (typeof node === 'string') {
    return splitWithCitations(node, sourceByN, onScrollToSource);
  }
  if (typeof node === 'number' || typeof node === 'boolean' || node == null) {
    return node;
  }
  if (Array.isArray(node)) {
    return Children.map(node, (child, i) => (
      <Fragment key={i}>
        {injectCitations(child, sourceByN, onScrollToSource)}
      </Fragment>
    ));
  }
  if (isValidElement(node)) {
    // Don't traverse inside <code> blocks — a literal `[42]` in code is a
    // value, not a citation.
    if (node.type === 'code' || node.type === 'pre') return node;
    const props = node.props as { children?: ReactNode };
    const newChildren = injectCitations(
      props.children,
      sourceByN,
      onScrollToSource,
    );
    return cloneElement(node, undefined, newChildren);
  }
  return node;
}

function splitWithCitations(
  text: string,
  sourceByN: Map<number, ParsedSource>,
  onScrollToSource?: (n: number) => void,
): ReactNode {
  // Match ASCII [N] (the parser already normalizes 【N】 → [N] upstream,
  // but we accept both here for defense-in-depth).
  const re = /\[(\d+)\]|【(\d+)】/g;
  let m: RegExpExecArray | null;
  let last = 0;
  const parts: ReactNode[] = [];
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const n = parseInt(m[1] ?? m[2], 10);
    parts.push(
      <CitationChip
        key={`c-${m.index}`}
        n={n}
        source={sourceByN.get(n)}
        onScrollToSource={onScrollToSource}
      />,
    );
    last = m.index + m[0].length;
  }
  if (parts.length === 0) return text;
  if (last < text.length) parts.push(text.slice(last));
  return (
    <>
      {parts.map((p, i) => (
        <Fragment key={i}>{p}</Fragment>
      ))}
    </>
  );
}
