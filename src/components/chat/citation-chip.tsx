"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ParsedSource } from "@/lib/parse-message";
import { cn } from "@/lib/utils";

const TYPE_HUE: Record<string, string> = {
  official: "text-[oklch(0.82_0.08_235)] hover:bg-[oklch(0.7_0.14_235/0.18)]",
  "owner-reported": "text-[oklch(0.9_0.1_78)] hover:bg-[oklch(0.84_0.17_78/0.18)]",
  community: "text-[oklch(0.9_0.1_78)] hover:bg-[oklch(0.84_0.17_78/0.18)]",
  conflicting: "text-[oklch(0.88_0.13_22)] hover:bg-[oklch(0.7_0.19_22/0.18)]",
  web: "text-[oklch(0.85_0.12_165)] hover:bg-[oklch(0.7_0.16_165/0.18)]",
  unknown: "text-zinc-400 hover:bg-zinc-500/14",
};

const CHIP_CLASS =
  "inline-flex items-center align-middle font-mono text-[11px] mx-[1px] px-[5px] py-[1px] rounded-[3px] border border-border/50 bg-card/40 transition-colors";

export function CitationChip({
  n,
  source,
  onScrollToSource,
}: {
  n: number;
  source?: ParsedSource;
  onScrollToSource?: (n: number) => void;
}) {
  const hue = TYPE_HUE[source?.type ?? "unknown"] ?? TYPE_HUE.unknown;
  const ariaLabel = source ? `Source ${n}: ${source.title}` : `Source ${n}`;

  // No source metadata yet (still streaming) — render plain button, no tooltip.
  if (!source) {
    return (
      <button
        type="button"
        onClick={() => onScrollToSource?.(n)}
        className={cn(CHIP_CLASS, hue)}
        aria-label={ariaLabel}
      >
        {n}
      </button>
    );
  }

  // Base UI's TooltipTrigger renders its own <button> by default — pass
  // styling/handlers directly to it instead of nesting another <button>.
  return (
    <Tooltip>
      <TooltipTrigger
        onClick={() => onScrollToSource?.(n)}
        className={cn(CHIP_CLASS, hue)}
        aria-label={ariaLabel}
      >
        {n}
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-[280px] font-sans">
        <div className="space-y-1">
          <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {source.type}
          </div>
          <div className="text-sm leading-snug">{source.title}</div>
          {source.url && (
            <div className="text-[11px] font-mono text-muted-foreground truncate">
              {source.url.replace(/^https?:\/\//, "")}
            </div>
          )}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
