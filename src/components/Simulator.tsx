import { useMemo, useState } from "react";
import { DERIVED, FIGHTERS, Fighter } from "../lib/derived";
import { simulate } from "../lib/engine";

function FighterPick({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (name: string) => void;
}) {
  return (
    <label className="block flex-1">
      <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-faded">{label}</span>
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

export default function Simulator({ preset }: { preset: { a: Fighter; b: Fighter | null } | null }) {
  const [aName, setAName] = useState(preset?.a.name ?? "Muhammad Ali");
  const [bName, setBName] = useState(preset?.b?.name ?? "Mike Tyson");
  const [ran, setRan] = useState(0);

  const a = FIGHTERS.find((f) => f.name === aName) ?? FIGHTERS[0];
  const b = FIGHTERS.find((f) => f.name === bName) ?? FIGHTERS[1];
  const result = useMemo(() => (ran > 0 ? simulate(a, b) : null), [a, b, ran]);
  const da = DERIVED.get(a.name)!;
  const db = DERIVED.get(b.name)!;

  return (
    <div>
      <div className="border border-crimson/50 bg-crimson/10 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-blood">
        Simulation. A model and a story generator, not a prediction. Nobody knows who wins a fight that never happened.
      </div>

      <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end">
        <FighterPick label="Fighter one" value={aName} onChange={setAName} />
        <div className="poster-title pb-1 text-center text-2xl text-gold">vs</div>
        <FighterPick label="Fighter two" value={bName} onChange={setBName} />
        <button
          onClick={() => setRan((r) => r + 1)}
          className="border border-gold bg-gold px-6 py-2.5 font-mono text-sm font-bold uppercase tracking-widest text-night hover:bg-goldbright"
        >
          Ring the bell
        </button>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {[
          { f: a, d: da, color: "#e02644" },
          { f: b, d: db, color: "#7fb2d9" },
        ].map(({ f, d, color }) => (
          <div key={f.name} className="border border-line bg-card p-4">
            <div className="poster-title text-xl" style={{ color }}>
              {f.name}
            </div>
            <div className="mt-1 font-mono text-xs text-faded">
              {f.wins}-{f.losses}-{f.draws}, {f.kos} KOs · {f.division} · career {f.careerStart}-{f.careerEnd}
            </div>
            <div className="mt-3 grid grid-cols-5 gap-2 text-center font-mono">
              {(
                [
                  ["PWR", d.power],
                  ["CHN", d.chin],
                  ["IQ", d.ringIQ],
                  ["HRT", d.heart],
                  ["PRS", d.prestige],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="border border-line bg-coal py-1.5">
                  <div className="text-base font-bold text-bone">{v}</div>
                  <div className="text-[9px] tracking-widest text-faded">{k}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {result && (
        <div className="mt-5 border border-line bg-coal p-5">
          <h4 className="poster-title text-lg text-gold">The model's numbers</h4>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            <ProbBar label={`${a.name} wins`} value={result.probA} color="#e02644" />
            <ProbBar label={`${b.name} wins`} value={result.probB} color="#7fb2d9" />
            <ProbBar label={`${a.name} by stoppage`} value={result.koProbA} color="#e02644" />
            <ProbBar label={`${b.name} by stoppage`} value={result.koProbB} color="#7fb2d9" />
          </div>
          <h4 className="poster-title mt-6 text-lg text-gold">Round by round</h4>
          <div className="mt-2 space-y-2 text-[15px] leading-relaxed text-bone/90">
            {result.rounds.map((r, i) => (
              <p key={i}>{r}</p>
            ))}
          </div>
          <p className="mt-4 border-t border-line pt-3 font-semibold text-goldbright">{result.verdict}</p>
          <p className="mt-1 font-mono text-[11px] text-faded">
            Same pairing, same story: the simulation is seeded by the two names so fans can argue about the same result.
          </p>
        </div>
      )}
    </div>
  );
}
