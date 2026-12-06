import { useMemo, useState } from "react";
import { DERIVED, FIGHTERS, Fighter, GYMS, byName } from "../lib/derived";
import { SimResult, simulateSeeded } from "../lib/engine";

/* Weight classes, heaviest first, matching the order the validator   */
/* uses. The gap between two fighters' classes is what the warning    */
/* counts.                                                            */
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

const classGap = (a: Fighter, b: Fighter) =>
  Math.abs(
    DIVISION_ORDER.indexOf(a.division) - DIVISION_ORDER.indexOf(b.division)
  );

interface Slot {
  a: string;
  b: string;
}

interface CardResult {
  slot: number; // 0 is the main event
  a: Fighter;
  b: Fighter;
  sim: SimResult;
}

const SLOT_LABELS = [
  "Main event",
  "Co-main event",
  "Undercard bout 3",
  "Undercard bout 4",
  "Undercard bout 5",
  "Undercard bout 6",
];

const emptySlots = (): Slot[] =>
  Array.from({ length: 6 }, () => ({ a: "", b: "" }));

function FighterSelect({
  label,
  value,
  exclude,
  onChange,
}: {
  label: string;
  value: string;
  exclude: string;
  onChange: (name: string) => void;
}) {
  return (
    <label className="block flex-1">
      <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-faded">
        {label}
      </span>
      <select
        className="min-h-11 w-full border border-line bg-coal px-2 py-2 font-body text-sm text-bone focus:border-gold"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">Pick a fighter</option>
        {FIGHTERS.map((f) => (
          <option key={f.name} value={f.name} disabled={f.name === exclude}>
            {f.name} ({f.division})
          </option>
        ))}
      </select>
    </label>
  );
}

const simMethod = (sim: SimResult) =>
  sim.method === "stoppage" ? `Stoppage, round ${sim.koRound}` : "Decision, 12 rounds";

