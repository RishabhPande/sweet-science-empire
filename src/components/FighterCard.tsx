import { useState } from "react";
import {
  Bout,
  CAREER_FACT_COUNT,
  DERIVED,
  Fighter,
  RatingMode,
  boutsFor,
  cardPhotoFor,
  cohortOf,
  funFactsFor,
  ratingsFor,
} from "../lib/derived";
import FactBadge from "./FactBadge";
import { PhotoCredit } from "./Photo";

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

const METHOD_LABEL: Record<string, string> = {
  KO: "Knockout",
  TKO: "Stoppage",
  RTD: "Corner retirement",
  DQ: "Disqualification",
  UD: "Unanimous decision",
  SD: "Split decision",
  MD: "Majority decision",
  PTS: "Points decision",
};

function boutMethod(b: Bout): string {
  if (!b.method) return "";
  const label = METHOD_LABEL[b.method] ?? b.method;
  if (b.method === "KO" || b.method === "TKO" || b.method === "RTD") {
    return b.rounds ? `${label}, round ${b.rounds}` : label;
  }
  return b.rounds ? `${label}, ${b.rounds} rounds` : label;
}

const RESULT_STYLE: Record<Bout["result"], string> = {
  W: "border-gold text-goldbright",
  L: "border-crimson text-blood",
  D: "border-line text-faded",
};

export default function FighterCard({
  fighter,
  onClose,
  onSimulate,
  onOpenProfile,
}: {
  fighter: Fighter;
  onClose: () => void;
  onSimulate: (f: Fighter) => void;
  onOpenProfile?: (f: Fighter) => void;
}) {
  const [mode, setMode] = useState<RatingMode>("raw");
  const d = DERIVED.get(fighter.name)!;
  const r = ratingsFor(fighter.name, mode);
  const cohort = cohortOf(fighter);
  const timeline = boutsFor(fighter.name);
  const funFacts = funFactsFor(fighter.name);
  const photo = cardPhotoFor(fighter.name);
  const record = `${fighter.wins}-${fighter.losses}-${fighter.draws}`;
  return (
    <div className="border border-line bg-card p-5 shadow-2xl">
      {photo && (
        <figure className="-mx-5 -mt-5 mb-4 border-b border-line">
          <img
            src={photo.image}
            alt={`${photo.title}. ${photo.caption}`}
            loading="lazy"
            width={photo.width}
            height={photo.height}
            className="photo-duotone h-48 w-full object-cover object-top"
          />
          <PhotoCredit image={photo} />
        </figure>
      )}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-widest text-gold">
            {fighter.division} · {fighter.country} · {fighter.stance}
          </div>
          <h3 className="poster-title mt-1 text-3xl text-bone">
            {fighter.name}
            <FactBadge name={fighter.name} />
          </h3>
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

      <div className="mt-5 flex items-center justify-between">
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
        <span className="font-mono text-[10px] uppercase tracking-wider text-faded">
          Overall {r.overall}
        </span>
      </div>
      <div className="mt-2 space-y-2">
        <Bar label="Power" value={r.power} color="#e02644" />
        <Bar label="Chin" value={r.chin} color="#c9a227" />
        <Bar label="Ring IQ" value={r.ringIQ} color="#7fb2d9" />
        <Bar label="Heart" value={r.heart} color="#e07840" />
        <Bar label="Prestige" value={r.prestige} color="#e8c766" />
      </div>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-faded">
        {mode === "raw"
          ? "Derived ratings, 1 to 99. Formulas on the Methodology page."
          : `Era-adjusted: scored against the ${cohort.label} cohort (${cohort.from} to ${cohort.to}). 50 is that era's average.`}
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

      {timeline && (
        <div className="mt-5 border-t border-line pt-4">
          <h4 className="poster-title text-base text-gold">Career timeline</h4>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-faded">
            Key bouts only, not the complete record
          </p>
          <ol className="mt-2 space-y-1.5">
            {timeline.map((b, i) => (
              <li key={i} className="flex items-baseline gap-2 text-sm">
                <span className="w-10 shrink-0 font-mono text-xs font-bold text-faded">
                  {b.year}
                </span>
                <span
                  className={`w-5 shrink-0 border px-0.5 text-center font-mono text-[10px] font-bold ${RESULT_STYLE[b.result]}`}
                >
                  {b.result}
                </span>
                <span className="min-w-0">
                  <span className="font-semibold text-bone">{b.opponent}</span>
                  {boutMethod(b) && <span className="text-faded"> · {boutMethod(b)}</span>}
                  {b.note && <span className="block text-xs italic text-faded">{b.note}</span>}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {funFacts && (
        <div className="mt-5 border-t border-line pt-4">
          <h4 className="poster-title text-base text-gold">Fun facts</h4>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-faded">
            The career first, then the stories fans trade
          </p>
          <div className="mt-3">
            <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-goldbright">
              Career
            </div>
            <ul className="mt-1.5 space-y-1.5">
              {funFacts.slice(0, CAREER_FACT_COUNT).map((fact, i) => (
                <li key={i} className="flex gap-2 text-sm leading-relaxed text-bone">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-4">
            <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-faded">
              Did you know
            </div>
            <ul className="mt-1.5 space-y-1.5">
              {funFacts.slice(CAREER_FACT_COUNT).map((fact, i) => (
                <li key={i} className="flex gap-2 text-sm leading-relaxed text-bone/85">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-crimson" />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {onOpenProfile && (
        <button
          onClick={() => onOpenProfile(fighter)}
          className="mt-5 w-full border border-gold bg-gold/15 px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-goldbright transition-colors hover:bg-gold hover:text-night"
        >
          Full profile: quotes, fights, rooms
        </button>
      )}

      <button
        onClick={() => onSimulate(fighter)}
        className="mt-3 w-full border border-crimson bg-crimson/15 px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-blood transition-colors hover:bg-crimson hover:text-white"
      >
        Send to the Simulator
      </button>
    </div>
  );
}
