import { useEffect, useMemo, useState } from "react";
import {
  DERIVED,
  FIGHTERS,
  FIGHTS,
  Fighter,
  RatingMode,
  Venue,
  byName,
  cohortOf,
  ratingsFor,
  topByPrestige,
  venueByName,
  venuesForFighter,
} from "../lib/derived";
import {
  Bout,
  CAREER_FACT_COUNT,
  boutsFor,
  cardPhotoFor,
  funFactsFor,
  imagesForFighter,
} from "../lib/details";
import { quotesFor } from "../lib/quotes";
import { RIVALRIES, seriesLine } from "../lib/rivalries";
import FactBadge from "./FactBadge";
import { PhotoCredit } from "./Photo";
import Button from "./ui/Button";
import SegmentedControl from "./ui/SegmentedControl";
import { RatingBars } from "./ui/RatingBar";

// The full fighter profile page (v10). Every fighter in the roster
// gets one: header with photo and record, a rotating featured quote,
// ratings, the career timeline, iconic fights and the rooms they
// happened in (with two-way links to the venue pages), every verified
// quote, fun facts, photographs, rivalries, related fighters, and
// prev/next navigation by Prestige so a fan can keep walking.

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

function boutMethod(b: Bout): string {
  if (!b.method) return "";
  const label = METHOD_LABEL[b.method] ?? b.method;
  if (b.method === "KO" || b.method === "TKO" || b.method === "RTD") {
    return b.rounds ? `${label}, round ${b.rounds}` : label;
  }
  return b.rounds ? `${label}, ${b.rounds} rounds` : label;
}

const RESULT_STYLE: Record<Bout["result"], string> = {
  W: "border-gold text-goldbright",
  L: "border-crimson text-blood",
  D: "border-line text-faded",
};

interface IconicFightRow {
  year: number;
  title: string;
  opponent: string;
  venue: Venue | undefined;
  venueLabel: string;
  detail: string;
}

function SectionTitle({ children, sub }: { children: string; sub?: string }) {
  return (
    <div className="mt-10">
      <h2 className="poster-title text-2xl text-gold">{children}</h2>
      {sub && (
        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-faded">{sub}</p>
      )}
    </div>
  );
}

