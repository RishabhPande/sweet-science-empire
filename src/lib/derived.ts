import fightersRaw from "../data/fighters.json";
import fightsRaw from "../data/fights.json";
import gymsRaw from "../data/gyms.json";

export interface Fighter {
  name: string;
  nickname: string;
  country: string;
  birthCity: string;
  lat: number;
  lon: number;
  born: number;
  stance: "orthodox" | "southpaw";
  division: string;
  wins: number;
  losses: number;
  draws: number;
  kos: number;
  koLosses: number;
  titleDefenses: number;
  firstTitleYear: number | null;
  careerStart: number;
  careerEnd: number;
  notableWins: string[];
  status: "legend" | "active" | "recent";
}

export interface Fight {
  name: string;
  year: number;
  fighterA: string;
  fighterB: string;
  result: string;
  venue: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
  significance: number;
}

export interface Gym {
  name: string;
  type: "gym" | "arena";
  city: string;
  country: string;
  lat: number;
  lon: number;
  note: string;
}

export const FIGHTERS = fightersRaw as Fighter[];
export const FIGHTS = fightsRaw as Fight[];
export const GYMS = gymsRaw as Gym[];

/* ------------------------------------------------------------------ */
/* Derived "epic" attributes.                                          */
/*                                                                     */
/* Every formula below uses only real recorded numbers from the        */
/* dataset (wins, losses, draws, knockouts, times stopped, title       */
/* defenses, notable wins, career span). The outputs are game-style    */
/* ratings from 1 to 99. They are estimates for exploration and fun,   */
/* not official measurements. The same formulas are printed in the     */
/* Methodology view and in the README so anyone can check the math.    */
/* ------------------------------------------------------------------ */

export interface Derived {
  bouts: number;
  winRate: number; // 0..1
  koRate: number; // knockouts per win, 0..1
  longevity: number; // years active
  power: number; // 1..99
  chin: number; // 1..99
  ringIQ: number; // 1..99
  heart: number; // 1..99
  prestige: number; // 1..99
  overall: number; // 1..99
}

const clamp99 = (v: number) => Math.max(1, Math.min(99, Math.round(v)));

export function derive(f: Fighter): Derived {
  const bouts = f.wins + f.losses + f.draws;
  const winRate = bouts > 0 ? f.wins / bouts : 0;
  const koRate = f.wins > 0 ? f.kos / f.wins : 0;
  const longevity = Math.max(1, f.careerEnd - f.careerStart + 1);

  // Opposition quality proxy, 0..1: title defenses and wins over other
  // dataset fighters count far more than raw totals.
  const namedWins = f.notableWins.filter((n) =>
    FIGHTERS.some((o) => o.name === n)
  ).length;
  const oppQuality = Math.min(
    1,
    (f.titleDefenses * 1.5 + namedWins * 4) / 40
  );

  // POWER: knockout rate, lifted when the knockouts came against
  // championship level opposition, with a small bonus for total KOs.
  const power = clamp99(88 * koRate * (0.55 + 0.45 * oppQuality) + Math.min(10, f.kos / 12));

  // CHIN: how rarely a fighter was stopped across a whole career.
  // Never stopped in 40+ fights rates near the top. Each stoppage loss
  // costs more for fighters with short careers.
  const stopRate = bouts > 0 ? f.koLosses / bouts : 0;
  const chin = clamp99(100 * (1 - 2.4 * stopRate) - (f.koLosses === 0 && bouts < 25 ? 6 : 0));

  // RING IQ: decision dominance. Share of wins that came on the cards
  // (outboxing rather than overpowering), weighted by overall win rate
  // and championship experience.
  const decWins = Math.max(0, f.wins - f.kos);
  const decShare = f.wins > 0 ? decWins / f.wins : 0;
  const ringIQ = clamp99(58 * winRate + 34 * decShare + Math.min(10, f.titleDefenses * 0.5));

  // HEART: a proxy built from workload and championship rounds.
  // Total bouts, title defenses, and a long career at the top are the
  // recorded traces of fighters who kept coming back and kept going
  // late. This is the softest of the five ratings and the methodology
  // says so openly.
  const heart = clamp99(
    34 + Math.min(26, bouts * 0.28) + Math.min(22, f.titleDefenses * 1.1) + Math.min(14, longevity * 0.55)
  );

  // PRESTIGE: titles held and defended, wins over other greats, an
  // unbeaten record, and total wins. This is the legacy rating.
  const prestige = clamp99(
    f.titleDefenses * 2.1 +
      namedWins * 7 +
      f.wins * 0.22 +
      (f.losses === 0 && bouts >= 15 ? 12 : 0) +
      Math.min(10, longevity * 0.35)
  );

  const overall = clamp99(
    (power + chin + ringIQ + heart + prestige) / 5
  );

  return { bouts, winRate, koRate, longevity, power, chin, ringIQ, heart, prestige, overall };
}

