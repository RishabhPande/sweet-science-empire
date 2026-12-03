import { useEffect, useMemo, useRef } from "react";
import {
  FIGHTERS,
  Fighter,
  VENUES,
  Venue,
  byName,
} from "../lib/derived";
import {
  FUN_FACTS,
} from "../lib/details";
import FactBadge from "./FactBadge";

// Search across the whole atlas (v8): fighters by name, nickname,
// country, division and birthplace; fun facts by their text; venues by
// name, city and country, plus the fighters in their iconic fights.
// Matching is token based: every word typed must appear somewhere in
// the entry, and accents are folded so "Canelo" and "canelo" agree.
// Everything runs client side against the bundled data, no network.

const fold = (s: string): string =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

function tokensOf(query: string): string[] {
  return fold(query).split(/\s+/).filter(Boolean);
}

function matchesAll(haystack: string, tokens: string[]): boolean {
  const h = fold(haystack);
  return tokens.every((t) => h.includes(t));
}

interface FactHit {
  fighter: Fighter;
  fact: string;
  index: number;
}

export default function Search({
  query,
  setQuery,
  onSelect,
  onOpenVenue,
}: {
  query: string;
  setQuery: (q: string) => void;
  onSelect: (f: Fighter) => void;
  onOpenVenue: (v: Venue) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const tokens = useMemo(() => tokensOf(query), [query]);
  const active = tokens.length > 0;

  const fighterHits = useMemo(() => {
    if (!active) return [];
    const scored: { f: Fighter; score: number }[] = [];
    for (const f of FIGHTERS) {
      const name = fold(f.name);
      const fields = [f.name, f.nickname, f.country, f.division, f.birthCity];
      if (!matchesAll(fields.join(" "), tokens)) continue;
      let score = 0;
      if (tokens.some((t) => name.startsWith(t))) score += 3;
      if (tokens.some((t) => name.includes(t))) score += 2;
      if (tokens.some((t) => fold(f.nickname).includes(t))) score += 1;
      scored.push({ f, score });
    }
    return scored
      .sort((a, b) => b.score - a.score || a.f.name.localeCompare(b.f.name))
      .slice(0, 24)
      .map((s) => s.f);
  }, [tokens, active]);

  const factHits = useMemo(() => {
    if (!active) return [];
    const out: FactHit[] = [];
    for (const [name, facts] of Object.entries(FUN_FACTS)) {
      const fighter = byName(name);
      if (!fighter) continue;
      facts.forEach((fact, index) => {
        if (matchesAll(fact, tokens)) out.push({ fighter, fact, index });
      });
    }
    return out.slice(0, 8);
  }, [tokens, active]);

  const venueHits = useMemo(() => {
    if (!active) return [];
    return VENUES.filter((v) =>
      matchesAll(
        [
          v.name,
          v.city,
          v.country,
          ...v.fights.map((f) => `${f.fighterA} ${f.fighterB}`),
        ].join(" "),
        tokens
      )
    ).slice(0, 8);
  }, [tokens, active]);

  const total = fighterHits.length + factHits.length + venueHits.length;

  return (
    <div>
      <div className="max-w-3xl">
        <h2 className="poster-title text-4xl text-bone md:text-5xl">
          Search the <span className="text-crimson">Empire</span>
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-bone/85">
          Every fighter, story and room in the atlas, one box. Try a name, a nickname like
          "Canelo" or "Hitman", a country, a division, or a place like Wembley. Press Escape to
          clear.
        </p>
      </div>

      <div className="poster-frame mt-6 bg-card p-4 md:p-5">
        <label
          htmlFor="atlas-search"
          className="font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-crimson"
        >
          Search fighters, facts and venues
        </label>
        <input
          ref={inputRef}
          id="atlas-search"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setQuery("");
          }}
          placeholder="Ali, southpaw country, Tokyo, heavyweight..."
          autoComplete="off"
          className="mt-2 w-full border border-line bg-coal px-4 py-3 text-lg text-bone placeholder:text-faded focus:border-gold"
        />
        {active && (
          <p className="mt-2 font-mono text-[11px] uppercase tracking-widest text-faded" aria-live="polite">
            {total === 0
              ? "Nothing in the atlas matches that yet"
              : `${total} result${total === 1 ? "" : "s"} across the atlas`}
          </p>
        )}
      </div>

      {!active && (
        <div className="mt-6 flex flex-wrap gap-2">
          {["Muhammad Ali", "Canelo", "Japan", "Heavyweight", "Wembley", "southpaw stories"].map(
            (hint) => (
              <button
                key={hint}
                onClick={() => setQuery(hint === "southpaw stories" ? "southpaw" : hint)}
                className="inline-flex min-h-11 items-center border border-line px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-faded transition-colors duration-fast hover:border-gold hover:text-gold"
              >
                {hint}
              </button>
            )
          )}
        </div>
      )}

      {active && fighterHits.length > 0 && (
        <section className="mt-8">
          <h3 className="poster-title text-2xl text-gold">Fighters</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {fighterHits.map((f) => (
              <button
                key={f.name}
                onClick={() => onSelect(f)}
                className="border border-line bg-card p-3 text-left transition duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_12px_28px_rgba(0,0,0,0.4)]"
              >
                <span className="block font-semibold text-bone">
                  {f.name}
                  <FactBadge name={f.name} />
                </span>
                {f.nickname && (
                  <span className="block text-sm italic text-faded">"{f.nickname}"</span>
                )}
                <span className="mt-1 block font-mono text-[11px] uppercase tracking-wider text-faded">
                  {f.wins}-{f.losses}-{f.draws} · {f.division} · {f.country}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {active && venueHits.length > 0 && (
        <section className="mt-8">
          <h3 className="poster-title text-2xl text-gold">Venues</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {venueHits.map((v) => (
              <button
                key={v.name}
                onClick={() => onOpenVenue(v)}
                className="border border-line bg-card p-3 text-left transition duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_12px_28px_rgba(0,0,0,0.4)]"
              >
                <span className="block font-semibold text-bone">{v.name}</span>
                <span className="mt-1 block font-mono text-[11px] uppercase tracking-wider text-faded">
                  {v.city}, {v.country} · opened {v.opened}
                  {v.closed ? `, closed ${v.closed}` : ""} · {v.fights.length} iconic fights
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {active && factHits.length > 0 && (
        <section className="mt-8">
          <h3 className="poster-title text-2xl text-gold">Fun facts</h3>
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {factHits.map((hit) => (
              <button
                key={`${hit.fighter.name}-${hit.index}`}
                onClick={() => onSelect(hit.fighter)}
                className="border border-line bg-card p-4 text-left transition duration-200 hover:border-gold/60"
              >
                <span className="text-sm leading-relaxed text-bone/90">{hit.fact}</span>
                <span className="mt-2 block font-mono text-[11px] uppercase tracking-wider text-gold">
                  {hit.fighter.name}
                  <FactBadge name={hit.fighter.name} />
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
