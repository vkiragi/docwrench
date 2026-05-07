import { cn } from "@/lib/utils";
import type { Confidence } from "@/lib/parse-message";

const STYLES: Record<
  Confidence,
  { dot: string; label: string; ring: string; text: string }
> = {
  Official: {
    dot: "bg-[--color-rally]",
    ring: "border-[oklch(0.7_0.14_235/0.4)] bg-[oklch(0.7_0.14_235/0.08)]",
    text: "text-[oklch(0.85_0.08_235)]",
    label: "OFFICIAL",
  },
  "Owner-reported": {
    dot: "bg-[--color-amber]",
    ring: "border-[oklch(0.84_0.17_78/0.4)] bg-[oklch(0.84_0.17_78/0.08)]",
    text: "text-[oklch(0.92_0.08_78)]",
    label: "OWNER-REPORTED",
  },
  "Strong consensus": {
    dot: "bg-[oklch(0.75_0.16_145)]",
    ring: "border-[oklch(0.7_0.13_145/0.4)] bg-[oklch(0.7_0.13_145/0.08)]",
    text: "text-[oklch(0.88_0.1_145)]",
    label: "CONSENSUS",
  },
  Conflicting: {
    dot: "bg-[oklch(0.7_0.19_22)]",
    ring: "border-[oklch(0.7_0.19_22/0.4)] bg-[oklch(0.7_0.19_22/0.08)]",
    text: "text-[oklch(0.88_0.13_22)]",
    label: "CONFLICTING",
  },
  Unknown: {
    dot: "bg-zinc-500",
    ring: "border-zinc-500/30 bg-zinc-500/8",
    text: "text-zinc-400",
    label: "UNKNOWN",
  },
};

export function ConfidencePill({
  value,
  size = "md",
}: {
  value: Confidence;
  size?: "sm" | "md";
}) {
  const s = STYLES[value];
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 border font-mono uppercase tracking-[0.18em] rounded-sm",
        s.ring,
        s.text,
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]"
      )}
    >
      <span className={cn("size-1.5 rounded-full pulse-soft", s.dot)} />
      <span>{s.label}</span>
    </div>
  );
}