export const DERIVED: Map<string, Derived> = new Map(
  FIGHTERS.map((f) => [f.name, derive(f)])
);

export const byName = (name: string): Fighter | undefined =>
  FIGHTERS.find((f) => f.name === name);

/* ----------------------- country map ids -------------------------- */
/* Numeric ids match the world-atlas countries-110m TopoJSON ids.     */

export const COUNTRY_ID: Record<string, string> = {
  "United States": "840",
  Mexico: "484",
  "United Kingdom": "826",
  Philippines: "608",
  Cuba: "192",
  Panama: "591",
  Argentina: "032",
  "Puerto Rico": "630",
  Ukraine: "804",
  Russia: "643",
  Kazakhstan: "398",
  Japan: "392",
  Thailand: "764",
  Italy: "380",
  Germany: "276",
  Sweden: "752",
  Algeria: "012",
  Nigeria: "566",
  Ghana: "288",
  Jamaica: "388",
  "United States Virgin Islands": "850",
  Nicaragua: "558",
  Canada: "124",
  Australia: "036",
  Ireland: "372",
  Denmark: "208",
  China: "156",
  "New Zealand": "554",
  Brazil: "076",
  Armenia: "051",
  "Democratic Republic of the Congo": "180",
  "Saudi Arabia": "682",
};

/* --------------------------- lenses ------------------------------- */

export type LensKey =
  | "champions"
  | "totalKOs"
  | "koRate"
  | "defenses"
  | "prestige"
  | "power"
  | "southpaw"
  | "golden"
  | "eighties"
  | "modern"
  | "longevity"
  | "activity"
  | "heavyweight";

