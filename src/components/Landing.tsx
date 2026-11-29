import { useMemo } from "react";
import { BOUTS, FIGHTERS, FIGHTS, FUN_FACTS, GYMS } from "../lib/derived";

export default function Landing({ onEnter }: { onEnter: () => void }) {
  const totalKOs = FIGHTERS.reduce((s, f) => s + f.kos, 0);
  const totalDefenses = FIGHTERS.reduce((s, f) => s + f.titleDefenses, 0);
  const factCount = Object.values(FUN_FACTS).reduce((s, facts) => s + facts.length, 0);
  const teaser = useMemo(() => {
    const entries = Object.entries(FUN_FACTS);
    const [name, facts] = entries[Math.floor(Math.random() * entries.length)];
    return { name, fact: facts[Math.floor(Math.random() * facts.length)] };
  }, []);
  return (
    <div className="flex min-h-screen flex-col">
      <div
        className="relative flex flex-1 flex-col items-center justify-center px-6 py-20 text-center"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 30%, rgba(179,18,46,0.22), transparent 60%), radial-gradient(ellipse 50% 40% at 50% 85%, rgba(201,162,39,0.14), transparent 60%)",
        }}
      >
        <div className="font-mono text-xs uppercase tracking-[0.35em] text-gold">
          1926 to 2026 · one hundred years of the fight game
        </div>
        <h1 className="poster-title mt-5 text-6xl text-bone md:text-8xl">
          Sweet Science
          <span className="block text-crimson">Empire</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-bone/85">
          Every star of the last hundred years on one map. Every record turned into lenses, ratings, and
          arguments you can finally settle: who hit hardest, who never got stopped, which country built the
          most champions, and what happens when Ali meets Tyson in the simulator.
        </p>
        <button
          onClick={onEnter}
          className="mt-9 border-2 border-gold bg-gold px-10 py-3 font-mono text-sm font-bold uppercase tracking-[0.25em] text-night transition hover:bg-transparent hover:text-gold"
        >
          Enter the empire
        </button>

        <figure className="poster-frame fact-swap mt-12 max-w-2xl bg-night/60 p-5 text-left md:p-6">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-crimson">
            A taste of the Fun Facts page
          </div>
          <blockquote className="mt-2 text-base leading-relaxed text-bone/90">{teaser.fact}</blockquote>
          <figcaption className="mt-3 font-mono text-[11px] uppercase tracking-widest text-faded">
            <span className="text-gold">{teaser.name}</span> · one of {factCount} facts waiting inside,
            under Fun Facts in the menu
          </figcaption>
        </figure>

        <div className="mt-14 grid grid-cols-2 gap-x-8 gap-y-4 md:grid-cols-5">
          {[
            { v: String(FIGHTERS.length), k: "fighters mapped" },
            { v: totalKOs.toLocaleString(), k: "knockouts counted" },
            { v: totalDefenses.toLocaleString(), k: "title defenses" },
            { v: `${Object.keys(BOUTS).length}`, k: "career timelines" },
            { v: `${FIGHTS.length} fights · ${GYMS.length} halls`, k: "legendary nights and gyms" },
          ].map((s) => (
            <div key={s.k}>
              <div className="poster-title text-3xl text-goldbright">{s.v}</div>
              <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-faded">{s.k}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-line px-6 py-4 text-center font-mono text-[11px] text-faded">
        Built from open records. Derived ratings are estimates with published formulas. The Thrilla in Manila
        scores a perfect 100 here, and we will die on that hill.
      </div>
    </div>
  );
}
