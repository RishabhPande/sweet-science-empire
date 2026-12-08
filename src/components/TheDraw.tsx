import { useMemo, useState } from "react";
import { DERIVED, FIGHTERS, Fighter, cohortOf } from "../lib/derived";
import { simulate } from "../lib/engine";
import Button from "./ui/Button";
import SegmentedControl from "./ui/SegmentedControl";
import ViewHeader from "./ui/ViewHeader";

/* The Draw (v18): the fantasy matchup you did not have to pick.
   The Simulator waits for two names; the Draw pulls them out of a
   hat instead, under the rule you choose: any two men from the
   century, one division, two different eras, a civil war, legends
   only, or the oldest argument in the gym, orthodox against
   southpaw. The numbers and the story come from the same engine
   the Simulator runs, seeded by the pairing, so a drawn pair tells
   the same story every time it comes out of the hat. */

type DrawMode = "open" | "division" | "cross-era" | "civil-war" | "legends" | "styles";

const MODES: { key: DrawMode; label: string; blurb: string }[] = [
  {
    key: "open",
    label: "Open draw",
    blurb: "Any two men from the whole roster. Weight, era and geography all ignored, which is half the fun.",
  },
  {
    key: "division",
    label: "Same division",
    blurb: "Two men from one weight class, the fair fight the record books never got to make across eras.",
  },
  {
    key: "cross-era",
    label: "Cross era",
    blurb: "Two men whose primes fell in different era bands. The argument every gym has had since 1926.",
  },
  {
    key: "civil-war",
    label: "Civil war",
    blurb: "Two men from the same country. Bragging rights at home are the oldest prize in boxing.",
  },
  {
    key: "legends",
    label: "Legends only",
    blurb: "Both corners drawn from the legends of the roster. No prospects, no journeymen, only names in gold.",
  },
  {
    key: "styles",
    label: "Styles clash",
    blurb: "Orthodox against southpaw. The lead hand argument, settled by the model instead of the bar stool.",
  },
];

const COLOR_A = "#f2495f";
const COLOR_B = "#7fb2d9";

const countryCounts = new Map<string, number>();
for (const f of FIGHTERS) countryCounts.set(f.country, (countryCounts.get(f.country) ?? 0) + 1);

function basePool(mode: DrawMode): Fighter[] {
  switch (mode) {
    case "legends":
      return FIGHTERS.filter((f) => f.status === "legend");
    case "civil-war":
      return FIGHTERS.filter((f) => (countryCounts.get(f.country) ?? 0) >= 2);
    default:
      return FIGHTERS;
  }
}

function partnersFor(a: Fighter, mode: DrawMode): Fighter[] {
  const others = FIGHTERS.filter((f) => f.name !== a.name);
  switch (mode) {
    case "division":
      return others.filter((f) => f.division === a.division);
    case "cross-era":
      return others.filter((f) => cohortOf(f).key !== cohortOf(a).key);
    case "civil-war":
      return others.filter((f) => f.country === a.country);
    case "styles":
      return others.filter((f) => f.stance !== a.stance);
    case "legends":
      return others.filter((f) => f.status === "legend");
    default:
      return others;
  }
}

const pairKey = (a: Fighter, b: Fighter) => [a.name, b.name].sort().join(" vs ");

function pickPair(mode: DrawMode, avoid?: string): { a: Fighter; b: Fighter } {
  const pool = basePool(mode);
  for (let attempt = 0; attempt < 80; attempt++) {
    const a = pool[Math.floor(Math.random() * pool.length)];
    const partners = partnersFor(a, mode);
    if (partners.length === 0) continue;
    const b = partners[Math.floor(Math.random() * partners.length)];
    if (avoid && pairKey(a, b) === avoid && attempt < 60) continue;
    return { a, b };
  }
  const a = pool[0];
  return { a, b: partnersFor(a, mode)[0] ?? FIGHTERS.find((f) => f.name !== a.name)! };
}

function ProbBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between font-mono text-xs">
        <span className="text-faded">{label}</span>
        <span className="font-bold text-bone">{Math.round(value * 100)}%</span>
      </div>
      <div className="stat-bar">
        <div style={{ width: `${value * 100}%`, background: color }} />
      </div>
    </div>
  );
}