export default function DreamCard() {
  const [slots, setSlots] = useState<Slot[]>(emptySlots);
  const [cardName, setCardName] = useState("");
  const [venue, setVenue] = useState("");
  const [results, setResults] = useState<CardResult[] | null>(null);

  const setSlot = (i: number, patch: Partial<Slot>) => {
    setSlots((s) => s.map((slot, j) => (j === i ? { ...slot, ...patch } : slot)));
    setResults(null);
  };

  const slotState = (slot: Slot) => {
    const started = slot.a !== "" || slot.b !== "";
    const complete = slot.a !== "" && slot.b !== "";
    const same = complete && slot.a === slot.b;
    const fa = complete ? byName(slot.a) : undefined;
    const fb = complete ? byName(slot.b) : undefined;
    const gap = fa && fb ? classGap(fa, fb) : 0;
    return { started, complete, same, fa, fb, gap };
  };

  const states = slots.map(slotState);
  const canRun =
    states[0].complete &&
    !states[0].same &&
    states.every((s) => !s.started || (s.complete && !s.same));

  const seedBase = useMemo(
    () =>
      [
        cardName.trim() || "untitled card",
        venue || "no venue",
        ...slots.map((s) => `${s.a} vs ${s.b}`),
      ].join("|"),
    [cardName, venue, slots]
  );

  const runCard = () => {
    const out: CardResult[] = [];
    states.forEach((s, i) => {
      if (!s.complete || !s.fa || !s.fb) return;
      const sim = simulateSeeded(
        s.fa,
        s.fb,
        `sse-dreamcard:${seedBase}:fight${i + 1}:${s.fa.name} vs ${s.fb.name}`
      );
      out.push({ slot: i, a: s.fa, b: s.fb, sim });
    });
    setResults(out);
  };

  const venueGym = GYMS.find((g) => g.name === venue);
  const mainResult = results?.find((r) => r.slot === 0);
  const upsets = (results ?? []).filter((r) => {
    const loser = r.sim.winner === r.a.name ? r.b : r.a;
    return DERIVED.get(r.sim.winner)!.prestige < DERIVED.get(loser.name)!.prestige;
  });
  // Running order for the report: deepest undercard first, main event last.
  const reportOrder = results ? [...results].sort((x, y) => y.slot - x.slot) : [];

  const btnCls =
    "inline-flex min-h-11 items-center border border-line px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-faded hover:border-gold hover:text-gold";

  return (
    <div>
      <h1 className="sr-only">Dream Card</h1>
      <div className="border border-crimson/50 bg-crimson/10 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-blood">
        Simulation. Every bout is played by the same model as the Simulator, seeded by the card
        itself, so the same card always produces the same night.
      </div>

      {!results && (
        <>
          <p className="mt-4 max-w-3xl text-[15px] text-bone/85">
            Book a night of fights across the century: a main event and up to five more bouts under
            it, any era against any era. Name the card, pick a room if you like, and press Fight
            Night. The matchmaker will warn you about weight mismatches but, like every matchmaker
            in history, he will not stop you.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <label className="block min-w-64 flex-1">
              <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-faded">
                Card name (optional)
              </span>
              <input
                type="text"
                className="min-h-11 w-full border border-line bg-coal px-3 py-2 font-body text-base text-bone focus:border-gold"
                placeholder="e.g. The Century Card"
                value={cardName}
                onChange={(e) => {
                  setCardName(e.target.value);
                  setResults(null);
                }}
              />
            </label>
            <label className="block min-w-64 flex-1">
              <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-faded">
                Venue (optional)
              </span>
              <select
                className="min-h-11 w-full border border-line bg-coal px-3 py-2 font-body text-base text-bone focus:border-gold"
                value={venue}
                onChange={(e) => {
                  setVenue(e.target.value);
                  setResults(null);
                }}
              >
                <option value="">No venue set</option>
                {[...GYMS]
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((g) => (
                    <option key={g.name} value={g.name}>
                      {g.name} ({g.city}, {g.country})
                    </option>
                  ))}
              </select>
            </label>
          </div>

          <div className="mt-5 space-y-3">
            {slots.map((slot, i) => {
              const s = states[i];
              return (
                <div
                  key={i}
                    className={`border p-4 ${i === 0 ? "border-gold/60 bg-card" : "border-line bg-card"}`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="poster-title text-base text-gold">
                      {SLOT_LABELS[i]}
                      {i === 0 && (
                        <span className="ml-2 font-mono text-[10px] uppercase tracking-widest text-crimson">
                          Fight 1
                        </span>
                      )}
                    </h3>
                    {s.started && (
                      <button
                        onClick={() => setSlot(i, { a: "", b: "" })}
                        className="font-mono text-[11px] text-faded hover:text-gold"
                      >
                        clear bout
                      </button>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap items-end gap-3">
                    <FighterSelect
                      label="First corner"
                      value={slot.a}
                      exclude={slot.b}
                      onChange={(name) => setSlot(i, { a: name })}
                    />
                    <span className="pb-2 font-mono text-xs uppercase text-crimson">vs</span>
                    <FighterSelect
                      label="Second corner"
                      value={slot.b}
                      exclude={slot.a}
                      onChange={(name) => setSlot(i, { b: name })}
                    />
                    <button
                      onClick={() => setSlot(i, { a: slot.b, b: slot.a })}
                      disabled={!s.complete}
                      className={`${btnCls} mb-0.5 disabled:cursor-not-allowed disabled:opacity-40`}
                    >
                      Swap corners
                    </button>
                  </div>
                  {s.same && (
                    <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-blood">
                      A man cannot fight himself. Pick a different opponent.
                    </p>
                  )}
                  {s.complete && !s.same && s.gap > 1 && s.fa && s.fb && (
                    <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-blood">
                      Weight warning: {s.fa.name} is a {s.fa.division.toLowerCase()},{" "}
                      {s.fb.name} is a {s.fb.division.toLowerCase()}, {s.gap} classes apart. The
                      simulation will run it anyway.
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              onClick={runCard}
              disabled={!canRun}
              className="min-h-11 border border-gold bg-gold px-6 py-2.5 font-mono text-xs font-bold uppercase tracking-widest text-night hover:bg-goldbright disabled:cursor-not-allowed disabled:opacity-40"
            >
              Fight night
            </button>
            {!canRun && (
              <span className="font-mono text-[11px] text-faded">
                Book a complete main event first. Every bout you start has to be completed.
              </span>
            )}
            <button
              onClick={() => {
                setSlots(emptySlots());
                setCardName("");
                setVenue("");
              }}
              className={btnCls}
            >
              Start over
            </button>
          </div>
        </>
      )}

      {results && mainResult && (
        <div className="mt-5">
          <div className="border-2 border-gold bg-card p-6 text-center">
            <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold">
              Fight night · official simulation report
            </div>
            <h2 className="poster-title mt-2 text-4xl text-goldbright md:text-5xl">
              {cardName.trim() || "The Dream Card"}
            </h2>
            <div className="mt-2 font-mono text-xs text-faded">
              {venueGym
                ? `${venueGym.name} · ${venueGym.city}, ${venueGym.country}`
                : "Venue to be announced"}{" "}
              · {results.length} {results.length === 1 ? "bout" : "bouts"}
            </div>
            <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-relaxed text-bone/90">
              In the main event, {mainResult.sim.winner} beat{" "}
              {mainResult.sim.winner === mainResult.a.name
                ? mainResult.b.name
                : mainResult.a.name}{" "}
              by {simMethod(mainResult.sim).toLowerCase()}.
              {upsets.length > 0 &&
                ` The night's upset${upsets.length > 1 ? "s" : ""}: ${upsets
                  .map((u) => {
                    const loser = u.sim.winner === u.a.name ? u.b : u.a;
                    return `${u.sim.winner} (Prestige ${DERIVED.get(u.sim.winner)!.prestige}) over ${loser.name} (Prestige ${DERIVED.get(loser.name)!.prestige})`;
                  })
                  .join("; ")}.`}
              {upsets.length === 0 && " The favorites held everywhere else on the card."}
            </p>
          </div>

          <div className="mt-5 space-y-3">
            {reportOrder.map((r) => {
              const loser = r.sim.winner === r.a.name ? r.b : r.a;
              const winnerF = r.sim.winner === r.a.name ? r.a : r.b;
              const winProb = Math.round(
                (r.sim.winner === r.a.name ? r.sim.probA : r.sim.probB) * 100
              );
              const isUpset = upsets.includes(r);
              return (
                <article
                  key={r.slot}
                  className={`border p-4 ${
                    r.slot === 0 ? "border-gold bg-gold/10" : "border-line bg-card"
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-crimson">
                      {SLOT_LABELS[r.slot]}
                    </span>
                    {isUpset && (
                      <span className="font-mono text-[11px] uppercase tracking-widest text-blood">
                        Upset
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3">
                    <span className="poster-title text-2xl text-goldbright">
                      {winnerF.name}
                    </span>
                    <span className="font-mono text-xs uppercase text-faded">def.</span>
                    <span className="text-lg text-bone/85">{loser.name}</span>
                  </div>
                  <div className="mt-1 font-mono text-xs text-faded">
                    {simMethod(r.sim)} · {winnerF.division} vs {loser.division} · the model gave
                    the winner a {winProb}% chance · Prestige{" "}
                    {DERIVED.get(winnerF.name)!.prestige} vs {DERIVED.get(loser.name)!.prestige}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-bone/80">{r.sim.verdict}</p>
                </article>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={() => setResults(null)}
              className="border border-gold bg-gold px-5 py-2 font-mono text-xs font-bold uppercase tracking-widest text-night hover:bg-goldbright"
            >
              Edit this card
            </button>
            <button
              onClick={() => {
                setSlots(emptySlots());
                setCardName("");
                setVenue("");
                setResults(null);
              }}
              className={`${btnCls} py-2`}
            >
              Book another card
            </button>
          </div>
          <p className="mt-3 font-mono text-[11px] text-faded">
            Same card, same results, every time: the seed is the card itself. Change any name and
            the night changes.
          </p>
        </div>
      )}
    </div>
  );
}
