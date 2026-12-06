import { useEffect, useState } from "react";
import {
  Fighter,
  VENUES,
  Venue,
  byName,
} from "../lib/derived";
import {
  imageById,
} from "../lib/details";
import { SectionBackdrop } from "./Photo";

// The 30 rooms (v8): an index of poster cards with Commons photographs
// and credits, and a detail view per venue with its iconic fights.
// Fighters named in a venue's fights link through to their cards when
// they are in the roster.

function VenuePhoto({ venue, tall }: { venue: Venue; tall?: boolean }) {
  if (!venue.image) {
    return (
      <div
        className={`flex ${tall ? "h-64 md:h-80" : "h-44"} items-center justify-center border-b border-line bg-coal px-4 text-center`}
        aria-label={`No photograph available for ${venue.name}`}
      >
        <div>
          <div className="poster-title text-2xl text-gold/70">{venue.name}</div>
          <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-faded">
            No Commons photograph yet
          </div>
        </div>
      </div>
    );
  }
  return (
    <figure className="border-b border-line">
      <img
        src={venue.image}
        alt={`${venue.name}, ${venue.city}`}
        loading="lazy"
        className={`photo-duotone w-full ${tall ? "h-64 object-cover md:h-80" : "h-44 object-cover"}`}
      />
      {venue.imageCredit && (
        <figcaption className="bg-coal px-3 py-1.5 font-mono text-[10px] leading-relaxed text-faded">
          {venue.imageCredit}
          {venue.imageSource && (
            <>
              {" · "}
              <a
                href={venue.imageSource}
                target="_blank"
                rel="noreferrer"
                className="underline decoration-gold/50 underline-offset-2 transition-colors hover:text-gold"
                onClick={(e) => e.stopPropagation()}
              >
                Wikimedia Commons
              </a>
            </>
          )}
        </figcaption>
      )}
    </figure>
  );
}

export default function Venues({
  focus,
  onConsumeFocus,
  onSelect,
}: {
  focus: Venue | null;
  onConsumeFocus: () => void;
  onSelect: (f: Fighter) => void;
}) {
  const [selected, setSelected] = useState<Venue | null>(null);

  useEffect(() => {
    if (focus) {
      setSelected(focus);
      onConsumeFocus();
    }
  }, [focus, onConsumeFocus]);

  useEffect(() => {
    if (selected) window.scrollTo({ top: 0 });
  }, [selected]);

  if (selected) {
    const v = selected;
    return (
      <div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <button
            onClick={() => setSelected(null)}
            className="inline-flex min-h-11 items-center border border-line px-4 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-faded transition-colors duration-fast hover:border-gold hover:text-gold"
          >
            Back to all venues
          </button>
          <nav aria-label="Breadcrumb" className="font-mono text-[11px] uppercase tracking-widest text-faded">
            <button
              onClick={() => setSelected(null)}
              className="inline-block py-[14px] -my-[14px] transition-colors duration-fast hover:text-gold"
            >
              The Rooms
            </button>
            <span aria-hidden> / </span>
            <span aria-current="page" className="text-gold">
              {v.name}
            </span>
          </nav>
        </div>

        <div className="poster-frame mt-5 bg-card">
          <VenuePhoto venue={v} tall />
          <div className="p-6 md:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="poster-title text-4xl text-bone md:text-5xl">{v.name}</h1>
              <span className="font-mono text-[11px] uppercase tracking-widest text-crimson">
                {v.city}, {v.country}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs uppercase tracking-wider text-faded">
              <span>
                Opened <span className="text-goldbright">{v.opened}</span>
                {v.closed ? (
                  <>
                    {" · "}Closed <span className="text-goldbright">{v.closed}</span>
                  </>
                ) : (
                  " · Still standing"
                )}
              </span>
              <span>
                Capacity <span className="text-goldbright">{v.capacity.toLocaleString()}</span>
              </span>
              <span>
                <span className="text-goldbright">{v.fights.length}</span> iconic fights
              </span>
            </div>
            <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-bone/90">{v.note}</p>
          </div>
        </div>

        <section className="mt-8">
          <h2 className="poster-title text-2xl text-gold">The nights that made it</h2>
          <ol className="mt-4 space-y-3">
            {[...v.fights]
              .sort((a, b) => a.year - b.year)
              .map((f) => {
                const a = byName(f.fighterA);
                const b = byName(f.fighterB);
                return (
                  <li
                    key={`${f.year}-${f.fighterA}-${f.fighterB}`}
                    className="border border-line bg-card p-4 transition duration-200 hover:border-gold/60"
                  >
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="poster-title text-2xl text-gold">{f.year}</span>
                      <span className="text-lg font-bold text-bone">
                        {a ? (
                          <button onClick={() => onSelect(a)} className="transition-colors hover:text-goldbright">
                            {f.fighterA}
                          </button>
                        ) : (
                          f.fighterA
                        )}{" "}
                        <span className="font-mono text-xs uppercase tracking-widest text-crimson">vs</span>{" "}
                        {b ? (
                          <button onClick={() => onSelect(b)} className="transition-colors hover:text-goldbright">
                            {f.fighterB}
                          </button>
                        ) : (
                          f.fighterB
                        )}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-bone/85">{f.note}</p>
                    {(a || b) && (
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-faded">
                        Names in the roster open their full fighter profiles
                      </p>
                    )}
                  </li>
                );
              })}
          </ol>
        </section>
      </div>
    );
  }

  const withPhotos = VENUES.filter((v) => v.image).length;
  return (
    <div>
      <div className="relative overflow-hidden border border-line bg-card">
        {imageById("mgm-ring-2008") && <SectionBackdrop image={imageById("mgm-ring-2008")!} />}
        <div className="relative max-w-3xl p-6">
          <h1 className="poster-title text-4xl text-bone md:text-5xl">
            The <span className="text-crimson">Rooms</span>
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-bone/90">
            {VENUES.length} stadiums and arenas where boxing history was made, from the Garden to
            Korakuen Hall. {withPhotos} carry a Wikimedia Commons photograph, credited under each picture;
            the rest wear a poster placeholder rather than a borrowed image. Open a room for the
            nights that made it famous.
          </p>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-faded">
            Behind the type: the MGM Grand ring set for Pacquiao and De La Hoya, 2008, CC BY 2.0
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {VENUES.map((v, i) => (
          <article
            key={v.name}
            className="group cursor-pointer border border-line bg-card transition duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_12px_28px_rgba(0,0,0,0.4)]"
            onClick={() => setSelected(v)}
          >
            <VenuePhoto venue={v} />
            <div className="p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-crimson">
                  No. {i + 1}
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-faded">
                  {v.opened}
                  {v.closed ? ` to ${v.closed}` : " to now"}
                </span>
              </div>
              <h2 className="poster-title mt-1 text-2xl text-bone transition-colors group-hover:text-goldbright">
                {v.name}
              </h2>
              <div className="font-mono text-[11px] uppercase tracking-wider text-faded">
                {v.city}, {v.country} · {v.capacity.toLocaleString()} seats · {v.fights.length}{" "}
                iconic fights
              </div>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-bone/85">{v.note}</p>
              <span className="mt-3 inline-block border border-gold/60 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold transition group-hover:bg-gold group-hover:text-night">
                Enter the room
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
