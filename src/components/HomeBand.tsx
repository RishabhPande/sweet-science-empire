import { useMemo, useState } from "react";
import {
  BOUTS,
  FIGHTERS,
  FIGHTS,
  FUN_FACTS,
  GYMS,
  HERO_IMAGE,
  IMAGES,
  VENUES,
  Venue,
  Fighter,
  byName,
  cardPhotoFor,
  topByPrestige,
} from "../lib/derived";
import { PhotoCredit } from "./Photo";

// The home band (v12). The old Enter the Empire gate is gone: the
// atlas opens on the map, and this band carries the landing page's
// photography and title treatment into the app itself, followed by
// the day's rotating features. Rotation is by calendar day (days
// since the epoch), so every visitor on a given day sees the same
// fact, fighter and venue, and the picks roll over at midnight UTC.

export type HomePath = "explorer" | "funfacts" | "venues" | "gallery" | "goat";

const PATHS: { key: HomePath; label: string; blurb: string }[] = [
  { key: "explorer", label: "Explorer", blurb: "Every fighter, filterable" },
  { key: "funfacts", label: "Fun Facts", blurb: "494 stories fans trade" },
  { key: "venues", label: "The Rooms", blurb: "30 arenas that made history" },
  { key: "gallery", label: "Iconic Images", blurb: "222 free photographs" },
  { key: "goat", label: "GOAT Index", blurb: "Settle the argument your way" },
];