export default function TheDraw({
  onSelect,
  onSimulatePair,
}: {
  onSelect: (f: Fighter) => void;
  onSimulatePair: (a: Fighter, b: Fighter) => void;
}) {
  const [mode, setMode] = useState<DrawMode>("open");
  const [pair, setPair] = useState(() => pickPair("open"));
  const [draws, setDraws] = useState(1);

  const { a, b } = pair;
  const result = useMemo(() => simulate(a, b), [a, b]);
  const active = MODES.find((m) => m.key === mode)!;

  const draw = (nextMode: DrawMode) => {
    setPair((p) => pickPair(nextMode, pairKey(p.a, p.b)));
    setDraws((d) => d + 1);
  };

  return (
    <div>
      <ViewHeader
        eyebrow="Play"
        title="The Draw"
        intro="Two names out of a hat, under a rule you set, and the engine calls the fight. For every pairing you would never have thought to pick, and a few you would."
      />
      <div className="border border-crimson/50 bg-crimson/10 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-blood">
        Simulation. A model and a story generator, not a prediction. Nobody knows who wins a fight that never happened.
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <div>
          <span className="mb-1 block font-mono text-label uppercase tracking-widest text-faded">
            The rule
          </span>
          <SegmentedControl
            wrap
            ariaLabel="Draw rule"
            options={MODES.map((m) => ({ value: m.key, label: m.label }))}
            value={mode}
            onChange={(m) => {
              setMode(m);
              draw(m);
            }}
          />
        </div>
        <Button variant="primary" onClick={() => draw(mode)}>
          Draw two names
        </Button>
        <span className="pb-2 font-mono text-[11px] text-faded">
          draw number {draws}
        </span>
      </div>
      <p className="mt-2 max-w-3xl text-[15px] text-bone/85">{active.blurb}</p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {[
          { f: a, color: COLOR_A },
          { f: b, color: COLOR_B },
        ].map(({ f, color }) => {
          const d = DERIVED.get(f.name)!;
          return (
            <div key={f.name} className="border border-line bg-card p-4">
              <div className="poster-title text-xl" style={{ color }}>
                {f.name}
              </div>
              <div className="mt-1 font-mono text-xs text-faded">
                {f.nickname ? `"${f.nickname}" · ` : ""}
                {f.wins}-{f.losses}-{f.draws}, {f.kos} KOs · {f.division} · {f.country} ·{" "}
                {f.stance} · career {f.careerStart}-{f.careerEnd}
              </div>
              <div className="mt-3 grid grid-cols-5 gap-2 text-center font-mono">
                {(
                  [
                    ["Power", d.power],
                    ["Chin", d.chin],
                    ["Ring IQ", d.ringIQ],
                    ["Heart", d.heart],
                    ["Prestige", d.prestige],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k} className="border border-line bg-coal px-0.5 py-1.5">
                    <div className="tnum text-base font-bold text-bone">{v}</div>
                    <div className="text-[10px] uppercase leading-tight tracking-wider text-faded">
                      {k}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3">
                <Button variant="ghost" size="sm" onClick={() => onSelect(f)}>
                  Open profile
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 border border-line bg-coal p-5">
        <h2 className="poster-title text-lg text-gold">The model's numbers</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <ProbBar label={`${a.name} wins`} value={result.probA} color={COLOR_A} />
          <ProbBar label={`${b.name} wins`} value={result.probB} color={COLOR_B} />
          <ProbBar label={`${a.name} by stoppage`} value={result.koProbA} color={COLOR_A} />
          <ProbBar label={`${b.name} by stoppage`} value={result.koProbB} color={COLOR_B} />
        </div>
        <p className="mt-4 border-t border-line pt-3 font-semibold text-goldbright">
          {result.verdict}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => onSimulatePair(a, b)}>
            Round by round in the Simulator
          </Button>
          <Button variant="ghost" onClick={() => draw(mode)}>
            Draw again
          </Button>
        </div>
        <p className="mt-3 font-mono text-[11px] text-faded">
          Same pairing, same story: the simulation is seeded by the two names, so a pair that
          comes out of the hat twice argues the same result twice.
        </p>
      </div>
    </div>
  );
}
