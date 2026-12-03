import { useMemo, useState } from "react";
import {
  Fighter,
  byName,
} from "../lib/derived";
import {
  CAREER_FACT_COUNT,
  FUN_FACTS,
  imageById,
} from "../lib/details";
import FactBadge from "./FactBadge";
import { SectionBackdrop } from "./Photo";

type FlatFact = { fighter: Fighter; fact: string; career: boolean };

function buildFlat(): FlatFact[] {
  const out: FlatFact[] = [];
  for (const [name, facts] of Object.entries(FUN_FACTS)) {
    const fighter = byName(name);
    if (!fighter) continue;
    facts.forEach((fact, i) => out.push({ fighter, fact, career: i < CAREER_FACT_COUNT }));
  }
  return out;
}

const FLAT = buildFlat();
const FACT_FIGHTERS = Object.keys(FUN_FACTS)
  .map((n) => byName(n))
  .filter((f): f is Fighter => !!f)
  .sort((a, b) => a.name.localeCompare(b.name));

function randomIndex(except: number): number {
  if (FLAT.length <= 1) return 0;
  let n = Math.floor(Math.random() * FLAT.length);
  while (n === except) n = Math.floor(Math.random() * FLAT.length);
  return n;
}

export default function FunFacts({ onSelect }: { onSelect: (f: Fighter) => void }) {
  const [pick, setPick] = useState(() => Math.floor(Math.random() * FLAT.length));
  const [browse, setBrowse] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const current = FLAT[pick];
  const browseFacts = browse ? FUN_FACTS[browse] : undefined;
  const browseFighter = browse ? byName(browse) : undefined;
  const visibleFighters = useMemo(
    () => FACT_FIGHTERS.filter((f) => f.name.toLowerCase().includes(query.toLowerCase())),
    [query]
  );

  return (
    <div>
      <div className="relative overflow-hidden border border-line bg-card">
        {imageById("tunney-gloves-1927") && (
          <SectionBackdrop image={imageById("tunney-gloves-1927")!} />
        )}
        <div className="relative max-w-3xl p-6">
          <h2 className="poster-title text-4xl text-bone md:text-5xl">
            Fun <span className="text-crimson">Facts</span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-bone/90">
            {FLAT.length} stories from {FACT_FIGHTERS.length} careers, gathered from the fighters' own
            histories. The record books hold the numbers; these are the tales fans trade. Draw one at
            random, or browse fighter by fighter. A gold Facts marker follows these fighters everywhere
            else in the atlas, so you can spot them in the Explorer, the rankings and the map.
          </p>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-faded">
            Behind the type: the gloves Gene Tunney wore in the Long Count Fight, Smithsonian, CC0
          </p>
        </div>
      </div>

      <section className="poster-frame mt-6 bg-card p-6 md:p-8" aria-live="polite">
        <div key={pick} className="fact-swap">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-crimson">
              {current.career ? "From the career" : "Did you know"}
            </span>
            <span className="font-mono text-[11px] uppercase tracking-widest text-faded">
              Fact {pick + 1} of {FLAT.length}
            </span>
          </div>
          <blockquote className="mt-4 text-xl leading-relaxed text-bone md:text-2xl">
            {current.fact}
          </blockquote>
          <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="poster-title text-2xl text-gold">{current.fighter.name}</span>
            <span className="font-mono text-xs uppercase tracking-wider text-faded">
              {current.fighter.division} · {current.fighter.country} · {current.fighter.wins}-
              {current.fighter.losses}-{current.fighter.draws}
            </span>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={() => setPick((p) => randomIndex(p))}
            className="min-h-11 border-2 border-gold bg-gold px-5 py-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-night transition hover:bg-transparent hover:text-gold"
          >
            Another fact
          </button>
          <button
            onClick={() => onSelect(current.fighter)}
            className="min-h-11 border border-line px-5 py-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-faded transition hover:border-gold hover:text-gold"
          >
            Full fighter card
          </button>
        </div>
      </section>

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h3 className="poster-title text-2xl text-gold">Browse by fighter</h3>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the fact fighters"
            className="min-h-11 border border-line bg-coal px-3 py-2 font-mono text-xs text-bone placeholder:text-faded focus:border-gold"
          />
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleFighters.map((f) => (
            <button
              key={f.name}
              onClick={() => setBrowse(browse === f.name ? null : f.name)}
              className={`border p-3 text-left transition ${
                browse === f.name
                  ? "border-gold bg-gold/10"
                  : "border-line bg-card hover:border-gold/60 hover:bg-coal"
              }`}
            >
              <span className="block font-semibold text-bone">
                {f.name}
                <FactBadge name={f.name} />
              </span>
              <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-wider text-faded">
                {f.division} · {f.country}
              </span>
            </button>
          ))}
          {visibleFighters.length === 0 && (
            <p className="text-sm text-faded">No fact fighters match that search.</p>
          )}
        </div>

        {browseFacts && browseFighter && (
          <div className="fact-swap mt-6 border border-line bg-card p-5 md:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h4 className="poster-title text-3xl text-bone">{browseFighter.name}</h4>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-widest text-gold">
                  {browseFighter.division} · {browseFighter.country} · {browseFighter.wins}-
                  {browseFighter.losses}-{browseFighter.draws} · {browseFacts.length} facts
                </div>
              </div>
              <button
                onClick={() => onSelect(browseFighter)}
                className="min-h-11 border border-crimson bg-crimson/15 px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-widest text-blood transition hover:bg-crimson hover:text-white"
              >
                Full fighter card
              </button>
            </div>
            <div className="mt-5 grid gap-6 md:grid-cols-2">
              <div>
                <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-goldbright">
                  Career
                </div>
                <ul className="mt-2 space-y-2">
                  {browseFacts.slice(0, CAREER_FACT_COUNT).map((fact, i) => (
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
                  {browseFacts.slice(CAREER_FACT_COUNT).map((fact, i) => (
                    <li key={i} className="flex gap-2 text-sm leading-relaxed text-bone/85">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-crimson" />
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
