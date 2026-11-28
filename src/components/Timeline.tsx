import { useMemo } from "react";
import { DERIVED, ERAS, FIGHTERS, FIGHTS, Fighter, Lens, eraOf } from "../lib/derived";
import WorldMap from "./WorldMap";

export default function Timeline({
  year,
  setYear,
  lens,
  onSelect,
}: {
  year: number;
  setYear: (y: number) => void;
  lens: Lens;
  onSelect: (f: Fighter) => void;
}) {
  const era = eraOf(year);
  const active = useMemo(
    () => FIGHTERS.filter((f) => f.careerStart <= year && f.careerEnd >= year),
    [year]
  );
  const champions = useMemo(
    () =>
      active
        .filter((f) => f.firstTitleYear !== null && f.firstTitleYear <= year)
        .sort((a, b) => DERIVED.get(b.name)!.prestige - DERIVED.get(a.name)!.prestige),
    [active, year]
  );
  const debuts = useMemo(
    () => active.filter((f) => f.firstTitleYear === year),
    [active, year]
  );
  const fightsNear = useMemo(
    () => FIGHTS.filter((f) => Math.abs(f.year - year) <= 2).sort((a, b) => a.year - b.year),
    [year]
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="poster-title text-5xl text-gold">{year}</div>
        <div>
          <div className="font-mono text-xs uppercase tracking-widest text-blood">{era.label}</div>
          <div className="text-sm text-faded">
            {era.from} to {era.to} · {active.length} dataset fighters active · {champions.length} had held a world
            title
          </div>
        </div>
        <div className="ml-auto flex gap-1">
          {ERAS.map((e) => (
            <button
              key={e.key}
              onClick={() => setYear(e.from)}
              className={`border px-2 py-1 font-mono text-[10px] uppercase tracking-wider ${
                era.key === e.key
                  ? "border-gold text-gold"
                  : "border-line text-faded hover:border-gold hover:text-gold"
              }`}
            >
              {e.label}
            </button>
          ))}
        </div>
      </div>

      <input
        type="range"
        min={1926}
        max={2026}
        value={year}
        onChange={(e) => setYear(Number(e.target.value))}
        className="mt-4 w-full"
        aria-label="Scrub the year"
      />

      <div className="mt-4">
        <WorldMap
          lens={lens}
          rankings={[]}
          year={year}
          showHubs={false}
          onSelectFighter={onSelect}
          onSelectCountry={() => undefined}
        />
        <p className="mt-1 font-mono text-[11px] text-faded">
          The map in this view shows birthplaces of fighters active in {year}. Use the Map view for the colored
          country lenses.
        </p>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="border border-line bg-card p-4">
          <h4 className="poster-title text-lg text-gold">Champions in the ring, {year}</h4>
          {debuts.length > 0 && (
            <p className="mt-1 text-sm text-blood">
              New champion{debuts.length > 1 ? "s" : ""} crowned: {debuts.map((f) => f.name).join(", ")}
            </p>
          )}
          <ul className="mt-2 divide-y divide-line">
            {champions.slice(0, 12).map((f) => {
              const d = DERIVED.get(f.name)!;
              return (
                <li key={f.name}>
                  <button onClick={() => onSelect(f)} className="flex w-full items-baseline justify-between py-2 text-left hover:text-gold">
                    <span className="font-semibold">{f.name}</span>
                    <span className="font-mono text-xs text-faded">
                      {f.division} · prestige {d.prestige} · {f.titleDefenses} defenses
                    </span>
                  </button>
                </li>
              );
            })}
            {champions.length === 0 && <li className="py-2 text-faded">No dataset champions active this year.</li>}
          </ul>
        </div>

        <div className="border border-line bg-card p-4">
          <h4 className="poster-title text-lg text-gold">Legendary nights near {year}</h4>
          <ul className="mt-2 space-y-3">
            {fightsNear.map((f) => (
              <li key={f.name} className="border-l-2 border-crimson pl-3">
                <div className="font-mono text-xs text-gold">
                  {f.year} · {f.venue}, {f.city}
                </div>
                <div className="font-semibold">{f.name}</div>
                <p className="text-sm text-faded">{f.result}</p>
              </li>
            ))}
            {fightsNear.length === 0 && (
              <li className="text-faded">No iconic fight in the table within two years of {year}.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