export default function HomeBand({
  onSearch,
  onOpenFighter,
  onOpenVenue,
  onNavigate,
}: {
  onSearch: (q: string) => void;
  onOpenFighter: (f: Fighter) => void;
  onOpenVenue: (v: Venue) => void;
  onNavigate: (p: HomePath) => void;
}) {
  const [q, setQ] = useState("");
  const totalKOs = FIGHTERS.reduce((s, f) => s + f.kos, 0);
  const totalDefenses = FIGHTERS.reduce((s, f) => s + f.titleDefenses, 0);

  const daily = useMemo(() => {
    const day = Math.floor(Date.now() / 86400000);
    const facts = Object.entries(FUN_FACTS).flatMap(([name, fs]) =>
      fs.map((fact) => ({ name, fact }))
    );
    const fact = facts[day % facts.length];
    const fighter = topByPrestige(60)[day % 60];
    const venue = VENUES[day % VENUES.length];
    const strip = Array.from({ length: 10 }, (_, i) => IMAGES[(day * 7 + i) % IMAGES.length]);
    return { fact, fighter, venue, strip };
  }, []);

  const factFighter = byName(daily.fact.name);
  const featuredPhoto = cardPhotoFor(daily.fighter.name);

  return (
    <div className="mb-6">
      <div className="relative overflow-hidden border border-line">
        <div aria-hidden className="absolute inset-0">
          <img
            src={HERO_IMAGE.image}
            alt=""
            width={HERO_IMAGE.width}
            height={HERO_IMAGE.height}
            className="photo-hero h-full w-full object-cover object-[center_30%]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-night/85 via-night/60 to-night" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 70% 50% at 50% 30%, rgba(179,18,46,0.20), transparent 60%), radial-gradient(ellipse 50% 40% at 50% 85%, rgba(201,162,39,0.12), transparent 60%)",
            }}
          />
        </div>
        <div className="relative px-6 py-10 text-center md:py-12">
          <div className="font-mono text-[11px] uppercase tracking-[0.35em] text-gold">
            1926 to 2026 · one hundred years of the fight game
          </div>
          <h2 className="poster-title mt-3 text-5xl text-bone md:text-7xl">
            Sweet Science <span className="text-crimson">Empire</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-bone/90">
            Every star of the last hundred years on one map. Records turned into lenses, ratings
            and arguments you can finally settle. No gate, no signup: start anywhere.
          </p>
          <form
            className="mx-auto mt-6 flex max-w-lg gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              onSearch(q);
            }}
          >
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search a fighter, a fact, a room: try Ali, Manila, the Garden"
              aria-label="Search the atlas"
              autoComplete="off"
              className="min-w-0 flex-1 border border-gold/50 bg-night/80 px-4 py-3 font-mono text-sm text-bone placeholder:text-faded focus:border-gold"
            />
            <button
              type="submit"
              className="shrink-0 border border-gold bg-gold px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.2em] text-night transition hover:bg-transparent hover:text-gold"
            >
              Search
            </button>
          </form>
          <div className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3">
            {[
              { v: String(FIGHTERS.length), k: "fighters mapped" },
              { v: totalKOs.toLocaleString(), k: "knockouts counted" },
              { v: totalDefenses.toLocaleString(), k: "title defenses" },
              { v: `${Object.keys(BOUTS).length}`, k: "career timelines" },
              { v: `${FIGHTS.length} fights · ${GYMS.length} halls`, k: "legendary nights and gyms" },
            ].map((s) => (
              <div key={s.k}>
                <div className="poster-title text-2xl text-goldbright">{s.v}</div>
                <div className="mt-0.5 font-mono text-[9px] uppercase tracking-widest text-faded">
                  {s.k}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 font-mono text-[9px] text-bone/50">
            Yankee Stadium, 1938: Louis over Schmeling. {HERO_IMAGE.imageCredit} · Wikimedia Commons
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <figure className="poster-frame bg-card p-5">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-crimson">
            Fact of the day
          </div>
          <blockquote className="mt-2 leading-relaxed text-bone/90">{daily.fact.fact}</blockquote>
          <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-widest text-faded">
            {factFighter ? (
              <button
                onClick={() => onOpenFighter(factFighter)}
                className="text-gold underline decoration-gold/50 underline-offset-2 transition-colors hover:text-goldbright"
              >
                {daily.fact.name}
              </button>
            ) : (
              <span className="text-gold">{daily.fact.name}</span>
            )}{" "}
            · rotates daily, from the Fun Facts page
          </figcaption>
        </figure>

        <article className="poster-frame overflow-hidden bg-card">
          {featuredPhoto && (
            <img
              src={featuredPhoto.image}
              alt={`${featuredPhoto.title}. ${featuredPhoto.caption}`}
              loading="lazy"
              width={featuredPhoto.width}
              height={featuredPhoto.height}
              className="photo-duotone h-32 w-full object-cover object-top"
            />
          )}
          <div className="p-5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-crimson">
              Featured fighter
            </div>
            <h3 className="poster-title mt-1 text-2xl text-bone">{daily.fighter.name}</h3>
            <div className="font-mono text-xs text-faded">
              {daily.fighter.wins}-{daily.fighter.losses}-{daily.fighter.draws} ·{" "}
              {daily.fighter.division} · {daily.fighter.country}
            </div>
            <button
              onClick={() => onOpenFighter(daily.fighter)}
              className="mt-3 border border-gold/60 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold transition hover:bg-gold hover:text-night"
            >
              Open the profile
            </button>
          </div>
        </article>

        <article className="poster-frame overflow-hidden bg-card">
          {daily.venue.image && (
            <img
              src={daily.venue.image}
              alt={`${daily.venue.name}, ${daily.venue.city}`}
              loading="lazy"
              className="h-32 w-full object-cover"
            />
          )}
          <div className="p-5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-crimson">
              Featured room
            </div>
            <h3 className="poster-title mt-1 text-2xl text-bone">{daily.venue.name}</h3>
            <div className="font-mono text-xs text-faded">
              {daily.venue.city}, {daily.venue.country} · {daily.venue.fights.length} iconic
              fights
            </div>
            <button
              onClick={() => onOpenVenue(daily.venue)}
              className="mt-3 border border-gold/60 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold transition hover:bg-gold hover:text-night"
            >
              Enter the room
            </button>
          </div>
        </article>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">
        {PATHS.map((p) => (
          <button
            key={p.key}
            onClick={() => onNavigate(p.key)}
            className="border border-line bg-card p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-gold/60"
          >
            <div className="poster-title text-lg text-bone">{p.label}</div>
            <div className="mt-0.5 text-xs text-faded">{p.blurb}</div>
          </button>
        ))}
      </div>

      <div className="scroll-thin mt-4 flex snap-x gap-4 overflow-x-auto pb-2">
        {daily.strip.map((img) => (
          <figure
            key={img.id}
            className="poster-frame w-60 shrink-0 snap-start overflow-hidden bg-card"
          >
            <img
              src={img.image}
              alt={`${img.title}. ${img.caption}`}
              loading="lazy"
              width={img.width}
              height={img.height}
              className="photo-duotone h-36 w-full object-cover"
            />
            <PhotoCredit image={img} />
            <div className="flex items-baseline justify-between gap-2 px-3 py-2">
              <span className="truncate text-sm font-bold text-bone">{img.title}</span>
              {img.year && <span className="poster-title text-base text-gold">{img.year}</span>}
            </div>
          </figure>
        ))}
      </div>
    </div>
  );
}
