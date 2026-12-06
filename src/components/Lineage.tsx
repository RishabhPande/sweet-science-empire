import { Fighter } from "../lib/derived";
import { LINEAGE, LineageLink, lineageFighter } from "../lib/lineage";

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

function fightLine(link: LineageLink): string {
  const f = link.wonFight;
  if (!f) return "";
  const label = METHOD_LABEL[f.method] ?? f.method;
  const byStoppage = f.method === "KO" || f.method === "TKO" || f.method === "RTD";
  return byStoppage
    ? `${f.year} · ${label}, round ${f.rounds} · vs ${f.opponent}`
    : `${f.year} · ${label}, ${f.rounds} rounds · vs ${f.opponent}`;
}

export default function Lineage({ onSelect }: { onSelect: (f: Fighter) => void }) {
  const inRoster = LINEAGE.filter((l) => lineageFighter(l)).length;
  return (
    <div>
      <h1 className="sr-only">The Lineage</h1>
      <p className="max-w-3xl text-[15px] text-bone/85">
        The heavyweight crown as one unbroken argument: the man who beat the man, from Gene Tunney in
        1926 to Oleksandr Usyk. Belts split, sanction, and multiply; the lineal crown only changes
        hands in the ring, or sits vacant when a champion leaves without losing it.{" "}
        {LINEAGE.length} links, {inRoster} of them men in this roster whose cards you can open.
      </p>

      <div className="relative mt-6 max-w-3xl border-l-2 border-line pl-5 md:pl-8">
        {LINEAGE.map((link, i) => {
          const fighter = lineageFighter(link);
          const reign =
            link.to - link.from === 0
              ? "inside a year"
              : link.to - link.from === 1
                ? "1 year"
                : `${link.to - link.from} years`;
          const inner = (
            <>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-mono text-xs tracking-widest text-gold">
                  {link.from} - {link.to}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-faded">
                  Reign: {reign}
                </span>
              </div>
              <div className="poster-title mt-1 text-2xl text-bone md:text-3xl">
                {link.holder}
                {!fighter && (
                  <span className="ml-3 align-middle font-mono text-[10px] uppercase tracking-widest text-faded">
                    Not in the roster
                  </span>
                )}
              </div>
              <div className="mt-1 font-mono text-xs text-faded">
                {link.wonFrom === null
                  ? "Won the vacant crown"
                  : `Took the crown from ${link.wonFrom}`}
                {link.wonFight ? ` · ${fightLine(link)}` : ""}
              </div>
              {link.note && (
                <p className="mt-2 text-sm leading-relaxed text-bone/80">{link.note}</p>
              )}
              {fighter && (
                <div className="mt-2 font-mono text-[10px] uppercase tracking-wider text-gold">
                  Open his card
                </div>
              )}
            </>
          );
          return (
            <div key={`${link.holder}-${link.from}`} className="relative pb-5">
              {link.wonFrom === null && i > 0 && (
                <div className="mb-5 -ml-5 flex items-center gap-3 md:-ml-8">
                  <span className="h-2.5 w-2.5 shrink-0 translate-x-[-4px] rounded-full bg-crimson" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-blood">
                    The crown sits vacant
                  </span>
                  <span className="h-px flex-1 bg-crimson/40" />
                </div>
              )}
              <span className="absolute -left-5 top-2 h-2.5 w-2.5 -translate-x-[5.5px] rounded-full bg-gold md:-left-8" />
              {fighter ? (
                <button
                  onClick={() => onSelect(fighter)}
                  className="block w-full border border-line bg-card p-4 text-left hover:border-gold"
                >
                  {inner}
                </button>
              ) : (
                <div className="border border-line bg-coal p-4 opacity-80">{inner}</div>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-2 max-w-3xl text-sm text-faded">
        The chain follows the commonly published lineal lists; the Methodology page records the three
        judgment calls (1967 to 1970, Holmes, and the post-Lewis vacancy) and why they were resolved
        the way they were.
      </p>
    </div>
  );
}
