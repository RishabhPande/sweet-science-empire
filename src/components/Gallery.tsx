import { useMemo, useState } from "react";
import {
  Fighter,
  byName,
} from "../lib/derived";
import {
  IMAGES,
  ImageCategory,
} from "../lib/details";
import { PhotoFigure } from "./Photo";

// Iconic Images (v9, expanded in v11): the whole verified Commons
// set in one room. Every photograph here is public domain or openly
// licensed on Wikimedia Commons, checked file by file before it was
// admitted; the credit under each frame names the photographer and
// the license. Fighters named in a caption open their profiles. With
// 200 plus frames the grid filters by subject and era and pages in
// with a Show more button instead of rendering everything at once.

const FILTERS: { key: ImageCategory | "all"; label: string }[] = [
  { key: "all", label: "All frames" },
  { key: "fight", label: "In the ring" },
  { key: "portrait", label: "Portraits" },
  { key: "poster", label: "Posters and art" },
  { key: "training", label: "The gym" },
  { key: "gloves", label: "Gloves" },
  { key: "ring", label: "The ring" },
  { key: "weigh-in", label: "Weigh-ins" },
  { key: "crowd", label: "The crowd" },
];

const CATEGORY_LABEL: Record<ImageCategory, string> = {
  fight: "In the ring",
  portrait: "Portrait",
  poster: "Poster and art",
  training: "The gym",
  gloves: "Gloves",
  ring: "The ring",
  "weigh-in": "Weigh-in",
  crowd: "The crowd",
};

// Era bands for the second filter row (v11). Undated frames get
// their own band rather than being silently dropped.
const ERAS: { key: string; label: string; test: (y: number | null) => boolean }[] = [
  { key: "all", label: "All eras", test: () => true },
  { key: "early", label: "Before 1940", test: (y) => y !== null && y < 1940 },
  { key: "golden", label: "1940 to 1959", test: (y) => y !== null && y >= 1940 && y < 1960 },
  { key: "tv", label: "1960 to 1979", test: (y) => y !== null && y >= 1960 && y < 1980 },
  { key: "kings", label: "1980 to 1999", test: (y) => y !== null && y >= 1980 && y < 2000 },
  { key: "modern", label: "2000 on", test: (y) => y !== null && y >= 2000 },
  { key: "undated", label: "Undated", test: (y) => y === null },
];

const PAGE = 48;

export default function Gallery({ onSelect }: { onSelect: (f: Fighter) => void }) {
  const [filter, setFilter] = useState<ImageCategory | "all">("all");
  const [era, setEra] = useState("all");
  const [shown, setShown] = useState(PAGE);
  const filtered = useMemo(() => {
    const eraTest = ERAS.find((e) => e.key === era)!.test;
    return IMAGES.filter(
      (i) => (filter === "all" || i.category === filter) && eraTest(i.year)
    );
  }, [filter, era]);
  const visible = filtered.slice(0, shown);

  return (
    <div>
      <div className="max-w-3xl">
        <h1 className="poster-title text-4xl text-bone md:text-5xl">
          Iconic <span className="text-crimson">Images</span>
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-bone/85">
          {IMAGES.length} photographs, posters and paintings, every one of them free: public domain
          or openly licensed on Wikimedia Commons, verified file by file before it was admitted.
          Famous is not the same as free, so the copyrighted wire classics are not here; what is
          here is the public domain goldmine, the wire photos and studio portraits of the
          thirties, forties and fifties that belong to everyone, joined in v11 by the open
          licensed frames of the modern game. The credit under each frame names the photographer
          and the license. Filter by subject, then by era.
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => {
              setFilter(f.key);
              setShown(PAGE);
            }}
            className={`inline-flex min-h-11 items-center border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
              filter === f.key
                ? "border-gold bg-gold font-bold text-night"
                : "border-line text-faded hover:border-gold hover:text-gold"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {ERAS.map((e) => (
          <button
            key={e.key}
            onClick={() => {
              setEra(e.key);
              setShown(PAGE);
            }}
            className={`inline-flex min-h-11 items-center border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
              era === e.key
                ? "border-crimson bg-crimson font-bold text-white"
                : "border-line text-faded hover:border-crimson hover:text-blood"
            }`}
          >
            {e.label}
          </button>
        ))}
        <span className="ml-2 self-center font-mono text-[11px] uppercase tracking-wider text-faded">
          {filtered.length} frames
        </span>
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
                <h2 className="poster-title mt-1 text-xl text-bone">{img.title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-bone/85">{img.caption}</p>
                {fighter && (
                  <button
                    onClick={() => onSelect(fighter)}
                    className="mt-3 inline-flex min-h-11 items-center border border-gold/60 px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-gold transition hover:bg-gold hover:text-night"
                  >
                    Open the {fighter.name} profile
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="mt-6 border border-line bg-card p-5 text-sm text-faded">
          No frames in this corner of the collection yet. Try another subject or era.
        </p>
      )}
      {shown < filtered.length && (
        <div className="mt-8 text-center">
          <button
            onClick={() => setShown((s) => s + PAGE)}
            className="min-h-11 border border-gold/60 px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-gold transition hover:bg-gold hover:text-night"
          >
            Show more frames ({filtered.length - shown} left)
          </button>
        </div>
      )}
    </div>
  );
}
