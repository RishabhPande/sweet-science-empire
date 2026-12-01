import { useMemo, useState } from "react";
import { DERIVED, FIGHTERS, Fighter } from "../lib/derived";
import {
  ROUND_NAMES,
  TournamentMatch,
  methodLabel,
  playBracket,
  seedField,
  seedNumbers,
} from "../lib/tournament";
import ViewHeader from "./ui/ViewHeader";

const DIVISIONS = [
  "Heavyweight",
  "All divisions",
  ...Array.from(new Set(FIGHTERS.map((f) => f.division)))
    .filter((d) => d !== "Heavyweight")
    .sort(),
];

export default function Tournament() {
  const [division, setDivision] = useState("Heavyweight");
  const [pickMode, setPickMode] = useState<"auto" | "custom">("auto");
  const [picks, setPicks] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [bracketSeed, setBracketSeed] = useState(1);
  const [field, setField] = useState<Fighter[] | null>(null);
  const [wildcards, setWildcards] = useState<Set<string>>(new Set());
  const [revealed, setRevealed] = useState(0); // rounds revealed, 0 to 4
  const [selected, setSelected] = useState<TournamentMatch | null>(null);

  const rounds = useMemo(
    () => (field ? playBracket(field, bracketSeed) : null),
    [field, bracketSeed]
  );
  const seeds = useMemo(() => (field ? seedNumbers(field) : new Map<string, number>()), [field]);
  const champion = revealed === 4 && rounds ? rounds[3][0].winner : null;

  const buildField = () => {
    let chosen: Fighter[];
    let wild = new Set<string>();
    if (pickMode === "custom") {
      chosen = FIGHTERS.filter((f) => picks.includes(f.name));
    } else if (division === "All divisions") {
      chosen = [...FIGHTERS];
    } else {
      chosen = FIGHTERS.filter((f) => f.division === division);
      if (chosen.length < 16) {
        const fillers = FIGHTERS.filter((f) => f.division !== division).sort(
          (a, b) => DERIVED.get(b.name)!.prestige - DERIVED.get(a.name)!.prestige
        );
        for (const f of fillers) {
          if (chosen.length >= 16) break;
          chosen.push(f);
          wild.add(f.name);
        }
      }
    }
    setWildcards(wild);
    setField(seedField(chosen));
    setRevealed(0);
    setSelected(null);
  };

  const redraw = () => {
    setBracketSeed((s) => s + 1);
    setRevealed(0);
    setSelected(null);
  };

  const togglePick = (name: string) => {
    setPicks((p) =>
      p.includes(name) ? p.filter((n) => n !== name) : p.length < 16 ? [...p, name] : p
    );
  };

  const pickable = useMemo(
    () =>
      [...FIGHTERS]
        .sort((a, b) => DERIVED.get(b.name)!.prestige - DERIVED.get(a.name)!.prestige)
        .filter((f) => f.name.toLowerCase().includes(query.toLowerCase())),
    [query]
  );

  const btnCls =
    "inline-flex min-h-11 items-center border border-line px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-faded transition-colors duration-fast hover:border-gold hover:text-gold";
  const btnActive =
    "border-gold bg-gold font-bold text-night hover:text-night";

  return (
    <div>
      <ViewHeader
        eyebrow="Play"
        title="The Tournament"
        intro="Sixteen fighters across the century, seeded by Prestige, one ring. Play it round by round or run the whole bracket. Every match is deterministic for its bracket seed: rebuild with the same seed and the same men win the same fights, so you can share a bracket and argue about the identical results."
      />
      <div className="border border-crimson/50 bg-crimson/10 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-blood">
        Simulation. A seeded bracket played by the same model as the Simulator. It settles nothing, and
        it is honest about that.
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="block">
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-faded">Field</span>
          <span className="flex gap-1">
            <button
              onClick={() => setPickMode("auto")}
              className={`${btnCls} ${pickMode === "auto" ? btnActive : ""}`}
            >
              By division
            </button>
            <button
              onClick={() => setPickMode("custom")}
              className={`${btnCls} ${pickMode === "custom" ? btnActive : ""}`}
            >
              Pick my own 16
            </button>
          </span>
        </label>
        {pickMode === "auto" && (
          <label className="block">
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-faded">Division</span>
            <select
              className="min-h-11 border border-line bg-coal px-2 py-1.5 font-mono text-xs text-bone focus:border-gold"
              value={division}
              onChange={(e) => setDivision(e.target.value)}
            >
              {DIVISIONS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
        )}
        <button
          onClick={buildField}
          disabled={pickMode === "custom" && picks.length !== 16}
          className="min-h-11 border border-gold bg-gold px-5 py-2 font-mono text-xs font-bold uppercase tracking-widest text-night transition-colors duration-fast hover:bg-goldbright disabled:cursor-not-allowed disabled:opacity-40"
        >
          Build the bracket
        </button>
        {field && (
          <>
            <button onClick={redraw} className={btnCls}>
              New draw (seed {bracketSeed + 1})
            </button>
            <span className="pb-1.5 font-mono text-[11px] text-faded">
              Bracket seed {bracketSeed}
            </span>
          </>
        )}
      </div>

      {pickMode === "custom" && (
        <div className="mt-3 border border-line bg-coal p-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[11px] uppercase tracking-widest text-gold">
              {picks.length} of 16 picked
            </span>
            <input
              type="text"
              className="min-h-11 border border-line bg-night px-2 py-1.5 font-mono text-xs text-bone focus:border-gold"
              placeholder="Search fighters"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {picks.length > 0 && (
              <button onClick={() => setPicks([])} className={btnCls}>
                Clear picks
              </button>
            )}
          </div>
          <div className="scroll-thin mt-2 grid max-h-56 gap-x-4 overflow-auto md:grid-cols-2 xl:grid-cols-3">
            {pickable.map((f) => (
              <label
                key={f.name}
                className="flex min-h-11 cursor-pointer items-center gap-2 py-1 text-sm transition-colors duration-fast hover:text-gold"
              >
                <input
                  type="checkbox"
                  checked={picks.includes(f.name)}
                  onChange={() => togglePick(f.name)}
                />
                <span className="font-semibold">{f.name}</span>
                <span className="font-mono text-[10px] uppercase text-faded">
                  {f.division} · prestige {DERIVED.get(f.name)!.prestige}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {!field && (
        <div className="mt-6 border border-line bg-card p-5 text-sm text-faded">
          No bracket yet. Pick a division (heavyweight is the default) or choose your own sixteen, then
          build the bracket. Divisions with fewer than sixteen fighters in the dataset are filled out
          with the highest Prestige wildcards from the rest of the roster, marked as wildcards.
        </div>
      )}

      {field && rounds && (
        <div className="mt-6">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setRevealed((r) => Math.min(4, r + 1))}
              disabled={revealed >= 4}
              className="min-h-11 border border-gold bg-gold px-5 py-2 font-mono text-xs font-bold uppercase tracking-widest text-night transition-colors duration-fast hover:bg-goldbright disabled:cursor-not-allowed disabled:opacity-40"
            >
              {revealed === 0
                ? "Play the round of 16"
                : revealed < 4
                  ? `Play the ${ROUND_NAMES[revealed].toLowerCase()}`
                  : "Tournament complete"}
            </button>
            <button
              onClick={() => setRevealed(4)}
              disabled={revealed >= 4}
              className={`${btnCls} py-2`}
            >
              Play the whole tournament
            </button>
          </div>

          {champion && (
            <div className="mt-5 border-2 border-gold bg-gold/10 p-6 text-center">
              <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold">
                Simulated champion · bracket seed {bracketSeed}
              </div>
              <div className="poster-title mt-2 text-4xl text-goldbright md:text-5xl">
                {champion.name}
              </div>
              <div className="mt-2 font-mono text-xs text-faded">
                {champion.division} · {champion.wins}-{champion.losses}-{champion.draws} · career{" "}
                {champion.careerStart} to {champion.careerEnd} · won the final by{" "}
                {methodLabel(rounds[3][0]).toLowerCase()} over {rounds[3][0].loser.name}
              </div>
              <p className="mx-auto mt-2 max-w-xl text-sm text-bone/85">
                A simulation, not a verdict. Run a new draw and a different man may well lift the crown:
                that is the argument the bracket exists to start.
              </p>
            </div>
          )}

          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {rounds.map((matches, r) => (
              <div key={r}>
                <h4 className="poster-title text-lg text-gold">{ROUND_NAMES[r]}</h4>
                <div className="mt-2 space-y-2">
                  {r < revealed
                    ? matches.map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setSelected(m)}
                          className={`block w-full border p-3 text-left ${
                            selected?.id === m.id
                              ? "border-gold bg-card"
                              : "border-line bg-card hover:border-gold"
                          }`}
                        >
                          {[m.a, m.b].map((f) => {
                            const won = f.name === m.winner.name;
                            return (
                              <div
                                key={f.name}
                                className={`flex items-baseline justify-between gap-2 py-0.5 ${
                                  won ? "font-bold text-goldbright" : "text-faded"
                                }`}
                              >
                                <span className="text-sm">
                                  <span className="mr-1.5 font-mono text-[10px] text-crimson">
                                    {seeds.get(f.name)}
                                  </span>
                                  {f.name}
                                  {wildcards.has(f.name) && (
                                    <span className="ml-1 font-mono text-[9px] uppercase text-faded">
                                      wildcard
                                    </span>
                                  )}
                                </span>
                                {won && (
                                  <span className="font-mono text-[10px] uppercase text-gold">
                                    {m.sim.method === "stoppage"
                                      ? `Stoppage R${m.sim.koRound}`
                                      : "Decision"}
                                  </span>
                                )}
                              </div>
                            );
                          })}
                          <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-faded">
                            Click for the round by round story
                          </div>
                        </button>
                      ))
                    : matches.map((m, mi) =>
                        r === revealed ? (
                          <div key={m.id} className="border border-line bg-coal p-3 opacity-70">
                            {[m.a, m.b].map((f) => (
                              <div key={f.name} className="py-0.5 text-sm text-bone/80">
                                <span className="mr-1.5 font-mono text-[10px] text-crimson">
                                  {seeds.get(f.name)}
                                </span>
                                {f.name}
                                {wildcards.has(f.name) && (
                                  <span className="ml-1 font-mono text-[9px] uppercase text-faded">
                                    wildcard
                                  </span>
                                )}
                              </div>
                            ))}
                            <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-faded">
                              Not yet played
                            </div>
                          </div>
                        ) : (
                          <div key={m.id} className="border border-line bg-coal p-3 opacity-50">
                            {[0, 1].map((side) => (
                              <div key={side} className="py-0.5 text-sm text-faded">
                                Winner of {ROUND_NAMES[r - 1].toLowerCase()} match{" "}
                                {mi * 2 + side + 1}
                              </div>
                            ))}
                            <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-faded">
                              To be decided
                            </div>
                          </div>
                        )
                      )}
                </div>
              </div>
            ))}
          </div>

          {selected && (
            <div className="mt-5 border border-line bg-coal p-5">
              <h4 className="poster-title text-lg text-gold">
                {selected.a.name} vs {selected.b.name}
              </h4>
              <div className="mt-1 font-mono text-xs text-faded">
                {ROUND_NAMES[selected.round]} · simulation · {selected.winner.name} wins by{" "}
                {methodLabel(selected).toLowerCase()} · win probability{" "}
                {Math.round(
                  (selected.winner.name === selected.a.name
                    ? selected.sim.probA
                    : selected.sim.probB) * 100
                )}
                %
              </div>
              <div className="mt-3 space-y-2 text-[15px] leading-relaxed text-bone/90">
                {selected.sim.rounds.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
              <p className="mt-4 border-t border-line pt-3 font-semibold text-goldbright">
                {selected.sim.verdict}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
