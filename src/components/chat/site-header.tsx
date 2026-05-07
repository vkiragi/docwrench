import { Wrench } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border/40 bg-background/80 backdrop-blur-xl">
      <div className="max-w-3xl mx-auto px-4 sm:px-5 h-12 flex items-center justify-between gap-3">
        {/* Left: brand */}
        <div className="flex items-center gap-2.5">
          <div className="size-6 rounded-[3px] bg-amber-400/95 flex items-center justify-center">
            <Wrench className="size-3.5 text-black" strokeWidth={2.4} />
          </div>
          <span className="font-mono text-[13px] tracking-[0.22em] uppercase font-semibold">
            Doc<span className="text-amber-300">·</span>Wrench
          </span>
        </div>

        {/* Right: vehicle scope tag */}
        <div className="flex items-center gap-2 px-2.5 py-1 rounded-sm border border-border/60 bg-card/40">
          <div className="size-1.5 rounded-full bg-emerald-400 pulse-soft" />
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            <span className="text-foreground/85">2008–2010 WRX</span>
            <span className="hidden sm:inline">
              {" · "}narrowbody · non-STI
            </span>
          </span>
        </div>
      </div>
    </header>
  );
}
