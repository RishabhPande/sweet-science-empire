import { useMemo, useState } from "react";
import { Fighter, IMAGES, ImageCategory, byName } from "../lib/derived";
import { PhotoFigure } from "./Photo";

// Iconic Images (v9): the whole verified Commons set in one room.
// Every photograph here is public domain or openly licensed on
// Wikimedia Commons, checked file by file before it was admitted;
// the credit under each frame names the photographer and the
// license. Fighters named in a caption open their cards.

const FILTERS: { key: ImageCategory | "all"; label: string }[] = [
  { key: "all", label: "All frames" },
  { key: "fight", label: "In the ring" },
  { key: "portrait", label: "Portraits" },
  { key: "training", label: "The gym" },
  { key: "gloves", label: "Gloves" },
  { key: "ring", label: "The ring" },
  { key: "weigh-in", label: "Weigh-ins" },
  { key: "crowd", label: "The crowd" },
];

const CATEGORY_LABEL: Record<ImageCategory, string> = {
  fight: "In the ring",
  portrait: "Portrait",
  training: "The gym",
  gloves: "Gloves",
  ring: "The ring",
  "weigh-in": "Weigh-in",
  crowd: "The crowd",
};

export default function Gallery({ onSelect }: { onSelect: (f: Fighter) => void }) {
  const [filter, setFilter] = useState<ImageCategory | "all">("all");
  const visible = useMemo(
    () => (filter === "all" ? IMAGES : IMAGES.filter((i) => i.category === filter)),
    [filter]
  );

  return (
    <div>
      <div className="max-w-3xl">
        <h2 className="poster-title text-4xl text-bone md:text-5xl">
          Iconic <span className="text-crimson">Images</span>
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-bone/85">
          {IMAGES.length} photographs and one great painting, every one of them free: public domain
          or openly licensed on Wikimedia Commons, verified file by file before it was admitted.
          Famous is not the same as free, so the copyrighted wire classics are not here; what is
          here is the public domain goldmine, the wire photos and studio portraits of the
          thirties, forties and fifties that belong to everyone. The credit under each frame names
          the photographer and the license.
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
              filter === f.key
                ? "border-gold bg-gold font-bold text-night"
                : "border-line text-faded hover:border-gold hover:text-gold"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((img) => {
          const fighter = img.fighter ? byName(img.fighter) : undefined;
          return (
            <article
              key={img.id}
              className="poster-frame overflow-hidden bg-card transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(0,0,0,0.45)]"
            >
              <PhotoFigure image={img} heightClass="h-52" />
              <div className="p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-crimson">
                    {CATEGORY_LABEL[img.category]}
                  </span>
                  {img.year && (
                    <span className="poster-title text-lg text-gold">{img.year}</span>
                  )}
                </div>
                <h3 className="poster-title mt-1 text-xl text-bone">{img.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-bone/85">{img.caption}</p>
                {fighter && (
                  <button
                    onClick={() => onSelect(fighter)}
                    className="mt-3 border border-gold/60 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold transition hover:bg-gold hover:text-night"
                  >
                    Open the {fighter.name} card
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
