import type { RatingSet } from "../../lib/derived";

/* The one rating system (Phase 2). Every derived rating renders the
   same way everywhere: a gold fill on the neutral track, the value
   always printed at the right in tabular numerals. The five rainbow
   bars on cards and profiles are gone; color is not the encoding,
   the number is. The caption under a group is the legend, and it
   always travels with the bars. */
export function RatingBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-20 shrink-0 font-mono text-[11px] uppercase tracking-wider text-faded">
        {label}
      </div>
      <div
        className="stat-bar flex-1"
        role="img"
        aria-label={`${label} rating ${value} of 99`}
      >
        <div style={{ width: `${value}%`, background: "var(--color-gold)" }} />
      </div>
      <div className="tnum w-8 text-right font-mono text-sm font-bold text-bone">
        {value}
      </div>
    </div>
  );
}

export function RatingBars({
  ratings,
  caption,
}: {
  ratings: RatingSet;
  caption: string;
}) {
  return (
    <div>
      <div className="space-y-2">
        <RatingBar label="Power" value={ratings.power} />
        <RatingBar label="Chin" value={ratings.chin} />
        <RatingBar label="Ring IQ" value={ratings.ringIQ} />
        <RatingBar label="Heart" value={ratings.heart} />
        <RatingBar label="Prestige" value={ratings.prestige} />
      </div>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-faded">
        {caption}
      </p>
    </div>
  );
}
