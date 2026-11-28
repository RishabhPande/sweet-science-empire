import { useMemo, useState } from "react";
import {
  Bout,
  DERIVED,
  FIGHTERS,
  Fighter,
  RatingMode,
  RatingSet,
  boutsFor,
  cohortOf,
  ratingsFor,
} from "../lib/derived";

const COLOR_A = "#e02644";
const COLOR_B = "#7fb2d9";

const AXES: { key: keyof RatingSet; label: string }[] = [
  { key: "power", label: "Power" },
  { key: "chin", label: "Chin" },
  { key: "ringIQ", label: "Ring IQ" },
  { key: "heart", label: "Heart" },
  { key: "prestige", label: "Prestige" },
  { key: "overall", label: "Overall" },
];

function FighterPick({
  label,
  value,
  onChange,
  color,
}: {
  label: string;
  value: string;
  onChange: (name: string) => void;
  color: string;
}) {
  return (
    <label className="block flex-1">
      <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest" style={{ color }}>
        {label}
      </span>
      <select
        className="w-full border border-line bg-coal px-3 py-2 font-body text-base text-bone focus:border-gold"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {FIGHTERS.map((f) => (
          <option key={f.name} value={f.name}>
            {f.name} ({f.division})
          </option>
        ))}
      </select>
    </label>
  );
}

function Radar({ a, b, ra, rb }: { a: Fighter; b: Fighter; ra: RatingSet; rb: RatingSet }) {
  const size = 340;
  const cx = size / 2;
  const cy = size / 2;
  const R = 118;
  const point = (i: number, v: number) => {
    const ang = (Math.PI * 2 * i) / AXES.length - Math.PI / 2;
    const r = (v / 99) * R;
    return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)] as const;
  };
  const poly = (r: RatingSet) =>
    AXES.map((ax, i) => point(i, r[ax.key]).join(",")).join(" ");
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto block h-auto w-full max-w-[380px]" role="img" aria-label="Radar chart comparing two fighters">
      {[0.25, 0.5, 0.75, 1].map((frac) => (
        <polygon
          key={frac}
          points={AXES.map((_, i) => {
            const ang = (Math.PI * 2 * i) / AXES.length - Math.PI / 2;
            return [cx + R * frac * Math.cos(ang), cy + R * frac * Math.sin(ang)].join(",");
          }).join(" ")}
          fill="none"
          stroke="#2c2620"
          strokeWidth="1"
        />
      ))}
      {AXES.map((ax, i) => {
        const [x, y] = point(i, 99);
        const [lx, ly] = point(i, 122);
        return (
          <g key={ax.key}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke="#2c2620" strokeWidth="1" />
            <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fill="#a79c8a" fontSize="11" fontFamily="JetBrains Mono, monospace">
              {ax.label}
            </text>
          </g>
        );
      })}
      <polygon points={poly(rb)} fill={COLOR_B} fillOpacity="0.22" stroke={COLOR_B} strokeWidth="2" />
      <polygon points={poly(ra)} fill={COLOR_A} fillOpacity="0.22" stroke={COLOR_A} strokeWidth="2" />
      <text x={cx} y={size - 6} textAnchor="middle" fill="#a79c8a" fontSize="10" fontFamily="JetBrains Mono, monospace">
        <tspan fill={COLOR_A}>{a.name}</tspan>
        <tspan fill="#a79c8a"> vs </tspan>
        <tspan fill={COLOR_B}>{b.name}</tspan>
      </text>
    </svg>
  );
}

interface MergedBout {
  year: number;
  who: "a" | "b";
  bout: Bout;
}

const RESULT_STYLE: Record<Bout["result"], string> = {
  W: "border-gold text-goldbright",
  L: "border-crimson text-blood",
  D: "border-line text-faded",
};

