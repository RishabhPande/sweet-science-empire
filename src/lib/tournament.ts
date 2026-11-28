import { DERIVED, Fighter } from "./derived";
import { SimResult, simulateSeeded } from "./engine";

/* ------------------------- fantasy tournament --------------------- */
/* A simulation, labeled as one everywhere it appears. Sixteen        */
/* fighters, seeded by Prestige, single elimination. Every match is   */
/* played by the same engine as the Simulator, seeded by the bracket  */
/* seed plus the round, the match, and the pairing, so a bracket is   */
/* fully deterministic: share the seed and anyone replays the exact   */
/* same tournament.                                                   */

export interface TournamentMatch {
  id: string;
  round: number; // 0 = round of 16, 1 = quarterfinals, 2 = semifinals, 3 = final
  index: number; // match number within the round
  a: Fighter;
  b: Fighter;
  sim: SimResult;
  winner: Fighter;
  loser: Fighter;
}

export const ROUND_NAMES = ["Round of 16", "Quarterfinals", "Semifinals", "The Final"];

/* Standard 16-slot seeding order. Consecutive pairs are the first    */
/* round matches: 1 vs 16, 8 vs 9, 5 vs 12, 4 vs 13, 6 vs 11,         */
/* 3 vs 14, 7 vs 10, 2 vs 15. Winners of adjacent matches meet next,  */
/* so the 1 seed's path runs through the 8/9 winner, as it should.    */
const SEED_ORDER = [1, 16, 8, 9, 5, 12, 4, 13, 6, 11, 3, 14, 7, 10, 2, 15];

/* Take a pool of at least 16 fighters, rank by Prestige, and return  */
/* the 16 names in bracket slot order (seed 1 first).                 */
export function seedField(pool: Fighter[]): Fighter[] {
  const ranked = [...pool]
    .sort((x, y) => DERIVED.get(y.name)!.prestige - DERIVED.get(x.name)!.prestige)
    .slice(0, 16);
  return SEED_ORDER.map((seed) => ranked[seed - 1]);
}

/* Seed number (1 to 16) of each fighter in a seeded field. */
export function seedNumbers(field: Fighter[]): Map<string, number> {
  const ranked = [...field].sort(
    (x, y) => DERIVED.get(y.name)!.prestige - DERIVED.get(x.name)!.prestige
  );
  return new Map(ranked.map((f, i) => [f.name, i + 1]));
}

export function playMatch(
  a: Fighter,
  b: Fighter,
  bracketSeed: number,
  round: number,
  index: number
): TournamentMatch {
  const key = `sse-tourney:${bracketSeed}:r${round}:m${index}:${a.name} vs ${b.name}`;
  const sim = simulateSeeded(a, b, key);
  const winner = sim.winner === a.name ? a : b;
  const loser = winner.name === a.name ? b : a;
  return { id: key, round, index, a, b, sim, winner, loser };
}

/* Play the whole bracket and return the four rounds of matches. The  */
/* view reveals them round by round; the results never change for a   */
/* given field and bracket seed.                                      */
export function playBracket(field: Fighter[], bracketSeed: number): TournamentMatch[][] {
  const rounds: TournamentMatch[][] = [];
  let current = field;
  for (let r = 0; r < 4; r++) {
    const matches: TournamentMatch[] = [];
    for (let i = 0; i < current.length / 2; i++) {
      matches.push(playMatch(current[2 * i], current[2 * i + 1], bracketSeed, r, i));
    }
    rounds.push(matches);
    current = matches.map((m) => m.winner);
  }
  return rounds;
}

export function methodLabel(m: TournamentMatch): string {
  return m.sim.method === "stoppage" ? `Stoppage, round ${m.sim.koRound}` : "Decision";
}
