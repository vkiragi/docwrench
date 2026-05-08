'use client';

import { useState } from 'react';
import { Search, ChevronDown, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { WebResult } from '@/lib/tools/search-web';

// Tool-invocation states emitted by AI SDK v6 inside UIMessage parts.
// We render a compact diagnostic-style card that mutates through these:
//   input-streaming / input-available  → spinner + query
//   output-available                   → "N results" + expandable list
//   output-error                       → red error banner

type Invocation = {
  state: string;
  input?: { query?: string };
  output?: { results?: WebResult[]; note?: string };
  errorText?: string;
};

export function SearchWebCard({ invocation }: { invocation: Invocation }) {
  const [open, setOpen] = useState(false);
  const query = invocation.input?.query ?? '';
  const isWorking =
    invocation.state === 'input-streaming' || invocation.state === 'input-available';
  const isDone = invocation.state === 'output-available';
  const isError = invocation.state === 'output-error';

  const results = invocation.output?.results ?? [];
  const note = invocation.output?.note;

  return (
    <div className="my-2 rounded-sm border border-border/60 bg-card/30 overflow-hidden">
      <button
        type="button"
        onClick={() => isDone && results.length > 0 && setOpen((o) => !o)}
        className={cn(
          'w-full flex items-center gap-2.5 px-3 py-2 text-left',
          isDone && results.length > 0
            ? 'hover:bg-card/60 cursor-pointer'
            : 'cursor-default',
        )}
      >
        <Search
          className={cn(
            'size-3.5 shrink-0',
            isError ? 'text-red-400' : 'text-amber-300/80',
            isWorking && 'animate-pulse',
          )}
          strokeWidth={2}
        />
        <div className="flex-1 min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
            {isWorking && 'searching web'}
            {isDone &&
              (results.length > 0
                ? `web search · ${results.length} result${results.length === 1 ? '' : 's'}`
                : 'web search · no results')}
            {isError && 'web search · failed'}
          </div>
          {query && (
            <div className="mt-0.5 text-[13px] text-foreground/80 truncate font-mono">
              &ldquo;{query}&rdquo;
            </div>
          )}
          {isDone && note && (
            <div className="mt-1 text-[11px] text-muted-foreground/80 leading-relaxed">
              {note}
            </div>
          )}
          {isError && invocation.errorText && (
            <div className="mt-1 text-[11px] text-red-300/80 leading-relaxed">
              {invocation.errorText}
            </div>
          )}
        </div>
        {isDone && results.length > 0 && (
          <ChevronDown
            className={cn(
              'size-3.5 shrink-0 text-muted-foreground transition-transform',
              open ? 'rotate-180' : 'rotate-0',
            )}
            strokeWidth={2}
          />
        )}
      </button>

      {open && results.length > 0 && (
        <ul className="border-t border-border/40 divide-y divide-border/30">
          {results.map((r) => (
            <li key={r.url} className="px-3 py-2 text-[13px]">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-[10px] text-muted-foreground tabular-nums w-6 shrink-0 text-right">
                  [{r.number}]
                </span>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 min-w-0 group"
                >
                  <span className="text-foreground/90 group-hover:text-amber-300 transition-colors line-clamp-2">
                    {r.title}
                  </span>
                  <span className="block mt-0.5 font-mono text-[10px] text-muted-foreground truncate">
                    {r.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                    <ExternalLink className="size-3 inline-block ml-1 align-text-top" />
                  </span>
                </a>
              </div>
              {r.snippet && (
                <p className="mt-1 ml-8 text-[12px] text-muted-foreground/85 leading-relaxed line-clamp-3">
                  {r.snippet}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