export default function FighterProfile({
  fighter,
  onSelect,
  onOpenVenue,
  onSimulate,
  onBack,
  onHome,
}: {
  fighter: Fighter;
  onSelect: (f: Fighter) => void;
  onOpenVenue: (v: Venue) => void;
  onSimulate: (f: Fighter) => void;
  /* Wayfinding (Phase 3): back to the fighters index, and the
     breadcrumb's first crumb back to the map. */
  onBack?: () => void;
  onHome?: () => void;
}) {
  const [mode, setMode] = useState<RatingMode>("raw");
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [shareNote, setShareNote] = useState("");

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setQuoteIdx(0);
    setMode("raw");
  }, [fighter.name]);

  const d = DERIVED.get(fighter.name)!;
  const r = ratingsFor(fighter.name, mode);
  const cohort = cohortOf(fighter);
  const timeline = boutsFor(fighter.name);
  const funFacts = funFactsFor(fighter.name);
  const quotes = quotesFor(fighter.name);
  const photo = cardPhotoFor(fighter.name);
  const pictures = imagesForFighter(fighter.name);
  const venues = venuesForFighter(fighter.name);
  const record = `${fighter.wins}-${fighter.losses}-${fighter.draws}`;

  const iconicFights = useMemo<IconicFightRow[]>(() => {
    const byKey = new Map<string, IconicFightRow>();
    for (const f of FIGHTS) {
      if (f.fighterA !== fighter.name && f.fighterB !== fighter.name) continue;
      const opponent = f.fighterA === fighter.name ? f.fighterB : f.fighterA;
      byKey.set(`${f.year}|${opponent}`, {
        year: f.year,
        title: f.name,
        opponent,
        venue: venueByName(f.venue),
        venueLabel: `${f.venue}, ${f.city}`,
        detail: f.result,
      });
    }
    for (const v of venues) {
      for (const vf of v.fights) {
        if (vf.fighterA !== fighter.name && vf.fighterB !== fighter.name) continue;
        const opponent = vf.fighterA === fighter.name ? vf.fighterB : vf.fighterA;
        const key = `${vf.year}|${opponent}`;
        const existing = byKey.get(key);
        if (existing) {
          if (!existing.venue) {
            existing.venue = v;
            existing.venueLabel = `${v.name}, ${v.city}`;
          }
        } else {
          byKey.set(key, {
            year: vf.year,
            title: `${vf.fighterA} vs ${vf.fighterB}`,
            opponent,
            venue: v,
            venueLabel: `${v.name}, ${v.city}`,
            detail: vf.note,
          });
        }
      }
    }
    return [...byKey.values()].sort((a, b) => a.year - b.year);
  }, [fighter.name, venues]);

  const rivalries = useMemo(
    () => RIVALRIES.filter((x) => x.a === fighter.name || x.b === fighter.name),
    [fighter.name]
  );

  const related = useMemo(
    () =>
      topByPrestige(FIGHTERS.length)
        .filter((f) => f.division === fighter.division && f.name !== fighter.name)
        .slice(0, 6),
    [fighter.division, fighter.name]
  );

  const { prev, next } = useMemo(() => {
    const order = topByPrestige(FIGHTERS.length);
    const i = order.findIndex((f) => f.name === fighter.name);
    return {
      prev: i > 0 ? order[i - 1] : undefined,
      next: i >= 0 && i < order.length - 1 ? order[i + 1] : undefined,
    };
  }, [fighter.name]);

  const featuredQuote = quotes ? quotes[quoteIdx % quotes.length] : undefined;

  const nameButton = (name: string) => {
    const f = byName(name);
    if (!f || f.name === fighter.name) return <span>{name}</span>;
    return (
      <button onClick={() => onSelect(f)} className="transition-colors hover:text-goldbright">
        {name}
      </button>
    );
  };

  return (
    <div>
      {/* Wayfinding: the venue pages had a Back button and the
          profile had none. Now both, plus a breadcrumb that says
          where in the atlas this page sits. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {onBack && (
          <button
            onClick={onBack}
            className="inline-flex min-h-11 items-center border border-line px-4 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-faded transition-colors duration-fast hover:border-gold hover:text-gold"
          >
            Back to the fighters
          </button>
        )}
        <nav aria-label="Breadcrumb" className="font-mono text-[11px] uppercase tracking-widest text-faded">
          {onHome && (
            <button onClick={onHome} className="inline-block py-[14px] -my-[14px] transition-colors duration-fast hover:text-gold">
              Atlas
            </button>
          )}
          {onHome && <span aria-hidden> / </span>}
          {onBack && (
            <button onClick={onBack} className="inline-block py-[14px] -my-[14px] transition-colors duration-fast hover:text-gold">
              Fighters
            </button>
          )}
          {onBack && <span aria-hidden> / </span>}
          <span aria-current="page" className="text-gold">
            {fighter.name}
          </span>
        </nav>
      </div>

      {/* Header. Portrait-led since Phase 3: the photograph gets a
          portrait column of its own instead of a wide banner crop.
          The banner showed the top of a portrait's head and no face
          at desktop widths (the audit's Ali capture); a 300px column
          at the photo's own kind of aspect keeps the face in frame
          at every width. On phones the photo stacks as a banner,
          where the top crop was always the good one. */}
      <div className="poster-frame mt-4 bg-card">
        <div className={photo ? "grid md:grid-cols-[300px_minmax(0,1fr)]" : ""}>
          {photo && (
            <figure className="flex flex-col border-b border-line md:border-b-0 md:border-r">
              <img
                src={photo.image}
                alt={`${photo.title}. ${photo.caption}`}
                width={photo.width}
                height={photo.height}
                className="photo-duotone h-60 w-full object-cover object-top md:min-h-0 md:flex-1"
              />
              <PhotoCredit image={photo} />
            </figure>
          )}
          <div className="p-6 md:p-8">
          <div className="font-mono text-[11px] uppercase tracking-widest text-gold">
            {fighter.division} · {fighter.country} · {fighter.stance} · {cohort.label} (
            {cohort.from} to {cohort.to})
          </div>
          <h1 className="poster-title mt-1 text-4xl text-bone md:text-6xl">
            {fighter.name}
            <FactBadge name={fighter.name} />
          </h1>
          {fighter.nickname && (
            <div className="mt-1 text-base italic text-faded">"{fighter.nickname}"</div>
          )}

          <div className="mt-5 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
            {[
              { k: "Record", v: record },
              { k: "KOs", v: String(fighter.kos) },
              { k: "KO rate", v: `${Math.round(d.koRate * 100)}%` },
              { k: "Defenses", v: String(fighter.titleDefenses) },
            ].map((s) => (
              <div key={s.k} className="border border-line bg-coal px-1 py-3">
                <div className="tnum font-mono text-xl font-bold text-bone">{s.v}</div>
                <div className="font-mono text-[10px] uppercase tracking-wider text-faded">
                  {s.k}
                </div>
              </div>
            ))}
          </div>

          {featuredQuote && (
            <blockquote className="mt-6 border-l-2 border-gold bg-coal/60 px-5 py-4">
              <div key={quoteIdx} className="fact-swap">
                <p className="text-lg italic leading-relaxed text-bone md:text-xl">
                  "{featuredQuote.text}"
                </p>
                <footer className="mt-2 font-mono text-[11px] uppercase tracking-wider text-faded">
                  {fighter.name} · {featuredQuote.context}
                </footer>
              </div>
              {quotes && quotes.length > 1 && (
                <button
                  onClick={() => setQuoteIdx((i) => i + 1)}
                  className="mt-3 inline-flex min-h-11 items-center border border-gold/60 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold transition-colors duration-fast hover:bg-gold hover:text-night"
                >
                  Another line
                </button>
              )}
            </blockquote>
          )}

          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <div>
              <div className="flex items-center justify-between gap-2">
                <SegmentedControl
                  size="sm"
                  ariaLabel="Rating mode"
                  options={[
                    { value: "raw", label: "Raw" },
                    { value: "era", label: "Era-adjusted" },
                  ]}
                  value={mode}
                  onChange={(m) => setMode(m)}
                />
                <span className="tnum font-mono text-[10px] uppercase tracking-wider text-faded">
                  Overall {r.overall}
                </span>
              </div>
              <div className="mt-3">
                <RatingBars
                  ratings={r}
                  caption={
                    mode === "raw"
                      ? "Derived ratings, 1 to 99. Formulas on the Methodology page."
                      : `Era-adjusted: scored against the ${cohort.label} cohort (${cohort.from} to ${cohort.to}). 50 is that era's average.`
                  }
                />
              </div>
            </div>
            <dl className="space-y-1.5 text-[15px]">
              <div className="flex gap-2">
                <dt className="w-24 shrink-0 text-faded">Born</dt>
                <dd>
                  {fighter.birthCity}, {fighter.country} · {fighter.born}
                </dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-24 shrink-0 text-faded">Career</dt>
                <dd>
                  {fighter.careerStart} to {fighter.careerEnd} · {d.bouts} bouts · {d.longevity}{" "}
                  years
                </dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-24 shrink-0 text-faded">First title</dt>
                <dd>{fighter.firstTitleYear ?? "Never held a world title"}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-24 shrink-0 text-faded">Stopped</dt>
                <dd>
                  {fighter.koLosses === 0
                    ? "Never stopped in his career"
                    : `Stopped ${fighter.koLosses} time${fighter.koLosses > 1 ? "s" : ""}`}
                </dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-24 shrink-0 text-faded">Best wins</dt>
                <dd>{fighter.notableWins.join(", ")}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button variant="danger" onClick={() => onSimulate(fighter)}>
              Send to the Simulator
            </Button>
            <Button
              variant="secondary"
              onClick={async () => {
                /* Share this fighter (v18): one line with the record
                   and the rating, plus the profile's own deep link.
                   The system share sheet where the browser offers
                   one, the clipboard everywhere else. */
                const slug = fighter.name
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-+|-+$/g, "");
                const url = `${window.location.origin}${window.location.pathname}#/fighter/${slug}`;
                const text = `${fighter.name} on Sweet Science Empire: ${fighter.wins}-${fighter.losses}-${fighter.draws} with ${fighter.kos} knockouts, ${fighter.division}, ${fighter.country}, career ${fighter.careerStart} to ${fighter.careerEnd}. Overall rating ${d.overall}.`;
                if (navigator.share) {
                  try {
                    await navigator.share({ title: fighter.name, text, url });
                    setShareNote("");
                  } catch {
                    setShareNote("");
                  }
                  return;
                }
                try {
                  await navigator.clipboard.writeText(`${text} ${url}`);
                  setShareNote("Copied. The line and the link are on your clipboard.");
                } catch {
                  setShareNote(url);
                }
              }}
            >
              Share this fighter
            </Button>
            {shareNote && (
              <span className="font-mono text-[11px] text-faded" role="status">
                {shareNote}
              </span>
            )}
          </div>
          </div>
        </div>
      </div>

      {/* Career timeline */}
      {timeline && (
        <section>
          <SectionTitle sub="Key bouts only, not the complete record">Career timeline</SectionTitle>
          <ol className="mt-4 space-y-2">
            {timeline.map((b, i) => (
              <li
                key={i}
                className="flex items-baseline gap-3 border border-line bg-card px-4 py-2.5"
              >
                <span className="w-12 shrink-0 font-mono text-sm font-bold text-faded">
                  {b.year}
                </span>
                <span
                  className={`w-6 shrink-0 border px-0.5 text-center font-mono text-[11px] font-bold ${RESULT_STYLE[b.result]}`}
                >
                  {b.result}
                </span>
                <span className="min-w-0">
                  <span className="font-semibold text-bone">{nameButton(b.opponent)}</span>
                  {boutMethod(b) && <span className="text-faded"> · {boutMethod(b)}</span>}
                  {b.note && <span className="block text-sm italic text-faded">{b.note}</span>}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Iconic fights */}
      {iconicFights.length > 0 && (
        <section>
          <SectionTitle sub="From the legendary fights list and the rooms' own histories">
            Iconic fights
          </SectionTitle>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {iconicFights.map((f) => (
              <article
                key={`${f.year}-${f.opponent}-${f.title}`}
                className="border border-line bg-card p-4 transition duration-200 hover:border-gold/60"
              >
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <span className="poster-title text-2xl text-gold">{f.year}</span>
                  <span className="text-base font-bold text-bone">{f.title}</span>
                </div>
                <div className="mt-1 font-mono text-xs text-faded">
                  vs {nameButton(f.opponent)} ·{" "}
                  {f.venue ? (
                    <button
                      onClick={() => onOpenVenue(f.venue!)}
                      className="underline decoration-gold/50 underline-offset-2 transition-colors hover:text-gold"
                    >
                      {f.venueLabel}
                    </button>
                  ) : (
                    f.venueLabel
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-bone/85">{f.detail}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Iconic venues */}
      {venues.length > 0 && (
        <section>
          <SectionTitle sub="Rooms where this fighter made history. Open one to walk in.">
            Iconic venues
          </SectionTitle>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {venues.map((v) => (
              <article
                key={v.name}
                className="group cursor-pointer overflow-hidden border border-line bg-card transition duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_12px_28px_rgba(0,0,0,0.4)]"
                onClick={() => onOpenVenue(v)}
              >
                {v.image ? (
                  <figure className="border-b border-line">
                    <img
                      src={v.image}
                      alt={`${v.name}, ${v.city}`}
                      loading="lazy"
                      className="photo-duotone h-36 w-full object-cover"
                    />
                    {v.imageCredit && (
                      <figcaption className="bg-coal px-3 py-1.5 font-mono text-[10px] leading-relaxed text-faded">
                        {v.imageCredit}
                      </figcaption>
                    )}
                  </figure>
                ) : (
                  <div className="flex h-24 items-center justify-center border-b border-line bg-coal px-4 text-center">
                    <div className="poster-title text-xl text-gold/70">{v.name}</div>
                  </div>
                )}
                <div className="p-4">
                  <h3 className="poster-title text-xl text-bone transition-colors group-hover:text-goldbright">
                    {v.name}
                  </h3>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-faded">
                    {v.city}, {v.country} ·{" "}
                    {v.fights.filter(
                      (x) => x.fighterA === fighter.name || x.fighterB === fighter.name
                    ).length}{" "}
                    of his iconic fights here
                  </div>
                  <span className="mt-3 inline-block border border-gold/60 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold transition group-hover:bg-gold group-hover:text-night">
                    Enter the room
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Quotes */}
      {quotes && (
        <section>
          <SectionTitle sub="Verified on Wikiquote. Aggregator-only lines stay out.">
            In his own words
          </SectionTitle>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {quotes.map((q, i) => (
              <blockquote key={i} className="border border-line bg-card p-5">
                <p className="leading-relaxed text-bone">"{q.text}"</p>
                <footer className="mt-3 font-mono text-[11px] uppercase tracking-wider text-faded">
                  {q.context} ·{" "}
                  <a
                    href={q.source}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-gold/50 underline-offset-2 transition-colors hover:text-gold"
                  >
                    Wikiquote
                  </a>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {/* Fun facts */}
      {funFacts && (
        <section>
          <SectionTitle sub="The career first, then the stories fans trade">Fun facts</SectionTitle>
          <div className="mt-4 grid gap-6 border border-line bg-card p-5 md:grid-cols-2">
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-goldbright">
                Career
              </div>
              <ul className="mt-2 space-y-2">
                {funFacts.slice(0, CAREER_FACT_COUNT).map((fact, i) => (
                  <li key={i} className="flex gap-2 text-sm leading-relaxed text-bone">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-faded">
                Did you know
              </div>
              <ul className="mt-2 space-y-2">
                {funFacts.slice(CAREER_FACT_COUNT).map((fact, i) => (
                  <li key={i} className="flex gap-2 text-sm leading-relaxed text-bone/85">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-crimson" />
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* In pictures */}
      {pictures.length > 0 && (
        <section>
          <SectionTitle sub="Freely licensed photographs from Wikimedia Commons">
            In pictures
          </SectionTitle>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pictures.map((im) => (
              <figure key={im.id} className="overflow-hidden border border-line bg-card">
                <img
                  src={im.image}
                  alt={`${im.title}. ${im.caption}`}
                  loading="lazy"
                  width={im.width}
                  height={im.height}
                  className="photo-duotone h-44 w-full object-cover"
                />
                <div className="p-3">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-crimson">
                    {im.year ?? "Undated"} · {im.category}
                  </div>
                  <div className="mt-0.5 font-bold text-bone">{im.title}</div>
                  <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-bone/85">
                    {im.caption}
                  </p>
                </div>
                <PhotoCredit image={im} />
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Rivalries */}
      {rivalries.length > 0 && (
        <section>
          <SectionTitle sub="Series scores from the mirrored career timelines">
            Rivalries
          </SectionTitle>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {rivalries.map((x) => {
              const other = x.a === fighter.name ? x.b : x.a;
              return (
                <article key={`${x.a}-${x.b}`} className="border border-line bg-card p-4">
                  <div className="text-base font-bold text-bone">
                    {fighter.name} <span className="font-mono text-xs uppercase tracking-widest text-crimson">vs</span>{" "}
                    {nameButton(other)}
                  </div>
                  <div className="mt-1 font-mono text-xs text-goldbright">{seriesLine(x)}</div>
                  <ul className="mt-2 space-y-1 text-sm text-bone/85">
                    {x.bouts.map((b, i) => (
                      <li key={i}>
                        <span className="font-mono text-xs font-bold text-faded">{b.year}</span>{" "}
                        {b.winner ? `${b.winner} won` : "Drawn"}
                        {b.method ? ` · ${METHOD_LABEL[b.method] ?? b.method}` : ""}
                        {b.rounds ? `, round ${b.rounds}` : ""}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Related fighters */}
      {related.length > 0 && (
        <section>
          <SectionTitle sub={`The ${fighter.division} division, by Prestige`}>
            More from this division
          </SectionTitle>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((f) => (
              <button
                key={f.name}
                onClick={() => onSelect(f)}
                className="border border-line bg-card p-4 text-left transition duration-200 hover:border-gold/60"
              >
                <div className="font-mono text-[10px] uppercase tracking-widest text-gold">
                  {f.country} · Prestige {DERIVED.get(f.name)!.prestige}
                </div>
                <div className="poster-title mt-1 text-xl text-bone">
                  {f.name}
                  <FactBadge name={f.name} />
                </div>
                <div className="font-mono text-xs text-faded">
                  {f.wins}-{f.losses}-{f.draws} · {f.careerStart} to {f.careerEnd}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Prev / next */}
      <nav className="mt-12 flex flex-wrap items-stretch justify-between gap-3 border-t border-line pt-5">
        {prev ? (
          <button
            onClick={() => onSelect(prev)}
            className="border border-line bg-card px-4 py-3 text-left transition hover:border-gold/60"
          >
            <span className="font-mono text-[10px] uppercase tracking-widest text-faded">
              Higher on the Prestige list
            </span>
            <span className="poster-title block text-lg text-bone">{prev.name}</span>
          </button>
        ) : (
          <span />
        )}
        {next ? (
          <button
            onClick={() => onSelect(next)}
            className="border border-line bg-card px-4 py-3 text-right transition hover:border-gold/60"
          >
            <span className="font-mono text-[10px] uppercase tracking-widest text-faded">
              Next on the Prestige list
            </span>
            <span className="poster-title block text-lg text-bone">{next.name}</span>
          </button>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
