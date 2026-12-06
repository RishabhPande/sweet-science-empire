import { useMemo, useState } from "react";
import {
  Fighter,
  GOAT_COMPONENTS,
  GOAT_DEFAULT_WEIGHTS,
  GoatComponentKey,
  RatingMode,
  goatRanking,
} from "../lib/derived";
import {
  imageById,
} from "../lib/details";
import FactBadge from "./FactBadge";
import { SectionBackdrop } from "./Photo";
import Button from "./ui/Button";
import DataTable from "./ui/DataTable";
import SegmentedControl from "./ui/SegmentedControl";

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
          <h1 className="poster-title text-4xl text-bone md:text-5xl">
            The GOAT <span className="text-crimson">Index</span>
          </h1>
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

      <div className="mt-4 grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="min-w-0 border border-line bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="poster-title text-lg text-gold">The weights</h2>
            <SegmentedControl
              size="sm"
              ariaLabel="Rating mode"
              options={[
                { value: "raw", label: "Raw" },
                { value: "era", label: "Era-adjusted" },
              ]}
              value={mode}
              onChange={(m) => setMode(m)}
            />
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
                    className="h-11 w-full"
                    aria-label={`${c.label} weight`}
                  />
                </div>
              );
            })}
          </div>

          <Button
            variant="secondary"
            onClick={() => {
              setWeights({ ...GOAT_DEFAULT_WEIGHTS });
              setMode("raw");
            }}
            disabled={isDefault}
            className="mt-4 w-full"
          >
            Reset to defaults
          </Button>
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
              className="min-h-11 w-full border border-line bg-coal px-3 py-2 text-sm text-bone focus:border-gold"
              placeholder="Name"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>

        <div className="min-w-0">
          <DataTable
            caption="The GOAT ranking under the current weights. Activate a name to open the fighter profile."
            containerClassName="max-h-[720px]"
            onRowClick={(i) => visible[i] && onSelect(visible[i].fighter)}
            columns={[
              { key: "rank", label: "#", numeric: true },
              { key: "fighter", label: "Fighter" },
              { key: "score", label: "Score", numeric: true },
              { key: "strongest", label: "Strongest" },
              { key: "record", label: "Record" },
            ]}
            rows={
              visible.length
                ? visible.map((r) => [
                    <span key="rk" className="font-bold text-crimson">
                      {rows.indexOf(r) + 1}
                    </span>,
                    <span key="n">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelect(r.fighter);
                        }}
                        className="inline-block py-3 -my-3 text-left font-semibold text-bone transition-colors duration-fast hover:text-goldbright"
                      >
                        {r.fighter.name}
                      </button>
                      <FactBadge name={r.fighter.name} />
                      <span className="ml-2 font-mono text-[10px] uppercase text-faded">
                        {r.fighter.division} · {r.fighter.country}
                      </span>
                    </span>,
                    <span key="s" className="text-base font-bold text-gold">
                      {r.score.toFixed(1)}
                    </span>,
                    <span key="st" className="font-mono text-xs text-faded">
                      {r.strongest.label} {r.strongest.value}
                    </span>,
                    <span key="rc" className="tnum font-mono text-faded">
                      {r.fighter.wins}-{r.fighter.losses}-{r.fighter.draws}
                    </span>,
                  ])
                : [[<span key="e" className="text-faded">No fighter matches that name.</span>, "", "", "", ""]]
            }
          />
          <div className="flex items-center justify-between border border-t-0 border-line px-3 py-1">
            <span className="font-mono text-[11px] text-faded">
              Showing {visible.length} of {filtered.length} fighters
              {mode === "era" ? " · era-adjusted components" : " · raw components"}
            </span>
            {filtered.length > 50 && (
              <button
                onClick={() => setShowAll((s) => !s)}
                className="inline-flex min-h-11 items-center px-2 font-mono text-[11px] uppercase tracking-wider text-gold transition-colors duration-fast hover:text-goldbright"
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
