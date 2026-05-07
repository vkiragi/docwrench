"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Square } from "lucide-react";
import { cn } from "@/lib/utils";

export function InputBar({
  onSubmit,
  status,
  onStop,
}: {
  onSubmit: (text: string) => void;
  status: "submitted" | "streaming" | "ready" | "error" | string;
  onStop?: () => void;
}) {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  const busy = status === "submitted" || status === "streaming";

  // Auto-grow
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 180) + "px";
  }, [value]);

  function submit() {
    const t = value.trim();
    if (!t || busy) return;
    onSubmit(t);
    setValue("");
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="sticky bottom-0 left-0 right-0 px-3 sm:px-5 pb-3 pt-2 sm:pb-5 sm:pt-3 bg-gradient-to-t from-background via-background/95 to-background/0 backdrop-blur-sm"
    >
      <div
        className={cn(
          "relative flex items-end gap-2 max-w-3xl mx-auto rounded-md border bg-card/60 backdrop-blur-md transition-colors",
          busy ? "border-amber-400/40" : "border-border/60 focus-within:border-amber-400/50"
        )}
      >
        {/* Left rail accent */}
        <div className="shrink-0 self-stretch flex items-center pl-3 pr-1">
          <div
            className={cn(
              "size-1.5 rounded-full",
              busy ? "bg-amber-400 pulse-soft" : "bg-muted-foreground/40"
            )}
          />
        </div>

        <textarea
          ref={ref}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          rows={1}
          placeholder="Ask about your 2008–2010 WRX…  e.g. lug nut torque?"
          className="flex-1 resize-none bg-transparent py-3 pr-2 text-[15px] leading-snug placeholder:text-muted-foreground/55 focus:outline-none font-sans"
          disabled={busy && !onStop}
        />

        <div className="shrink-0 p-1.5 self-end">
          {busy && onStop ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center justify-center size-9 rounded-sm bg-card border border-border hover:border-amber-400/40 transition-colors"
              aria-label="Stop generation"
            >
              <Square className="size-3.5 fill-amber-400 text-amber-400" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!value.trim()}
              className={cn(
                "inline-flex items-center justify-center size-9 rounded-sm border transition-all",
                value.trim()
                  ? "bg-amber-400 border-amber-400 text-black hover:bg-amber-300 active:scale-[0.97]"
                  : "bg-card border-border text-muted-foreground/40 cursor-not-allowed"
              )}
              aria-label="Send"
            >
              <Send className="size-3.5" strokeWidth={2.4} />
            </button>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto mt-2 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground/60">
        <span>Enter to send · Shift+Enter for newline</span>
        <span className="hidden sm:inline">Strict-grounded · cites or says Unknown</span>
      </div>
    </form>
  );
}
