"use client";

import { Wrench, Droplet, AlertTriangle, Settings2, Fuel, Disc } from "lucide-react";

const SUGGESTIONS: Array<{ icon: React.ComponentType<{ className?: string }>; text: string; query: string }> = [
  { icon: Droplet, text: "Engine oil capacity & spec", query: "What's the engine oil capacity and recommended viscosity for a 2009 WRX?" },
  { icon: Settings2, text: "Lug nut torque", query: "What's the lug nut torque spec?" },
  { icon: AlertTriangle, text: "Common failure modes", query: "What are common failure modes reported by owners?" },
  { icon: Fuel, text: "Fuel grade required", query: "What octane fuel does it require?" },
  { icon: Disc, text: "Spark plug part & gap", query: "What spark plug does it use and what's the gap and torque?" },
  { icon: Wrench, text: "Manual trans fluid", query: "What fluid does the 5MT transmission take and how much?" },
];

export function EmptyState({
  onPick,
}: {
  onPick: (q: string) => void;
}) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4 py-10 sm:py-16">
      <div className="w-full max-w-xl text-center">
        {/* Brand glyph */}
        <div className="inline-flex items-center justify-center mb-6">
          <div className="size-14 rounded-sm border border-amber-400/30 bg-[oklch(0.84_0.17_78/0.06)] flex items-center justify-center relative">
            <Wrench className="size-6 text-amber-400" strokeWidth={1.6} />
            <div className="absolute -inset-px rounded-sm border border-amber-400/15 pointer-events-none" />
          </div>
        </div>

        <h1 className="font-mono text-[11px] uppercase tracking-[0.32em] text-muted-foreground mb-3">
          Diagnostic terminal · v0.1
        </h1>
        <p className="text-2xl sm:text-[28px] font-medium leading-tight mb-2">
          Ask a grounded question about your <span className="text-amber-300">2008–2010 WRX</span>.
        </p>
        <p className="text-sm sm:text-[15px] text-muted-foreground leading-relaxed max-w-md mx-auto">
          Every claim is cited. Sources include NHTSA recalls, owner complaints,
          and Subaru documentation. If we can&rsquo;t back it up, the answer is{" "}
          <span className="font-mono text-foreground/90">Unknown</span>.
        </p>

        <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {SUGGESTIONS.map((s, i) => (
            <button
              key={s.text}
              type="button"
              onClick={() => onPick(s.query)}
              style={{ animationDelay: `${i * 50 + 100}ms` }}
              className="rise-in group flex items-center gap-3 text-left px-3.5 py-3 rounded-sm border border-border/60 bg-card/40 hover:bg-card/80 hover:border-amber-400/30 transition-all duration-150"
            >
              <div className="shrink-0 size-7 rounded-sm bg-background/60 border border-border/40 flex items-center justify-center group-hover:border-amber-400/30 transition-colors">
                <s.icon className="size-3.5 text-muted-foreground group-hover:text-amber-300 transition-colors" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-foreground truncate">{s.text}</div>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60 group-hover:text-amber-300/80 transition-colors">
                run
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
