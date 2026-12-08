import { useMemo, useState } from "react";
import {
  DERIVED,
  ERAS,
  FIGHTERS,
  Fighter,
  RatingMode,
  cohortOf,
  ratingsFor,
} from "../lib/derived";
import FactBadge from "./FactBadge";
import Button from "./ui/Button";
import Card from "./ui/Card";
import DataTable, { DataColumn } from "./ui/DataTable";
import SegmentedControl from "./ui/SegmentedControl";
import ViewHeader from "./ui/ViewHeader";

/* The Divisions (v18): every weight class ranked on its own page.
   The GOAT Index argues about everybody at once; this is the same
   argument held one division at a time, which is how the sport
   itself keeps score. The ranking runs on the existing derived
   ratings (raw, or era-adjusted within the fighter's own cohort),
   never a new formula. Above the table sit the division's all-time
   marks, read straight off the recorded fields, and under it the
   top men's career spans are drawn as arcs, gold tick at the year
   of the first title. Era scope narrows the table and the arcs to
   one cohort; the marks stay all-time, and say so. */

const DIVISION_ORDER = [
  "Heavyweight",
  "Cruiserweight",
  "Light Heavyweight",
  "Super Middleweight",
  "Middleweight",
  "Super Welterweight",
  "Welterweight",
  "Super Lightweight",
  "Lightweight",
  "Super Featherweight",
  "Featherweight",
  "Super Bantamweight",
  "Bantamweight",
  "Super Flyweight",
  "Flyweight",
  "Light Flyweight",
  "Minimumweight",
];

const RANK_STATS = [
  { key: "overall", label: "Overall" },
  { key: "prestige", label: "Prestige" },
  { key: "power", label: "Power" },
  { key: "ringIQ", label: "Ring IQ" },
] as const;

type RankKey = (typeof RANK_STATS)[number]["key"];

interface Mark {
  label: string;
  display: string;
  fighter: Fighter;
  note: string;
}

function divisionMarks(list: Fighter[]): Mark[] {
  const by = (get: (f: Fighter) => number) =>
    list.reduce((best, f) => (get(f) > get(best) ? f : best), list[0]);
  const mostWins = by((f) => f.wins);
  const mostKOs = by((f) => f.kos);
  const mostDefenses = by((f) => f.titleDefenses);
  const punchers = list.filter((f) => f.wins >= 20);
  const bestKoRate = punchers.length
    ? punchers.reduce((best, f) =>
        DERIVED.get(f.name)!.koRate > DERIVED.get(best.name)!.koRate ? f : best
      , punchers[0])
    : null;
  const longest = by((f) => DERIVED.get(f.name)!.longevity);
  const champions = list.filter((f) => f.firstTitleYear !== null);
  const youngest = champions.length
    ? champions.reduce((best, f) =>
        f.firstTitleYear! - f.born < best.firstTitleYear! - best.born ? f : best
      , champions[0])
    : null;

  const marks: Mark[] = [
    {
      label: "Most wins",
      display: `${mostWins.wins}`,
      fighter: mostWins,
      note: `${mostWins.wins}-${mostWins.losses}-${mostWins.draws} over his career`,
    },
    {
      label: "Most knockouts",
      display: `${mostKOs.kos}`,
      fighter: mostKOs,
      note: `from ${mostKOs.wins} wins, ${Math.round(DERIVED.get(mostKOs.name)!.koRate * 100)} percent of them`,
    },
    {
      label: "Most title defenses",
      display: `${mostDefenses.titleDefenses}`,
      fighter: mostDefenses,
      note: `first title in ${mostDefenses.firstTitleYear ?? "an unrecorded year"}`,
    },
    {
      label: "Longest career",
      display: `${DERIVED.get(longest.name)!.longevity} yrs`,
      fighter: longest,
      note: `${longest.careerStart} to ${longest.careerEnd}, ${DERIVED.get(longest.name)!.bouts} bouts`,
    },
  ];
  if (bestKoRate) {
    marks.push({
      label: "Highest KO rate",
      display: `${Math.round(DERIVED.get(bestKoRate.name)!.koRate * 100)}%`,
      fighter: bestKoRate,
      note: `${bestKoRate.kos} knockouts in ${bestKoRate.wins} wins, minimum 20 wins`,
    });
  }
  if (youngest) {
    marks.push({
      label: "Youngest champion",
      display: `age ${youngest.firstTitleYear! - youngest.born}`,
      fighter: youngest,
      note: `first title in ${youngest.firstTitleYear}, born ${youngest.born}`,
    });
  }
  return marks;
}

