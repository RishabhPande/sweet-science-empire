import { DERIVED, Fighter } from "../lib/derived";

function Bar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-20 shrink-0 font-mono text-[11px] uppercase tracking-wider text-faded">
        {label}
      </div>
      <div className="stat-bar flex-1">
        <div style={{ width: `${value}%`, background: color }} />
      </div>
      <div className="w-8 text-right font-mono text-sm font-bold text-bone">{value}</div>
    </div>
  );
}

export default function FighterCard({
  fighter,
  onClose,
  onSimulate,
}: {
  fighter: Fighter;
  onClose: () => void;
  onSimulate: (f: Fighter) => void;
}) {
  const d = DERIVED.get(fighter.name)!;
  const record = `${fighter.wins}-${fighter.losses}-${fighter.draws}`;
  return (
    <div className="border border-line bg-card p-5 shadow-2xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-gold">
            {fighter.division} · {fighter.country} · {fighter.stance}
          </div>
          <h3 className="poster-title mt-1 text-3xl text-bone">{fighter.name}</h3>
          {fighter.nickname && (
            <div className="mt-0.5 text-sm italic text-faded">"{fighter.nickname}"</div>
          )}
        </div>
        <button
          onClick={onClose}
          className="border border-line px-2 py-1 font-mono text-xs text-faded hover:border-gold hover:text-gold"
          aria-label="Close fighter card"
        >
          X
        </button>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2 text-center">
        {[
          { k: "Record", v: record },
          { k: "KOs", v: String(fighter.kos) },
          { k: "KO rate", v: `${Math.round(d.koRate * 100)}%` },
          { k: "Defenses", v: String(fighter.titleDefenses) },
        ].map((s) => (
          <div key={s.k} className="border border-line bg-coal px-1 py-2">
            <div className="font-mono text-base font-bold text-bone">{s.v}</div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-faded">{s.k}</div>
          </div>
        ))}
      </div>

      <div className="mt-5 space-y-2">
        <Bar label="Power" value={d.power} color="#e02644" />
        <Bar label="Chin" value={d.chin} color="#c9a227" />
        <Bar label="Ring IQ" value={d.ringIQ} color="#7fb2d9" />
        <Bar label="Heart" value={d.heart} color="#e07840" />
        <Bar label="Prestige" value={d.prestige} color="#e8c766" />
      </div>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-faded">
        Derived ratings, 1 to 99. Formulas on the Methodology page.
      </p>

      <dl className="mt-4 space-y-1 text-sm">
        <div className="flex gap-2">
          <dt className="w-24 shrink-0 text-faded">Born</dt>
          <dd>
            {fighter.birthCity}, {fighter.country} · {fighter.born}
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-24 shrink-0 text-faded">Career</dt>
          <dd>
            {fighter.careerStart} to {fighter.careerEnd} · {d.bouts} bouts · {d.longevity} years
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-24 shrink-0 text-faded">First title</dt>
          <dd>{fighter.firstTitleYear ?? "Never held a world title"}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-24 shrink-0 text-faded">Stopped</dt>
          <dd>
            {fighter.koLosses === 0
              ? "Never stopped in his career"
              : `Stopped ${fighter.koLosses} time${fighter.koLosses > 1 ? "s" : ""}`}
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-24 shrink-0 text-faded">Best wins</dt>
          <dd>{fighter.notableWins.join(", ")}</dd>
        </div>
      </dl>

      <button
        onClick={() => onSimulate(fighter)}
        className="mt-5 w-full border border-crimson bg-crimson/15 px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-blood hover:bg-crimson hover:text-white"
      >
        Send to the Simulator
      </button>
    </div>
  );
}
