import { RECENT, RECENT_UPDATED, formatDate } from "../lib/schedule";
import ViewHeader from "./ui/ViewHeader";

const METHOD_LABEL: Record<string, string> = {
  KO: "Knockout",
  TKO: "Stoppage",
  RTD: "Corner retirement",
  DQ: "Disqualification",
  UD: "Unanimous decision",
  SD: "Split decision",
  MD: "Majority decision",
  PTS: "Points decision",
};

export default function Results() {
  return (
    <div>
      <ViewHeader
        eyebrow="The record"
        title="Recent results"
        intro="What just happened: the significant results of the last ninety days or so, newest first. Scorecards appear only where a published report carried all three judges' scores; the rest stand on the result alone rather than a reconstructed card."
      >
        <p className="mt-2 font-mono text-[11px] uppercase tracking-widest text-faded">
          Results updated {formatDate(RECENT_UPDATED)} · Compiled from published reports, refreshed
          daily
        </p>
      </ViewHeader>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {RECENT.map((f) => (
          <article
            key={`${f.date}-${f.fighterA}-${f.fighterB}`}
            className="flex flex-col border border-line bg-card p-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-mono text-xs tracking-widest text-gold">
                {formatDate(f.date)}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-faded">
                {f.city}
              </span>
            </div>
            <h3 className="poster-title mt-2 text-2xl leading-tight text-bone">
              {f.fighterA} <span className="text-crimson">vs</span> {f.fighterB}
            </h3>
            <p className="mt-2 text-[15px] text-bone">
              <span className="font-semibold text-gold">{f.winner}</span> won by{" "}
              {METHOD_LABEL[f.method] ?? f.method}
              {f.round !== null && <>, round {f.round}</>}
            </p>
            {f.stakes && (
              <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-gold">
                {f.stakes}
              </p>
            )}
            <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-faded">
              {f.venue}, {f.city}
            </p>
            {f.scorecards && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-[10px] uppercase tracking-widest text-faded">
                  Cards
                </span>
                {f.scorecards.map((s, i) => (
                  <span
                    key={i}
                    className="border border-line bg-coal px-2 py-0.5 font-mono text-xs text-bone"
                  >
                    {s}
                  </span>
                ))}
              </div>
            )}
            <p className="mt-3 text-sm text-bone/75">{f.summary}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