export interface Lens {
  key: LensKey;
  label: string;
  blurb: string;
  value: (list: Fighter[]) => number;
  format: (v: number) => string;
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const inEra = (f: Fighter, a: number, b: number) => f.careerStart <= b && f.careerEnd >= a;

export const LENSES: Lens[] = [
  {
    key: "champions",
    label: "Champions",
    blurb: "How many dataset fighters each nation produced. The raw count of greatness.",
    value: (l) => l.length,
    format: (v) => `${v} fighters`,
  },
  {
    key: "totalKOs",
    label: "Total knockouts",
    blurb: "Every knockout win by every fighter born in a country, added up.",
    value: (l) => l.reduce((s, f) => s + f.kos, 0),
    format: (v) => `${v} KOs`,
  },
  {
    key: "koRate",
    label: "KO rate",
    blurb: "Average knockouts per win. Small countries with a few punchers can beat the giants here.",
    value: (l) => avg(l.map((f) => DERIVED.get(f.name)!.koRate)) * 100,
    format: (v) => `${v.toFixed(0)}% of wins`,
  },
  {
    key: "defenses",
    label: "Title defenses",
    blurb: "Total successful world title defenses. Staying champion is harder than becoming one.",
    value: (l) => l.reduce((s, f) => s + f.titleDefenses, 0),
    format: (v) => `${v} defenses`,
  },
  {
    key: "prestige",
    label: "Prestige",
    blurb: "Average Prestige rating: defenses, wins over other greats, and legacy.",
    value: (l) => avg(l.map((f) => DERIVED.get(f.name)!.prestige)),
    format: (v) => `${v.toFixed(0)} avg prestige`,
  },
  {
    key: "power",
    label: "Power",
    blurb: "Average Power rating: knockout rate adjusted for the quality of opposition knocked out.",
    value: (l) => avg(l.map((f) => DERIVED.get(f.name)!.power)),
    format: (v) => `${v.toFixed(0)} avg power`,
  },
  {
    key: "southpaw",
    label: "Southpaw share",
    blurb: "Share of a nation's fighters who fought left-handed.",
    value: (l) => (l.length ? (l.filter((f) => f.stance === "southpaw").length / l.length) * 100 : 0),
    format: (v) => `${v.toFixed(0)}% southpaw`,
  },
  {
    key: "golden",
    label: "Golden Age (1926-1959)",
    blurb: "Fighters whose careers touched the Golden Age, when champions fought every few weeks.",
    value: (l) => l.filter((f) => inEra(f, 1926, 1959)).length,
    format: (v) => `${v} fighters`,
  },
  {
    key: "eighties",
    label: "The 80s and 90s",
    blurb: "Fighters active between 1980 and 1999: the Four Kings, Tyson, and the last great TV era.",
    value: (l) => l.filter((f) => inEra(f, 1980, 1999)).length,
    format: (v) => `${v} fighters`,
  },
  {
    key: "modern",
    label: "Modern era (2010 on)",
    blurb: "Fighters active from 2010 to today: the streaming era, undisputed champions again at last.",
    value: (l) => l.filter((f) => inEra(f, 2010, 2026)).length,
    format: (v) => `${v} fighters`,
  },
  {
    key: "longevity",
    label: "Longevity",
    blurb: "Average career length in years. Some nations build sprinters, some build lifers.",
    value: (l) => avg(l.map((f) => DERIVED.get(f.name)!.longevity)),
    format: (v) => `${v.toFixed(1)} years avg`,
  },
  {
    key: "activity",
    label: "Activity",
    blurb: "Total professional bouts. The old school fought constantly; this lens remembers them.",
    value: (l) => l.reduce((s, f) => s + DERIVED.get(f.name)!.bouts, 0),
    format: (v) => `${v} bouts`,
  },
  {
    key: "heavyweight",
    label: "Heavyweight land",
    blurb: "Heavyweights only. The glamour division has always had a geography of its own.",
    value: (l) => l.filter((f) => f.division === "Heavyweight").length,
    format: (v) => `${v} heavyweights`,
  },
];

export interface CountryAgg {
  country: string;
  fighters: Fighter[];
  value: number;
}

export function countryAggregates(lens: Lens): CountryAgg[] {
  const map = new Map<string, Fighter[]>();
  for (const f of FIGHTERS) {
    const arr = map.get(f.country) ?? [];
    arr.push(f);
    map.set(f.country, arr);
  }
  return [...map.entries()]
    .map(([country, fighters]) => ({ country, fighters, value: lens.value(fighters) }))
    .sort((a, b) => b.value - a.value);
}

/* --------------------------- eras --------------------------------- */

export const ERAS = [
  { key: "golden", label: "Golden Age", from: 1926, to: 1959 },
  { key: "tv", label: "TV and Ali Era", from: 1960, to: 1979 },
  { key: "kings", label: "Four Kings and Tyson", from: 1980, to: 1999 },
  { key: "ppv", label: "PPV Era", from: 2000, to: 2009 },
  { key: "modern", label: "Modern Era", from: 2010, to: 2026 },
] as const;

export const eraOf = (year: number) =>
  ERAS.find((e) => year >= e.from && year <= e.to) ?? ERAS[ERAS.length - 1];

/* --------------------------- wonders ------------------------------ */
/* Selection rules, stated openly:                                     */
/* Immortal boxers: the seven highest Prestige ratings among fighters  */
/* with at least 9 career title defenses (or an unbeaten record of     */
/* 20+ fights). Legendary fights: the seven highest significance       */
/* scores in the fights table, where significance is an editorial      */
/* score for cultural weight, stakes, and how the fight is still       */
/* talked about.                                                       */

export function immortalBoxers(): Fighter[] {
  return FIGHTERS.filter((f) => {
    const d = DERIVED.get(f.name)!;
    return f.titleDefenses >= 9 || (f.losses === 0 && d.bouts >= 20);
  })
    .sort((a, b) => DERIVED.get(b.name)!.prestige - DERIVED.get(a.name)!.prestige)
    .slice(0, 7);
}

export function legendaryFights(): Fight[] {
  return [...FIGHTS].sort((a, b) => b.significance - a.significance).slice(0, 7);
}
