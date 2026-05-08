"use client";

import { useEffect, useMemo, useId, useRef, useState } from "react";
import { Wrench } from "lucide-react";
import { ConfidencePill } from "./confidence-pill";
import { MarkdownBody } from "./markdown-body";
import { SourcesSection } from "./sources-section";
import { SearchWebCard } from "./tool-call-card";
import { parseAssistantMessage } from "@/lib/parse-message";

type ToolPart = {
  type: string;
  state?: string;
  input?: { query?: string };
  output?: unknown;
  errorText?: string;
};

function useElapsed(running: boolean | undefined) {
  const startedAt = useRef<number | null>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!running) return;
    if (startedAt.current === null) startedAt.current = Date.now();
    const tick = () => setElapsed((Date.now() - startedAt.current!) / 1000);
    tick();
    const id = window.setInterval(tick, 100);
    return () => window.clearInterval(id);
  }, [running]);

  return elapsed;
}

function formatElapsed(s: number): string {
  if (s < 60) return s.toFixed(1) + "s";
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}m ${r.toString().padStart(2, "0")}s`;
}

export function AssistantMessage({
  text,
  toolParts,
  streaming,
}: {
  text: string;
  toolParts?: ToolPart[];
  streaming?: boolean;
}) {
  const parsed = useMemo(() => parseAssistantMessage(text), [text]);
  const baseId = useId();
  const elapsed = useElapsed(streaming);

  const scrollTargets = useMemo(() => {
    const m = new Map<number, string>();
    parsed.sources.forEach((s) => m.set(s.n, `${baseId}-source-${s.n}`));
    return m;
  }, [parsed.sources, baseId]);

  function scrollTo(n: number) {
    const id = scrollTargets.get(n);
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.animate(
      [
        { backgroundColor: "oklch(0.84 0.17 78 / 0.18)" },
        { backgroundColor: "transparent" },
      ],
      { duration: 1100, easing: "ease-out" }
    );
  }

  return (
    <div className="flex gap-3 sm:gap-4 group">
      <div className="shrink-0 mt-0.5">
        <div className="size-7 rounded-sm border border-border/60 bg-card/60 flex items-center justify-center">
          <Wrench className="size-3.5 text-amber-400/80" strokeWidth={2} />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          {parsed.confidence && <ConfidencePill value={parsed.confidence} />}
          {streaming ? (
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground inline-flex items-center gap-1.5">
              <span className="size-1 bg-amber-400 rounded-full pulse-soft" />
              transmitting
              <span className="text-amber-300/85 tabular-nums ml-1">
                {formatElapsed(elapsed)}
              </span>
            </span>
          ) : elapsed > 0 ? (
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground/70 inline-flex items-center gap-1.5 tabular-nums">
              <span className="size-1 bg-emerald-400/70 rounded-full" />
              {formatElapsed(elapsed)}
            </span>
          ) : null}
        </div>

        {toolParts?.map((tp, i) => (
          <SearchWebCard
            key={i}
            invocation={tp as Parameters<typeof SearchWebCard>[0]["invocation"]}
          />
        ))}

        {parsed.body ? (
          <MarkdownBody
            body={parsed.body}
            sources={parsed.sources}
            onScrollToSource={scrollTo}
          />
        ) : streaming && (!toolParts || toolParts.length === 0) ? (
          <ScanLoader />
        ) : !streaming && !parsed.body ? (
          <p className="text-muted-foreground italic text-sm">No response.</p>
        ) : null}

        <SourcesSection
          sources={parsed.sources}
          scrollTargetIds={scrollTargets}
        />
      </div>
    </div>
  );
}

function ScanLoader() {
  return (
    <div className="space-y-2">
      <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
        cross-referencing sources
      </div>
      <div className="relative h-[2px] w-32 bg-border/40 overflow-hidden rounded-full">
        <div className="scan-line absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
      </div>
    </div>
  );
}
