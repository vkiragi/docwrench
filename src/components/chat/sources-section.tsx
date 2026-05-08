"use client";

import { useState } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ParsedSource } from "@/lib/parse-message";

const TYPE_HUE: Record<string, { dot: string; label: string }> = {
  official: { dot: "bg-[oklch(0.7_0.14_235)]", label: "OFFICIAL" },
  "owner-reported": { dot: "bg-[oklch(0.84_0.17_78)]", label: "OWNER" },
  community: { dot: "bg-[oklch(0.84_0.17_78)]", label: "COMMUNITY" },
  conflicting: { dot: "bg-[oklch(0.7_0.19_22)]", label: "CONFLICT" },
  web: { dot: "bg-[oklch(0.7_0.16_165)]", label: "WEB" },
  unknown: { dot: "bg-zinc-500", label: "UNKNOWN" },
};

export function SourcesSection({
  sources,
  scrollTargetIds,
}: {
  sources: ParsedSource[];
  scrollTargetIds?: Map<number, string>;
}) {
  const [open, setOpen] = useState(true);
  if (!sources.length) return null;

  return (
    <div className="mt-5 border-t border-border/50 pt-4">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="group flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground transition-colors"
      >
        <ChevronDown
          className={cn(
            "size-3 transition-transform",
            open ? "rotate-0" : "-rotate-90"
          )}
        />
        Sources · {sources.length}
      </button>
      {open && (
        <ul className="mt-3 space-y-1.5">
          {sources.map((s) => {
            const hue = TYPE_HUE[s.type] ?? TYPE_HUE.unknown;
            const id = scrollTargetIds?.get(s.n);
            return (
              <li
                key={s.n}
                id={id}
                className="flex items-start gap-3 text-sm leading-snug rise-in"
              >
                <span className="mt-2 inline-flex items-center gap-2 shrink-0">
                  <span className={cn("size-1.5 rounded-full", hue.dot)} />
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums w-5 text-right">
                    {s.n}
                  </span>
                </span>
                <span className="flex-1 min-w-0 pt-1">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/80 mr-2">
                    {hue.label}
                  </span>
                  <span className="text-foreground/90">{s.title}</span>
                  {s.url && (
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground hover:text-amber-300 transition-colors"
                    >
                      <ExternalLink className="size-3" />
                      open
                    </a>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
