import lineageRaw from "../data/lineage.json";
import { Fighter, byName } from "./derived";

/* ------------------------- lineal lineage ------------------------- */
/* The heavyweight crown as a chain of men: the man who beat the man, */
/* from Gene Tunney in 1926 to Oleksandr Usyk. The chain follows the   */
/* commonly published lineal lists. Where a champion retired or was    */
/* stripped without losing in the ring, the next link's wonFrom is     */
/* null and its note says why: the crown was vacant, and the fight in  */
/* wonFight is the one that filled it. Disputed points are resolved    */
/* the standard way and flagged in the notes: Frazier is recognized    */
/* from his 1970 win over Jimmy Ellis, Holmes from his 1980 win over   */
/* Ali, and Wladimir Klitschko from his 2009 win over Ruslan Chagaev.  */
/* The validator (scripts/validate.mjs) checks the chain's integrity:  */
/* every non-vacancy link must name the previous holder as the man     */
/* beaten, and the years must never run backwards.                     */

export interface LineageFight {
  year: number;
  opponent: string;
  method: string; // KO, TKO, RTD, DQ, UD, SD, MD, PTS
  rounds: number;
}

export interface LineageLink {
  holder: string;
  from: number;
  to: number;
  wonFrom: string | null; // previous holder, or null when the crown was vacant
  wonFight: LineageFight | null;
  note?: string;
}

export const LINEAGE = lineageRaw as LineageLink[];

/* The roster fighter for a link, when the holder is one of the 406.   */
/* Five holders (Braddock, both Spinkses, Douglas, Briggs) are not in  */
/* the roster; the view renders those as plain nodes.                  */
export const lineageFighter = (link: LineageLink): Fighter | undefined =>
  byName(link.holder);
