import upcomingRaw from "../data/upcoming.json";
import recentRaw from "../data/recent.json";

/* ---------------------- upcoming fights (v4.1) ---------------------- */
/* The live schedule: title fights and major headliners from the data  */
/* file's lastUpdated date through roughly the next three months. The  */
/* file is compiled by hand from public broadcaster and publication   */
/* listings (ESPN's boxing schedule, The Ring, DAZN, Netflix and the  */
/* other broadcasters' pages) and refreshed daily; it is a snapshot,   */
/* and fights move, so the view shows the lastUpdated date and drops   */
/* any fight whose date has passed at runtime. An unconfirmed venue    */
/* or broadcaster is written "TBA" rather than guessed.                */

export interface UpcomingFight {
  date: string; // ISO YYYY-MM-DD
  fighterA: string;
  fighterB: string;
  stakes: string | null;
  venue: string;
  city: string;
  watch: string;
  note: string | null;
}

interface UpcomingFile {
  lastUpdated: string;
  fights: UpcomingFight[];
}

const upcomingFile = upcomingRaw as UpcomingFile;
export const UPCOMING: UpcomingFight[] = upcomingFile.fights;
export const UPCOMING_UPDATED = upcomingFile.lastUpdated;

/* Whole days from today (local) until the fight's date; negative when */
/* the date has passed. Dates are parsed as plain calendar days so the */
/* countdown never shifts with time zones.                             */
export function daysUntil(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  const target = Date.UTC(y, m - 1, d);
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86400000);
}

export function countdownLabel(iso: string): string {
  const n = daysUntil(iso);
  if (n <= 0) return "Today";
  if (n === 1) return "Tomorrow";
  return `In ${n} days`;
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/* ----------------------- recent results (v4.1) ---------------------- */
/* The last ninety days or so of title fights and major headliners,    */
/* compiled from published reports (ESPN, The Ring, BoxingScene and    */
/* broadcaster reports) and refreshed daily alongside the schedule.    */
/* Scorecards are included only where a report actually published all  */
/* three judges' scores; otherwise the field is null, never a guess.   */

export interface RecentFight {
  date: string; // ISO YYYY-MM-DD
  fighterA: string;
  fighterB: string;
  winner: string;
  method: string; // KO, TKO, UD, SD, MD, DQ, RTD
  round: number | null;
  stakes: string | null;
  venue: string;
  city: string;
  scorecards: string[] | null;
  summary: string;
}

interface RecentFile {
  lastUpdated: string;
  fights: RecentFight[];
}

const recentFile = recentRaw as RecentFile;
export const RECENT: RecentFight[] = recentFile.fights;
export const RECENT_UPDATED = recentFile.lastUpdated;
