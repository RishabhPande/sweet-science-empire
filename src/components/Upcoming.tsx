import {
  UPCOMING,
  UPCOMING_UPDATED,
  countdownLabel,
  daysUntil,
  formatDate,
} from "../lib/schedule";
import ViewHeader from "./ui/ViewHeader";

export default function Upcoming() {
  const fights = UPCOMING.filter((f) => daysUntil(f.date) >= 0).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
  return (
    <div>
      <ViewHeader
        eyebrow="The record"
        title="Upcoming fights"
        intro="The fights that matter next: title fights and major headliners, in date order, with the venue and how to watch in the US. Compiled from public broadcaster and publication listings and refreshed daily, so dates and cards can still move."
      >
        <p className="mt-2 font-mono text-[11px] uppercase tracking-widest text-faded">
          Schedule updated {formatDate(UPCOMING_UPDATED)} · Subject to change · Fights drop off
          this page once their date passes
        </p>
      </ViewHeader>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {fights.map((f) => (
          <article
            key={`${f.date}-${f.fighterA}-${f.fighterB}`}
            className="flex flex-col border border-line bg-card p-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-mono text-xs tracking-widest text-gold">
                {formatDate(f.date)}
              </span>
              <span
                className={`font-mono text-[10px] uppercase tracking-widest ${
                  daysUntil(f.date) <= 7 ? "font-bold text-crimson" : "text-faded"
                }`}
              >
                {countdownLabel(f.date)}
              </span>
            </div>
            <h2 className="poster-title mt-2 text-2xl leading-tight text-bone">
              {f.fighterA} <span className="text-crimson">vs</span> {f.fighterB}
            </h2>
            {f.stakes && (
              <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-gold">
                {f.stakes}
              </p>
            )}
            <dl className="mt-3 space-y-1 text-sm text-bone/85">
              <div className="flex gap-2">
                <dt className="w-16 shrink-0 font-mono text-[11px] uppercase tracking-wider text-faded">
                  Venue
                </dt>
                <dd>
                  {f.venue}, {f.city}
                </dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-16 shrink-0 font-mono text-[11px] uppercase tracking-wider text-faded">
                  Watch
                </dt>
                <dd>{f.watch}</dd>
              </div>
            </dl>
            {f.note && <p className="mt-3 text-sm text-bone/70">{f.note}</p>}
          </article>
        ))}
      </div>
      {fights.length === 0 && (
        <p className="mt-6 text-bone/70">
          No fights are on the board right now. The schedule refreshes daily.
        </p>
      )}
    </div>
  );
}
