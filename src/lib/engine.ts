import { DERIVED, Fighter } from "./derived";

/* ------------------------- fight simulator ------------------------ */
/* A simulation, clearly labeled as one. Win probability comes from   */
/* a logistic curve on the gap between the two fighters' composite    */
/* ratings. The round-by-round story is generated from the derived    */
/* stats with a seeded random generator, so the same pairing always   */
/* tells the same story. It is a toy for arguing with, not a           */
/* prediction market.                                                 */

function hashCode(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface SimResult {
  probA: number; // 0..1
  probB: number;
  koProbA: number; // probability A wins by stoppage, unconditional
  koProbB: number;
  rounds: string[];
  verdict: string;
  winner: string;
  method: "stoppage" | "decision";
  koRound: number | null; // round of the stoppage, null for a decision
}

const firstName = (f: Fighter) => f.name.split(" ").slice(-1)[0];

export function simulate(a: Fighter, b: Fighter, scheduledRounds = 12): SimResult {
  return simulateSeeded(a, b, `${a.name} vs ${b.name}`, scheduledRounds);
}

/* Same model as simulate, but the story generator is seeded by an     */
/* explicit key instead of the pairing alone. The tournament uses this */
/* so a whole bracket is deterministic for a given bracket seed: the   */
/* same field and the same seed replay the same bracket, every time.   */
export function simulateSeeded(
  a: Fighter,
  b: Fighter,
  seedKey: string,
  scheduledRounds = 12
): SimResult {
  const da = DERIVED.get(a.name)!;
  const db = DERIVED.get(b.name)!;
  const comp = (d: typeof da) =>
    d.power * 0.24 + d.chin * 0.18 + d.ringIQ * 0.24 + d.heart * 0.14 + d.prestige * 0.2;
  const diff = comp(da) - comp(db);
  const probA = 1 / (1 + Math.exp(-diff / 6.5));
  const probB = 1 - probA;

  // Stoppage chance: attacker's power against defender's chin.
  const stopA = Math.max(0.02, Math.min(0.85, (da.power - db.chin + 30) / 110));
  const stopB = Math.max(0.02, Math.min(0.85, (db.power - da.chin + 30) / 110));
  const koProbA = probA * stopA;
  const koProbB = probB * stopB;

  const rnd = mulberry32(hashCode(seedKey));
  const winnerIsA = rnd() < probA;
  const winner = winnerIsA ? a : b;
  const loser = winnerIsA ? b : a;
  const dw = DERIVED.get(winner.name)!;
  const dl = DERIVED.get(loser.name)!;
  const byKO = rnd() < (winnerIsA ? stopA : stopB);
  const koRound = byKO ? 2 + Math.floor(rnd() * (scheduledRounds - 2)) : scheduledRounds;

  const rounds: string[] = [];
  const wLast = firstName(winner);
  const lLast = firstName(loser);
  for (let r = 1; r <= koRound; r++) {
    if (r === 1) {
      rounds.push(
        `Round 1: Feeling out process. ${lLast} starts behind the jab, ${wLast} measures distance and touches the body. The crowd learns the shape of the fight.`
      );
    } else if (byKO && r === koRound) {
      rounds.push(
        dw.power > dl.chin + 12
          ? `Round ${r}: ${wLast} detonates the shot the numbers promised. ${lLast} beats the count on instinct alone, but the referee has seen enough. It is over.`
          : `Round ${r}: After rounds of accumulation, ${wLast} finally breaks through. ${lLast} rises at nine with nothing left in the legs, and the corner does the merciful thing.`
      );
    } else if (r === Math.floor(scheduledRounds / 2)) {
      rounds.push(
        dw.ringIQ > dl.ringIQ + 8
          ? `Round ${r}: The chess match tilts. ${wLast} is reading everything a half second early now, slipping and countering while ${lLast} swings at shadows.`
          : `Round ${r}: Halfway home and it is a war of attrition. Both corners work on swelling. ${wLast}'s body work is starting to tax ${lLast}'s legs.`
      );
    } else if (r === koRound - 1 && scheduledRounds > 4) {
      rounds.push(
        `Round ${r}: Championship rounds. ${lLast} needs something dramatic and walks forward anyway, which is exactly what the Heart rating is for. ${wLast} stays calm and banks the round.`
      );
    } else {
      const beats = [
        `Round ${r}: ${wLast} edges it with cleaner work, a hard counter late that the judges cannot miss.`,
        `Round ${r}: ${lLast} has a moment, trapping ${wLast} on the ropes, but ${wLast} ties up, resets, and steals the last thirty seconds.`,
        `Round ${r}: A quiet round on the outside. ${wLast}'s jab is the story; ${lLast} is loading up and falling short.`,
        `Round ${r}: They trade in the pocket and the crowd stands. ${wLast} gets the better of the last exchange.`,
      ];
      rounds.push(beats[Math.floor(rnd() * beats.length)]);
    }
  }

  const verdict = byKO
    ? `Simulation result: ${winner.name} by stoppage in round ${koRound}. The model leaned on a Power rating of ${dw.power} against a Chin of ${dl.chin}.`
    : `Simulation result: ${winner.name} by decision after ${scheduledRounds}. Ring IQ ${dw.ringIQ} to ${dl.ringIQ} told the story on the cards.`;

  return {
    probA,
    probB,
    koProbA,
    koProbB,
    rounds,
    verdict,
    winner: winner.name,
    method: byKO ? "stoppage" : "decision",
    koRound: byKO ? koRound : null,
  };
}

/* ---------------------------- advisors ---------------------------- */

import { CountryAgg, FIGHTERS, FIGHTS, Lens, DERIVED as D2 } from "./derived";

export interface AdvisorLine {
  role: string;
  name: string;
  line: string;
}

export interface AdvisorContext {
  lens: Lens;
  rankings: CountryAgg[];
  year: number;
  selected?: Fighter | null;
}

const topBy = (key: "koRate" | "prestige" | "power" | "chin" | "longevity" | "heart") =>
  [...FIGHTERS].sort((a, b) => D2.get(b.name)![key] - D2.get(a.name)![key])[0];

export function advisorLines(ctx: AdvisorContext): AdvisorLine[] {
  const { lens, rankings, year, selected } = ctx;
  const topCountry = rankings[0];
  const koKing = topBy("koRate");
  const prestigeKing = topBy("prestige");
  const ironChin = topBy("chin");
  const eraFights = FIGHTS.filter((f) => Math.abs(f.year - year) <= 5);
  const activeNow = FIGHTERS.filter((f) => f.careerStart <= year && f.careerEnd >= year);
  const bestActive = activeNow
    .filter((f) => f.firstTitleYear !== null && f.firstTitleYear <= year)
    .sort((a, b) => D2.get(b.name)!.prestige - D2.get(a.name)!.prestige)[0];

  const lines: AdvisorLine[] = [
    {
      role: "Trainer",
      name: "The Trainer",
      line: selected
        ? `${selected.name}: Power ${D2.get(selected.name)!.power}, Chin ${D2.get(selected.name)!.chin}. ${
            D2.get(selected.name)!.chin - D2.get(selected.name)!.power > 12
              ? "That is a fighter you beat with volume and patience, not one punch."
              : D2.get(selected.name)!.power - D2.get(selected.name)!.chin > 12
                ? "Big hitter, hittable. The gym work is defense after punching, every day."
                : "Balanced tools. No free rounds against this one."
          }`
        : `Pick a fighter and I will tell you how I would train against him. Start with the chin and power numbers, they never lie to a trainer.`,
    },
    {
      role: "Promoter",
      name: "The Promoter",
      line: topCountry
        ? `On the ${lens.label} lens, ${topCountry.country} is the market that matters (${lens.format(topCountry.value)}). That is where I put the big card and the loud press conference.`
        : `No market data under this lens yet. Even so, history says the heavyweight title sells anywhere on earth.`,
    },
    {
      role: "Cutman",
      name: "The Cutman",
      line: `${ironChin.name} owns the best Chin rating in the dataset at ${D2.get(ironChin.name)!.chin}, stopped ${ironChin.koLosses} times in ${D2.get(ironChin.name)!.bouts} fights. Fighters like that make my job easy and the other corner's night long.`,
    },
    {
      role: "Analyst",
      name: "The Analyst",
      line: `${koKing.name} has the highest knockout rate in the set, ${Math.round(D2.get(koKing.name)!.koRate * 100)} percent of wins by KO. Under the ${lens.label} lens the map re-ranks hard, which is the point: every lens is a different argument about greatness.`,
    },
    {
      role: "Historian",
      name: "The Historian",
      line:
        eraFights.length > 0
          ? `Around ${year}, the fight people still talk about is ${eraFights[0].name} (${eraFights[0].year}) at ${eraFights[0].venue} in ${eraFights[0].city}. ${bestActive ? `${bestActive.name} was the name on the marquee in those years.` : ""}`
          : `Around ${year} the sport was between marquee nights. ${prestigeKing.name} still casts the longest shadow over the whole century, prestige rating ${D2.get(prestigeKing.name)!.prestige}.`,
    },
    {
      role: "Matchmaker",
      name: "The Matchmaker",
      line: (() => {
        const a = prestigeKing;
        const others = FIGHTERS.filter((f) => f.name !== a.name && f.division === a.division);
        const b = others.sort((x, y) => D2.get(y.name)!.overall - D2.get(x.name)!.overall)[0] ?? FIGHTERS[1];
        return `The simulation I run first: ${a.name} vs ${b.name}. Two ${a.division.toLowerCase()} greats, one ring, and the derived stats settle the bar argument. Try it in the Simulator.`;
      })(),
    },
  ];
  return lines;
}