export default function Compare({
  onSimulatePair,
}: {
  onSimulatePair: (a: Fighter, b: Fighter) => void;
}) {
  const [aName, setAName] = useState("Muhammad Ali");
  const [bName, setBName] = useState("Joe Louis");
  const [mode, setMode] = useState<RatingMode>("raw");

  const a = FIGHTERS.find((f) => f.name === aName) ?? FIGHTERS[0];
  const b = FIGHTERS.find((f) => f.name === bName) ?? FIGHTERS[1];
  const ra = ratingsFor(a.name, mode);
  const rb = ratingsFor(b.name, mode);
  const da = DERIVED.get(a.name)!;
  const db = DERIVED.get(b.name)!;

  const verdict = useMemo(() => {
    let aWins = 0;
    let bWins = 0;
    let ties = 0;
    for (const ax of AXES) {
      if (ra[ax.key] > rb[ax.key]) aWins++;
      else if (rb[ax.key] > ra[ax.key]) bWins++;
      else ties++;
    }
    return { aWins, bWins, ties };
  }, [ra, rb]);

  const timelineA = boutsFor(a.name);
  const timelineB = boutsFor(b.name);
  const merged: MergedBout[] = useMemo(() => {
    if (!timelineA || !timelineB) return [];
    return [
      ...timelineA.map((bout) => ({ year: bout.year, who: "a" as const, bout })),
      ...timelineB.map((bout) => ({ year: bout.year, who: "b" as const, bout })),
    ].sort((x, y) => x.year - y.year);
  }, [timelineA, timelineB]);

  const rows: { label: string; va: string; vb: string }[] = [
    { label: "Record", va: `${a.wins}-${a.losses}-${a.draws}`, vb: `${b.wins}-${b.losses}-${b.draws}` },
    { label: "Knockouts", va: String(a.kos), vb: String(b.kos) },
    { label: "KO rate", va: `${Math.round(da.koRate * 100)}% of wins`, vb: `${Math.round(db.koRate * 100)}% of wins` },
    { label: "Title defenses", va: String(a.titleDefenses), vb: String(b.titleDefenses) },
    { label: "Total bouts", va: String(da.bouts), vb: String(db.bouts) },
    { label: "Win rate", va: `${Math.round(da.winRate * 100)}%`, vb: `${Math.round(db.winRate * 100)}%` },
    { label: "Stance", va: a.stance, vb: b.stance },
    { label: "Division", va: a.division, vb: b.division },
    {
      label: "Era",
      va: `${cohortOf(a).label} (${cohortOf(a).from} to ${cohortOf(a).to})`,
      vb: `${cohortOf(b).label} (${cohortOf(b).from} to ${cohortOf(b).to})`,
    },
    { label: "Country", va: a.country, vb: b.country },
    { label: "Career", va: `${a.careerStart} to ${a.careerEnd}`, vb: `${b.careerStart} to ${b.careerEnd}` },
    {
      label: "First title",
      va: a.firstTitleYear ? String(a.firstTitleYear) : "Never held one",
      vb: b.firstTitleYear ? String(b.firstTitleYear) : "Never held one",
    },
    {
      label: "Resume (derived)",
      va: String(ra.resume),
      vb: String(rb.resume),
    },
  ];

  return (
    <div>
      <p className="max-w-3xl text-[15px] text-bone/85">
        Any two fighters in the dataset, side by side: the six ratings as a radar chart, the recorded
        numbers as a table, and, when both men carry a career timeline, the two careers interleaved year
        by year. Ratings follow the same Raw and Era-adjusted toggle as the fighter cards.
      </p>

      <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end">
        <FighterPick label="Fighter one" value={aName} onChange={setAName} color={COLOR_A} />
        <div className="poster-title pb-1 text-center text-2xl text-gold">vs</div>
        <FighterPick label="Fighter two" value={bName} onChange={setBName} color={COLOR_B} />
        <div className="flex gap-1 pb-0.5">
          {(
            [
              ["raw", "Raw"],
              ["era", "Era-adjusted"],
            ] as [RatingMode, string][]
          ).map(([m, label]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`border px-3 py-2 font-mono text-[11px] uppercase tracking-wider ${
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

      <div className="mt-4 border border-line bg-coal px-4 py-3">
        <p className="text-[15px] text-bone/90">
          On {mode === "era" ? "era-adjusted" : "raw"} ratings,{" "}
          <span className="font-semibold" style={{ color: COLOR_A }}>{a.name}</span> leads in{" "}
          {verdict.aWins} of the six categories and{" "}
          <span className="font-semibold" style={{ color: COLOR_B }}>{b.name}</span> leads in{" "}
          {verdict.bWins}
          {verdict.ties > 0 ? `, with ${verdict.ties} tied` : ""}. Overall: {a.name} {ra.overall},{" "}
          {b.name} {rb.overall}.
        </p>
        <div className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
          {AXES.map((ax) => (
            <div key={ax.key} className="flex items-baseline justify-between border-b border-line/60 py-1 font-mono text-xs">
              <span className="uppercase tracking-wider text-faded">{ax.label}</span>
              <span>
                <span style={{ color: COLOR_A }} className="font-bold">{ra[ax.key]}</span>
                <span className="text-faded"> : </span>
                <span style={{ color: COLOR_B }} className="font-bold">{rb[ax.key]}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="border border-line bg-card p-4">
          <Radar a={a} b={b} ra={ra} rb={rb} />
          <p className="mt-1 text-center font-mono text-[10px] uppercase tracking-wider text-faded">
            {mode === "era" ? "Era-adjusted ratings: 50 is each man's era average" : "Raw derived ratings, 1 to 99"}
          </p>
        </div>

        <div className="border border-line bg-card p-4">
          <h4 className="poster-title text-lg text-gold">The recorded numbers</h4>
          <table className="mt-2 w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left font-mono text-[11px] uppercase tracking-wider">
                <th className="py-1.5 pr-2 text-faded">Stat</th>
                <th className="py-1.5 pr-2" style={{ color: COLOR_A }}>{a.name}</th>
                <th className="py-1.5" style={{ color: COLOR_B }}>{b.name}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-line/60">
                  <td className="py-1.5 pr-2 font-mono text-[11px] uppercase tracking-wider text-faded">{r.label}</td>
                  <td className="py-1.5 pr-2 font-semibold text-bone">{r.va}</td>
                  <td className="py-1.5 font-semibold text-bone">{r.vb}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button
            onClick={() => onSimulatePair(a, b)}
            className="mt-4 w-full border border-crimson bg-crimson/15 px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-blood hover:bg-crimson hover:text-white"
          >
            Simulate this fight
          </button>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-faded">
            Opens the Simulator with this pairing set. The simulation is a model, not a prediction.
          </p>
        </div>
      </div>

      {timelineA && timelineB ? (
        <div className="mt-4 border border-line bg-card p-4">
          <h4 className="poster-title text-lg text-gold">Two careers, interleaved</h4>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-faded">
            Key bouts only, from each man's career timeline, merged by year
          </p>
          <ol className="mt-3 space-y-1.5">
            {merged.map((m, i) => {
              const f = m.who === "a" ? a : b;
              const color = m.who === "a" ? COLOR_A : COLOR_B;
              return (
                <li key={i} className="flex items-baseline gap-2 text-sm">
                  <span className="w-10 shrink-0 font-mono text-xs font-bold text-faded">{m.year}</span>
                  <span
                    className={`w-5 shrink-0 border px-0.5 text-center font-mono text-[10px] font-bold ${RESULT_STYLE[m.bout.result]}`}
                  >
                    {m.bout.result}
                  </span>
                  <span className="min-w-0">
                    <span className="font-semibold" style={{ color }}>{f.name}</span>
                    <span className="text-bone/85"> vs {m.bout.opponent}</span>
                    {m.bout.method && (
                      <span className="text-faded">
                        {" "}· {m.bout.method}
                        {m.bout.rounds ? `, round ${m.bout.rounds}` : ""}
                      </span>
                    )}
                    {m.bout.note && <span className="block text-xs italic text-faded">{m.bout.note}</span>}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      ) : (
        <div className="mt-4 border border-line bg-card p-4">
          <h4 className="poster-title text-lg text-gold">Two careers, interleaved</h4>
          <p className="mt-1 text-sm text-faded">
            {!timelineA && !timelineB
              ? `Neither ${a.name} nor ${b.name} carries a career timeline yet. Timelines cover the fifty fighters given them in v2.`
              : `${timelineA ? b.name : a.name} does not carry a career timeline yet, so the two careers cannot be interleaved. Timelines cover the fifty fighters given them in v2; ${timelineA ? a.name : b.name} has one on his fighter card.`}
          </p>
        </div>
      )}
    </div>
  );
}
