import { useMemo, useState } from "react";
import {
  Fighter,
  GOAT_COMPONENTS,
  GOAT_DEFAULT_WEIGHTS,
  GoatComponentKey,
  RatingMode,
  goatRanking,
  imageById,
} from "../lib/derived";
import FactBadge from "./FactBadge";
import { SectionBackdrop } from "./Photo";

export default function GoatIndex({ onSelect }: { onSelect: (f: Fighter) => void }) {
  const [mode, setMode] = useState<RatingMode>("raw");
  const [weights, setWeights] = useState<Record<GoatComponentKey, number>>({ ...GOAT_DEFAULT_WEIGHTS });
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const weightTotal = GOAT_COMPONENTS.reduce((s, c) => s + Math.max(0, weights[c.key]), 0);

  const rows = useMemo(() => goatRanking(mode, weights), [mode, weights]);
  const filtered = useMemo(
    () => rows.filter((r) => r.fighter.name.toLowerCase().includes(query.toLowerCase())),
    [rows, query]
  );
  const visible = showAll ? filtered : filtered.slice(0, 50);
  const isDefault =
    JSON.stringify(weights) === JSON.stringify(GOAT_DEFAULT_WEIGHTS) && mode === "raw";

  return (
    <div>
      <div className="relative overflow-hidden border border-line bg-card">
        {imageById("armstrong-wraps") && <SectionBackdrop image={imageById("armstrong-wraps")!} />}
        <div className="relative max-w-3xl p-6">
          <h2 className="poster-title text-4xl text-bone md:text-5xl">
            The GOAT <span className="text-crimson">Index</span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-bone/90">
            One ranking of the whole roster, built from six components: Prestige, Power, Chin, Ring IQ,
            Heart, and Resume, the championship body of work. The composite is a weighted mean of the six.
            Move the sliders and the list reorders live: the ranking is an argument, and the weights are
            where the argument lives. The default weights and the Resume formula are written out on the
            Methodology page.
          </p>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-faded">
            Behind the type: Henry Armstrong has his hands wrapped, Los Angeles Daily News, CC BY 4.0
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[340px_1fr]">
        <div className="border border-line bg-card p-4">
          <div className="flex items-center justify-between">
            <h4 className="poster-title text-lg text-gold">The weights</h4>
            <div className="flex gap-1">
              {(
                [
                  ["raw", "Raw"],
                  ["era", "Era-adjusted"],
                ] as [RatingMode, string][]
              ).map(([m, label]) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`border px-2 py-1 font-mono text-[10px] uppercase tracking-wider ${
                    mode === m
                      ? "border-gold bg-gold font-bold text-night"
                      : "border-line text-faded hover:border-gold hover:text-gold"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 space-y-3">
            {GOAT_COMPONENTS.map((c) => {
              const w = weights[c.key];
              const share = weightTotal > 0 ? Math.round((Math.max(0, w) / weightTotal) * 100) : 0;
              return (
                <div key={c.key}>
                  <div className="flex items-baseline justify-between font-mono text-xs">
                    <span className="uppercase tracking-wider text-bone">{c.label}</span>
                    <span className="text-faded">
                      {w} <span className="text-gold">({share}%)</span>
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={40}
                    step={1}
                    value={w}
                    onChange={(e) => setWeights((prev) => ({ ...prev, [c.key]: Number(e.target.value) }))}
                    className="w-full"
                    aria-label={`${c.label} weight`}
                  />
                </div>
              );
            })}
          </div>

          <button
            onClick={() => {
              setWeights({ ...GOAT_DEFAULT_WEIGHTS });
              setMode("raw");
            }}
            disabled={isDefault}
            className="mt-4 w-full border border-gold px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-gold hover:bg-gold hover:text-night disabled:cursor-not-allowed disabled:opacity-40"
          >
            Reset to defaults
          </button>
          <p className="mt-3 font-mono text-[10px] leading-relaxed tracking-wider text-faded">
            Defaults: Prestige 30, Ring IQ 20, Power 15, Resume 15, Chin 10, Heart 10.
            {mode === "era" &&
              " Era-adjusted mode scores every component, Resume included, against the fighter's own era."}
            {weightTotal === 0 && " All weights are zero, so every score is zero. Move a slider."}
          </p>

          <label className="mt-4 block">
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-faded">
              Find a fighter
            </span>
            <input
              type="text"
              className="w-full border border-line bg-coal px-3 py-2 text-sm text-bone focus:border-gold"
              placeholder="Name"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>

        <div className="border border-line">
          <div className="scroll-thin max-h-[720px] overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-card">
                <tr>
                  <th className="px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-faded">#</th>
                  <th className="px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-faded">Fighter</th>
                  <th className="px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-faded">Score</th>
                  <th className="px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-faded">Strongest</th>
                  <th className="px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-faded">Record</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => {
                  const rank = rows.indexOf(r) + 1;
                  return (
                    <tr
                      key={r.fighter.name}
                      onClick={() => onSelect(r.fighter)}
                      className="cursor-pointer border-t border-line transition-colors hover:bg-card"
                    >
                      <td className="px-3 py-2 font-mono font-bold text-crimson">{rank}</td>
                      <td className="px-3 py-2">
                        <span className="font-semibold text-bone">{r.fighter.name}</span>
                        <FactBadge name={r.fighter.name} />
                        <span className="ml-2 font-mono text-[10px] uppercase text-faded">
                          {r.fighter.division} · {r.fighter.country}
                        </span>
                      </td>
                      <td className="px-3 py-2 font-mono text-base font-bold text-gold">
                        {r.score.toFixed(1)}
                      </td>
                      <td className="px-3 py-2 font-mono text-xs text-faded">
                        {r.strongest.label} {r.strongest.value}
                      </td>
                      <td className="px-3 py-2 font-mono text-faded">
                        {r.fighter.wins}-{r.fighter.losses}-{r.fighter.draws}
                      </td>
                    </tr>
                  );
                })}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-3 py-4 text-faded">
                      No fighter matches that name.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-line px-3 py-2">
            <span className="font-mono text-[11px] text-faded">
              Showing {visible.length} of {filtered.length} fighters
              {mode === "era" ? " · era-adjusted components" : " · raw components"}
            </span>
            {filtered.length > 50 && (
              <button
                onClick={() => setShowAll((s) => !s)}
                className="font-mono text-[11px] uppercase tracking-wider text-gold hover:text-goldbright"
              >
                {showAll ? "Show top 50" : "Show all"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
