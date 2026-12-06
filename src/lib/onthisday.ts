import { FUN_FACTS, IMAGES, IconicImage } from "./details";
import { QUOTES } from "./quotes";
import { byName } from "./derived";
import recentRaw from "../data/recent.json";

/* ------------------------------------------------------------------ */
/* On This Day (v17): the atlas's calendar.                           */
/*                                                                    */
/* An honest word about the sources. The fights and bouts tables     */
/* record historic fights by year, and the roster records births by  */
/* year, so the atlas cannot honestly date most famous nights to a   */
/* day. What it can date are the days its own pages pin down in       */
/* words: photograph captions that name the date of the night they    */
/* show, quote pages that date the occasion of a line, fun facts      */
/* that carry a full date, and the modern results feed, which is      */
/* dated to the day. This module gathers exactly those, nothing       */
/* more, and the view says so on its face.                            */
/*                                                                    */
/* Where a day has no entry, the view shows the nearest dated days    */
/* instead of an empty page, labelled as what they are.               */
/* ------------------------------------------------------------------ */

export type DayEventKind = "photograph" | "quote" | "fact" | "result";

export interface DayEvent {
  month: number; // 1..12
  day: number; // 1..31
  year: number;
  kind: DayEventKind;
  title: string;
  text: string;
  fighterName?: string;
  image?: IconicImage;
}

const MONTH_NUM: Record<string, number> = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
};

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DATE_A = /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s*(\d{4})\b/;
const DATE_B = /\b(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})\b/;

function firstDate(text: string): { month: number; day: number; year: number } | null {
  const a = text.match(DATE_A);
  if (a) return { month: MONTH_NUM[a[1].toLowerCase()], day: Number(a[2]), year: Number(a[3]) };
  const b = text.match(DATE_B);
  if (b) return { month: MONTH_NUM[b[2].toLowerCase()], day: Number(b[1]), year: Number(b[3]) };
  return null;
}

function buildEvents(): DayEvent[] {
  const out: DayEvent[] = [];
  const seen = new Set<string>();
  const push = (e: DayEvent) => {
    const key = `${e.month}-${e.day}-${e.year}-${e.kind}-${e.title}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push(e);
  };

  for (const img of IMAGES) {
    const d = firstDate(img.caption);
    if (!d) continue;
    push({
      ...d,
      kind: "photograph",
      title: img.title,
      text: img.caption,
      fighterName: img.fighter ?? undefined,
      image: img,
    });
  }

  for (const [name, quotes] of Object.entries(QUOTES)) {
    for (const q of quotes) {
      const d = firstDate(q.context);
      if (!d) continue;
      push({
        ...d,
        kind: "quote",
        title: `${name} speaks`,
        text: `"${q.text}" ${q.context}.`,
        fighterName: name,
      });
    }
  }

  for (const [name, facts] of Object.entries(FUN_FACTS)) {
    for (const fact of facts) {
      const d = firstDate(fact);
      if (!d) continue;
      push({
        ...d,
        kind: "fact",
        title: `From the record of ${name}`,
        text: fact,
        fighterName: name,
      });
    }
  }

  const recent = recentRaw as {
    fights: {
      date: string;
      fighterA: string;
      fighterB: string;
      winner: string;
      method: string | null;
      round: number | null;
      stakes: string | null;
      summary: string;
      venue: string;
      city: string;
    }[];
  };
  for (const f of recent.fights) {
    const [y, m, dd] = f.date.split("-").map(Number);
    if (!y || !m || !dd) continue;
    push({
      month: m,
      day: dd,
      year: y,
      kind: "result",
      title: `${f.fighterA} vs ${f.fighterB}`,
      text: f.summary,
      fighterName: byName(f.winner) ? f.winner : undefined,
    });
  }

  return out.sort((a, b) => a.year - b.year || a.month - b.month || a.day - b.day);
}

export const DAY_EVENTS: DayEvent[] = buildEvents();

export function eventsOn(month: number, day: number): DayEvent[] {
  return DAY_EVENTS.filter((e) => e.month === month && e.day === day).sort(
    (a, b) => a.year - b.year
  );
}

/* Day-of-year on a fixed 365-day circle, for nearest-day distances
   that wrap around the new year. */
function dayOfYear(month: number, day: number): number {
  const lengths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let sum = day;
  for (let m = 0; m < month - 1; m++) sum += lengths[m];
  return sum;
}

export interface NearbyDay {
  month: number;
  day: number;
  distance: number;
  events: DayEvent[];
}

/* The closest dated days to a given date, nearest first. Used when
   the exact day carries nothing, so the page never comes up empty. */
export function nearestDays(month: number, day: number, count = 3): NearbyDay[] {
  const target = dayOfYear(month, day);
  const byDay = new Map<string, NearbyDay>();
  for (const e of DAY_EVENTS) {
    const key = `${e.month}-${e.day}`;
    const raw = Math.abs(dayOfYear(e.month, e.day) - target);
    const distance = Math.min(raw, 365 - raw);
    const existing = byDay.get(key);
    if (existing) existing.events.push(e);
    else byDay.set(key, { month: e.month, day: e.day, distance, events: [e] });
  }
  return [...byDay.values()]
    .filter((d) => d.distance > 0)
    .sort((a, b) => a.distance - b.distance || a.month - b.month || a.day - b.day)
    .slice(0, count)
    .map((d) => ({ ...d, events: [...d.events].sort((a, b) => a.year - b.year) }));
}

export const dateLabel = (month: number, day: number) => `${MONTH_NAMES[month - 1]} ${day}`;
