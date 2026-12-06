import { DERIVED, Fighter, immortalBoxers, legendaryFights } from "../lib/derived";
import FactBadge from "./FactBadge";

export default function Wonders({ onSelect }: { onSelect: (f: Fighter) => void }) {
  const boxers = immortalBoxers();
  const fights = legendaryFights();
  return (
    <div>
      <h1 className="sr-only">Wonders</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="poster-title text-2xl text-gold">Seven immortal boxers</h2>
          <p className="mt-1 text-sm text-faded">
            The rule: the seven highest Prestige ratings among fighters with at least 9 career title defenses,
            or an unbeaten record of 20 or more fights. No voting, no nostalgia points. The formula picks them.
          </p>
          <ol className="mt-4 space-y-3">
            {boxers.map((f, i) => {
              const d = DERIVED.get(f.name)!;
              return (
                <li key={f.name}>
                  <button
                    onClick={() => onSelect(f)}
                    className="flex w-full items-center gap-4 border border-line bg-card p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-gold hover:shadow-[0_12px_28px_rgba(0,0,0,0.4)]"
                  >
                    <span className="poster-title text-3xl text-crimson">{i + 1}</span>
                    <span>
                      <span className="block text-lg font-bold">
                        {f.name}
                        <FactBadge name={f.name} />
                      </span>
                      <span className="block font-mono text-xs text-faded">
                        {f.wins}-{f.losses}-{f.draws}, {f.kos} KOs · {f.titleDefenses} title defenses ·{" "}
                        {f.division} · prestige {d.prestige}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>

        <section>
          <h2 className="poster-title text-2xl text-gold">Seven legendary fights</h2>
          <p className="mt-1 text-sm text-faded">
            The rule: the seven highest significance scores in the fights table. Significance is an editorial
            score, stated openly: cultural weight, what was at stake, and whether people still argue about it.
          </p>
          <ol className="mt-4 space-y-3">
            {fights.map((f, i) => (
              <li key={f.name} className="border border-line bg-card p-4">
                <div className="flex items-center gap-4">
                  <span className="poster-title text-3xl text-crimson">{i + 1}</span>
                  <div>
                    <div className="text-lg font-bold">{f.name}</div>
                    <div className="font-mono text-xs text-faded">
                      {f.year} · {f.venue}, {f.city}, {f.country} · significance {f.significance}
                    </div>
                  </div>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-bone/85">{f.result}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
