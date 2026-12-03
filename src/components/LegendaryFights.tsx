import {
  FIGHTS,
} from "../lib/derived";
import {
  fightPhotoFor,
  imageById,
} from "../lib/details";
import { PhotoCredit, SectionBackdrop } from "./Photo";

/* The Legendary Fights view. This markup lived inline in App.tsx    */
/* until v13, when it moved here unchanged so the view can load as   */
/* its own chunk on demand instead of inside the entry bundle.       */

export default function LegendaryFights() {
  return (
    <div>
      <div className="relative overflow-hidden border border-line bg-card">
        {imageById("soldier-field-1927") && (
          <SectionBackdrop image={imageById("soldier-field-1927")!} />
        )}
        <div className="relative max-w-3xl p-6">
          <h2 className="poster-title text-4xl text-bone md:text-5xl">
            Legendary <span className="text-crimson">Fights</span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-bone/90">
            The nights the sport still talks about. Significance is an editorial score from 1 to 100:
            cultural weight, what was at stake, and how long the argument has lasted. Where Wikimedia
            Commons holds a free photograph of the fight, or of its men in that era, the card carries
            it; the rest wear the poster treatment rather than a borrowed image.
          </p>
        </div>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {[...FIGHTS]
          .sort((a, b) => b.year - a.year)
          .map((f) => {
            const photo = fightPhotoFor(f.name);
            return (
              <article
                key={f.name}
                className="overflow-hidden border border-line bg-card transition duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_12px_28px_rgba(0,0,0,0.4)]"
              >
                {photo ? (
                  <figure className="border-b border-line">
                    <img
                      src={photo.image}
                      alt={`${photo.title}. ${photo.caption}`}
                      loading="lazy"
                      width={photo.width}
                      height={photo.height}
                      className="photo-duotone h-44 w-full object-cover"
                    />
                    <PhotoCredit image={photo} />
                  </figure>
                ) : (
                  <div
                    className="flex h-24 items-center justify-center border-b border-line bg-coal px-4 text-center"
                    aria-label={`No photograph available for ${f.name}`}
                  >
                    <div>
                      <div className="poster-title text-xl text-gold/60">{f.name}</div>
                      <div className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.25em] text-faded">
                        No Commons photograph yet
                      </div>
                    </div>
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="poster-title text-2xl text-gold">{f.year}</span>
                    <span className="font-mono text-[11px] uppercase tracking-widest text-crimson">
                      Significance {f.significance}
                    </span>
                  </div>
                  <h4 className="mt-1 text-lg font-bold">{f.name}</h4>
                  <div className="font-mono text-xs text-faded">
                    {f.fighterA} vs {f.fighterB} · {f.venue}, {f.city}, {f.country}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-bone/85">{f.result}</p>
                </div>
              </article>
            );
          })}
      </div>
    </div>
  );
}
