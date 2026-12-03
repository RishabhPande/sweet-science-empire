import {  } from "./derived";
import { BOUTS, Bout } from "./details";

/* --------------------------- rivalry web -------------------------- */
/* Derived at load from the career timelines in bouts.json. A meeting  */
/* exists here only when the fight appears in at least one man's key-  */
/* bout timeline and the opponent also carries a timeline, so this is  */
/* a web of famous meetings, not a complete record of who fought whom. */
/*                                                                     */
/* The same fight is usually written down twice, once in each man's    */
/* timeline, from opposite sides. The derivation has to count it once. */
/* A naive merge by year and pairing would also collapse two real      */
/* fights that shared a year (Holyfield and Lewis fought twice in      */
/* 1999, Charles and Marciano twice in 1954), so records are matched   */
/* properly instead: two records describe the same fight when they     */
/* agree on the year and mirror each other (a win against a loss, a    */
/* draw against a draw). Among mirror candidates in the same year,     */
/* the pairing that agrees on method and rounds wins. A record with    */
/* no mirror in the other timeline is a meeting only one man kept,     */
/* and it still counts.                                                */
/*                                                                     */
/* Where the two records of one fight disagree on method or rounds     */
/* (it happens: one book says KO, another TKO), the canonical detail   */
/* comes from the winner's own timeline, falling back to the other     */
/* record when the winner's leaves the field empty.                    */

export interface RivalryBout {
  year: number;
  winner: string | null; // null for a draw
  method: string | null;
  rounds: number | null;
}

export interface Rivalry {
  a: string; // alphabetically first name; winsA is his series score
  b: string;
  bouts: RivalryBout[]; // chronological
  winsA: number;
  winsB: number;
  draws: number;
}

const MIRROR: Record<Bout["result"], Bout["result"]> = { W: "L", L: "W", D: "D" };

interface Rec {
  owner: string;
  bout: Bout;
}

/* Build one canonical meeting from a primary record and its mirror   */
/* record in the other man's timeline (null when only one man kept    */
/* the fight). The winner is read off the primary record; the detail  */
/* fields come from the winner's record where there is one.            */
function meetingFrom(primary: Rec, mirror: Rec | null, a: string, b: string): RivalryBout {
  const winner =
    primary.bout.result === "W"
      ? primary.owner
      : primary.bout.result === "L"
        ? primary.owner === a
          ? b
          : a
        : null;
  const winnerRec =
    winner === null ? null : primary.owner === winner ? primary : mirror;
  const detail = winnerRec ?? primary;
  return {
    year: primary.bout.year,
    winner,
    method: detail.bout.method ?? mirror?.bout.method ?? primary.bout.method ?? null,
    rounds: detail.bout.rounds ?? mirror?.bout.rounds ?? primary.bout.rounds ?? null,
  };
}

function buildRivalries(): Rivalry[] {
  const timelineNames = new Set(Object.keys(BOUTS));
  // Group every timeline record that names another timeline fighter,
  // by the unordered pairing.
  const byPair = new Map<string, { a: string; b: string; recs: Rec[] }>();
  for (const [name, list] of Object.entries(BOUTS)) {
    for (const bout of list) {
      if (!timelineNames.has(bout.opponent)) continue;
      const [a, b] = [name, bout.opponent].sort();
      const key = `${a} vs ${b}`;
      const entry = byPair.get(key) ?? { a, b, recs: [] };
      entry.recs.push({ owner: name, bout });
      byPair.set(key, entry);
    }
  }

  const rivalries: Rivalry[] = [];
  for (const { a, b, recs } of byPair.values()) {
    const fromA = recs.filter((r) => r.owner === a);
    const fromB = recs.filter((r) => r.owner === b);
    const usedB = new Set<number>();
    const meetings: RivalryBout[] = [];

    for (const ra of fromA) {
      // Best mirror candidate among b's unused records: same year,
      // opposite result, scored by agreement on method and rounds.
      let best = -1;
      let bestScore = -1;
      fromB.forEach((rb, i) => {
        if (usedB.has(i)) return;
        if (rb.bout.year !== ra.bout.year) return;
        if (MIRROR[ra.bout.result] !== rb.bout.result) return;
        let score = 0;
        if (ra.bout.method !== null && ra.bout.method === rb.bout.method) score += 2;
        if (ra.bout.rounds !== null && ra.bout.rounds === rb.bout.rounds) score += 2;
        if (score > bestScore) {
          bestScore = score;
          best = i;
        }
      });
      if (best >= 0) {
        usedB.add(best);
        meetings.push(meetingFrom(ra, fromB[best], a, b));
      } else {
        meetings.push(meetingFrom(ra, null, a, b));
      }
    }
    fromB.forEach((rb, i) => {
      if (!usedB.has(i)) meetings.push(meetingFrom(rb, null, a, b));
    });

    meetings.sort((x, y) => x.year - y.year);
    rivalries.push({
      a,
      b,
      bouts: meetings,
      winsA: meetings.filter((m) => m.winner === a).length,
      winsB: meetings.filter((m) => m.winner === b).length,
      draws: meetings.filter((m) => m.winner === null).length,
    });
  }

  return rivalries.sort(
    (x, y) =>
      y.bouts.length - x.bouts.length ||
      y.winsA + y.winsB - (x.winsA + x.winsB) ||
      x.a.localeCompare(y.a)
  );
}

export const RIVALRIES: Rivalry[] = buildRivalries();

/* Distinct in-data rivals per fighter. Drives the graph's node size. */
export const RIVALRY_PARTNERS: Map<string, string[]> = (() => {
  const map = new Map<string, string[]>();
  for (const r of RIVALRIES) {
    map.set(r.a, [...(map.get(r.a) ?? []), r.b]);
    map.set(r.b, [...(map.get(r.b) ?? []), r.a]);
  }
  return map;
})();

export const rivalryBetween = (a: string, b: string): Rivalry | undefined =>
  RIVALRIES.find((r) => (r.a === a && r.b === b) || (r.a === b && r.b === a));

/* "Muhammad Ali 2 - 1 Joe Frazier", with drawn fights noted. */
export function seriesLine(r: Rivalry): string {
  const base = `${r.a} ${r.winsA} - ${r.winsB} ${r.b}`;
  return r.draws > 0 ? `${base} (${r.draws} drawn)` : base;
}
