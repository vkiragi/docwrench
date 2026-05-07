export function UserMessage({ text }: { text: string }) {
  return (
    <div className="flex gap-3 sm:gap-4 justify-end">
      <div className="max-w-[85%] sm:max-w-[75%] rounded-sm border border-amber-400/25 bg-[oklch(0.84_0.17_78/0.06)] px-3.5 py-2.5">
        <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-amber-300/70 mb-1">
          query
        </div>
        <div className="text-[15px] leading-relaxed text-foreground whitespace-pre-wrap break-words">
          {text}
        </div>
      </div>
    </div>
  );
}