export default function Divisions({ onSelect }: { onSelect: (f: Fighter) => void }) {
  const [division, setDivision] = useState("Heavyweight");
  const [eraKey, setEraKey] = useState<string>("all");
  const [mode, setMode] = useState<RatingMode>("raw");
  const [rankKey, setRankKey] = useState<RankKey>("overall");
  const [showAll, setShowAll] = useState(false);

  const inDivision = useMemo(
    () => FIGHTERS.filter((f) => f.division === division),
    [division]
  );

  const marks = useMemo(() => divisionMarks(inDivision), [inDivision]);

  const ranked = useMemo(() => {
    const pool =
      eraKey === "all"
        ? inDivision
        : inDivision.filter((f) => cohortOf(f).key === eraKey);
    return [...pool].sort((a, b) => {
      const diff = ratingsFor(b.name, mode)[rankKey] - ratingsFor(a.name, mode)[rankKey];
      if (diff !== 0) return diff;
      return ratingsFor(b.name, mode).prestige - ratingsFor(a.name, mode).prestige;
    });
  }, [inDivision, eraKey, mode, rankKey]);

  const shown = showAll ? ranked : ranked.slice(0, 25);
  const arcs = ranked.slice(0, 8);
  const arcMin = arcs.length ? Math.min(...arcs.map((f) => f.careerStart)) : 0;
  const arcMax = arcs.length ? Math.max(...arcs.map((f) => f.careerEnd)) : 1;
  const arcSpan = Math.max(1, arcMax - arcMin);

  const rankLabel = RANK_STATS.find((s) => s.key === rankKey)!.label;

  const columns: DataColumn[] = [
    { key: "rank", label: "Rank", numeric: true },
    { key: "name", label: "Fighter" },
    { key: "record", label: "W-L-D" },
    { key: "koRate", label: "KO rate", numeric: true },
    { key: "defenses", label: "Defenses", numeric: true },
    { key: "title", label: "First title", numeric: true },
    { key: "career", label: "Career" },
    { key: "score", label: mode === "era" ? `${rankLabel} (era-adj)` : rankLabel, numeric: true },
  ];

  const tableRows = shown.map((f, i) => {
    const d = DERIVED.get(f.name)!;
    const r = ratingsFor(f.name, mode);
    return [
      <span key="rk" className="tnum poster-title text-lg text-crimson">
        {i + 1}
      </span>,
      <span key="n">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelect(f);
          }}
          className="inline-block py-3 -my-3 text-left font-semibold text-bone transition-colors duration-fast hover:text-goldbright"
        >
          {f.name}
        </button>
        <FactBadge name={f.name} />
        <span className="ml-2 font-mono text-[10px] uppercase text-faded">
          {f.country} · {f.stance}
        </span>
      </span>,
      <span key="r" className="tnum font-mono text-faded">
        {f.wins}-{f.losses}-{f.draws}
      </span>,
      `${Math.round(d.koRate * 100)}%`,
      f.titleDefenses,
      f.firstTitleYear ?? "none",
      <span key="c" className="tnum font-mono text-faded">
        {f.careerStart}-{f.careerEnd}
      </span>,
      <span key="s" className="tnum font-bold text-gold">
        {r[rankKey]}
      </span>,
    ];
  });

  const selectCls =
    "min-h-11 border border-line bg-coal px-2 py-2 font-mono text-xs text-bone focus:border-gold";
  const labelCls = "mb-1 block font-mono text-label uppercase tracking-widest text-faded";

  return (
    <div>
      <ViewHeader
        eyebrow="Fighters"
        title="Divisions"
        intro="Every weight class, argued on its own terms. Pick a division and the men line up by the same derived ratings the GOAT Index uses, with the division's all-time marks above the table and the top men's career spans drawn below it. Narrow the table to a single era if you want the argument kept inside one generation."
      />

      <div className="flex flex-wrap items-end gap-3">
        <label className="block">
          <span className={labelCls}>Division</span>
          <select
            className={selectCls}
            value={division}
            onChange={(e) => {
              setDivision(e.target.value);
              setShowAll(false);
            }}
          >
            {DIVISION_ORDER.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <div>
          <span className={labelCls}>Ranked by</span>
          <SegmentedControl
            size="sm"
            ariaLabel="Ranking stat"
            options={RANK_STATS.map((s) => ({ value: s.key, label: s.label }))}
            value={rankKey}
            onChange={setRankKey}
          />
        </div>
        <div>
          <span className={labelCls}>Ratings</span>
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
        <div>
          <span className={labelCls}>Era scope</span>
          <SegmentedControl
            size="sm"
            wrap
            ariaLabel="Era scope"
            options={[
              { value: "all", label: "All time" },
              ...ERAS.map((e) => ({ value: e.key as string, label: e.label })),
            ]}
            value={eraKey}
            onChange={setEraKey}
          />
        </div>
        <span className="pb-2 font-mono text-[11px] text-faded">
          {inDivision.length} men in the division, {ranked.length} in this scope
          {mode === "era" && " · era-adjusted: 50 is the fighter's own era average"}
        </span>
      </div>

      <h2 className="poster-title mt-8 text-2xl text-gold">
        The {division} marks, all time
      </h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {marks.map((m) => (
          <Card key={m.label} className="p-4">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-crimson">
              {m.label}
            </div>
            <div className="tnum poster-title mt-1 text-4xl text-gold">{m.display}</div>
            <button
              onClick={() => onSelect(m.fighter)}
              className="poster-title mt-2 block text-left text-xl text-bone transition-colors duration-fast hover:text-goldbright"
            >
              {m.fighter.name}
            </button>
            <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-faded">
              {m.note}
            </div>
          </Card>
        ))}
      </div>

      <h2 className="poster-title mt-10 text-2xl text-gold">The ranking</h2>
      <div className="mt-3">
        <DataTable
          columns={columns}
          rows={tableRows}
          caption={`The ${division} division ranked by ${rankLabel}. Activate a name to open the fighter profile.`}
          onRowClick={(i) => shown[i] && onSelect(shown[i])}
        />
      </div>
      {ranked.length > 25 && (
        <div className="mt-3">
          <Button variant="ghost" size="sm" onClick={() => setShowAll((s) => !s)}>
            {showAll ? "Show the top 25 only" : `Show all ${ranked.length} in this scope`}
          </Button>
        </div>
      )}
      {ranked.length === 0 && (
        <p className="mt-3 text-sm text-faded">
          No {division} fighters peaked in this era band. Widen the era scope.
        </p>
      )}

      {arcs.length > 1 && (
        <section aria-label="Career spans of the top ranked fighters" className="mt-10">
          <h2 className="poster-title text-2xl text-gold">Career arcs</h2>
          <p className="mt-1 max-w-3xl text-sm leading-relaxed text-faded">
            The top {arcs.length} in this scope, drawn to one scale. The bar is the career, the
            gold tick is the year of the first world title. Long bars at the top of a ranking are
            the rarest thing in the sport: greatness that lasted.
          </p>
          <div className="mt-4 space-y-2 border border-line bg-card p-4">
            {arcs.map((f) => {
              const left = ((f.careerStart - arcMin) / arcSpan) * 100;
              const width = Math.max(1.5, ((f.careerEnd - f.careerStart + 1) / arcSpan) * 100);
              const tick =
                f.firstTitleYear !== null
                  ? ((f.firstTitleYear - arcMin) / arcSpan) * 100
                  : null;
              return (
                <div key={f.name} className="flex items-center gap-3">
                  <button
                    onClick={() => onSelect(f)}
                    className="w-36 shrink-0 truncate text-left text-sm font-semibold text-bone transition-colors duration-fast hover:text-goldbright"
                  >
                    {f.name}
                  </button>
                  <div className="relative h-4 flex-1 bg-track">
                    <div
                      className="absolute top-0 h-4 bg-gold/70"
                      style={{ left: `${left}%`, width: `${width}%` }}
                    />
                    {tick !== null && (
                      <div
                        className="absolute top-[-3px] h-[22px] w-[3px] bg-goldbright"
                        style={{ left: `${tick}%` }}
                        title={`First title ${f.firstTitleYear}`}
                      />
                    )}
                  </div>
                  <span className="tnum hidden w-24 shrink-0 text-right font-mono text-[11px] text-faded sm:block">
                    {f.careerStart} to {f.careerEnd}
                  </span>
                </div>
              );
            })}
            <div className="flex justify-between pt-1 font-mono text-[10px] uppercase tracking-wider text-faded">
              <span>{arcMin}</span>
              <span>{arcMax}</span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
