import { ReactNode } from "react";

/* A small ruled chip for results, ranks and markers (Phase 2).
   Text only, never the sole carrier of meaning: pair a tone with a
   label a reader can read. Tones map to the semantic tokens. */
type Tone = "gold" | "red" | "neutral" | "win" | "info" | "warn";

const TONES: Record<Tone, string> = {
  gold: "border-gold text-goldbright",
  red: "border-crimson text-blood",
  neutral: "border-line text-faded",
  win: "border-win text-win",
  info: "border-steel text-steel",
  warn: "border-ember text-ember",
};

export default function Badge({
  tone = "neutral",
  className = "",
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center border px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
