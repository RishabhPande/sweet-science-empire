import { useMemo } from "react";
import {
  VENUES,
  Venue,
  Fighter,
  byName,
  topByPrestige,
} from "../lib/derived";
import { FUN_FACTS, IMAGES, cardPhotoFor } from "../lib/details";
import { PhotoCredit } from "./Photo";
import { OnThisDayBand } from "./OnThisDay";
import Button from "./ui/Button";
import Card from "./ui/Card";
import type { HomePath } from "./HomeBand";

// The day's rotating features, below the map (split out of
// HomeBand in v15). Rotation is by calendar day (days since the
// epoch), so every visitor on a given day sees the same fact,
// fighter and venue. This component renders from the detail
// datasets, so it loads as a lazy chunk; the App shows a reserved
// placeholder in its place for the moment the chunk takes to
// arrive, and the band then renders exactly as it always has.

/* The counts in these blurbs are read from the data, never typed
   by hand: they drifted once already (the tiles said 30 arenas and
   222 photographs long after the data held 43 and 252). */
const totalFacts = Object.values(FUN_FACTS).reduce((s, fs) => s + fs.length, 0);
const PATHS: { key: HomePath; label: string; blurb: string }[] = [
  { key: "explorer", label: "Explorer", blurb: "Every fighter, filterable" },
  { key: "funfacts", label: "Fun Facts", blurb: `${totalFacts} stories fans trade` },
  { key: "venues", label: "The Rooms", blurb: `${VENUES.length} arenas that made history` },
  { key: "gallery", label: "Iconic Images", blurb: `${IMAGES.length} free photographs` },
  { key: "goat", label: "GOAT Index", blurb: "Settle the argument your way" },
];

export default function HomeDaily({
  onOpenFighter,
  onOpenVenue,
  onNavigate,
}: {
  onOpenFighter: (f: Fighter) => void;
  onOpenVenue: (v: Venue) => void;
  onNavigate: (p: HomePath) => void;
}) {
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
    <div className="mt-8">
      <OnThisDayBand onSelect={onOpenFighter} onOpen={() => onNavigate("onthisday")} />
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
                className="text-gold underline decoration-gold/50 underline-offset-2 transition-colors duration-fast hover:text-goldbright"
              >
                {daily.fact.name}
              </button>
            ) : (
              <span className="text-gold">{daily.fact.name}</span>
            )}{" "}
            · rotates daily, from the Fun Facts page
          </figcaption>
        </figure>

        <Card frame elevation="none" className="overflow-hidden">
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
            <h2 className="poster-title mt-1 text-2xl text-bone">{daily.fighter.name}</h2>
            <div className="tnum font-mono text-xs text-faded">
              {daily.fighter.wins}-{daily.fighter.losses}-{daily.fighter.draws} ·{" "}
              {daily.fighter.division} · {daily.fighter.country}
            </div>
            <Button
              size="sm"
              onClick={() => onOpenFighter(daily.fighter)}
              className="mt-3"
            >
              Open the profile
            </Button>
          </div>
        </Card>

        <Card frame elevation="none" className="overflow-hidden">
          {daily.venue.image && (
            <img
              src={daily.venue.image}
              alt={`${daily.venue.name}, ${daily.venue.city}`}
              loading="lazy"
              className="photo-duotone h-32 w-full object-cover"
            />
          )}
          <div className="p-5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-crimson">
              Featured room
            </div>
            <h2 className="poster-title mt-1 text-2xl text-bone">{daily.venue.name}</h2>
            <div className="font-mono text-xs text-faded">
              {daily.venue.city}, {daily.venue.country} · {daily.venue.fights.length} iconic
              fights
            </div>
            <Button
              size="sm"
              onClick={() => onOpenVenue(daily.venue)}
              className="mt-3"
            >
              Enter the room
            </Button>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">
        {PATHS.map((p) => (
          <button
            key={p.key}
            onClick={() => onNavigate(p.key)}
            className="min-h-11 border border-line bg-card p-4 text-left transition duration-base hover:-translate-y-0.5 hover:border-gold/60"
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
