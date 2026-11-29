import fightersRaw from "../data/fighters.json";
import fightsRaw from "../data/fights.json";
import gymsRaw from "../data/gyms.json";
import boutsRaw from "../data/bouts.json";
import funFactsRaw from "../data/funfacts.json";
import venuesRaw from "../data/venues.json";
import imagesRaw from "../data/images.json";
import quotesRaw from "../data/quotes.json";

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

/* ------------------------------ venues ---------------------------- */
/* The 30 most storied rooms in boxing (v8). Every venue carries a    */
/* Wikimedia Commons photograph with its photographer credit and      */
/* license where Commons holds a usable free image; the few rooms     */
/* with no usable Commons photo carry image: null and render a        */
/* styled poster placeholder instead. Iconic fights are the nights    */
/* each venue's own history is remembered by, checked against the     */
/* venue and fight pages on Wikipedia.                                */

export interface VenueFight {
  year: number;
  fighterA: string;
  fighterB: string;
  note: string;
}

export interface Venue {
  name: string;
  city: string;
  country: string;
  capacity: number;
  opened: number;
  closed: number | null;
  note: string;
  image: string | null;
  imageCredit: string | null;
  imageSource: string | null;
  fights: VenueFight[];
}

export const VENUES = venuesRaw as Venue[];

export const venueByName = (name: string): Venue | undefined =>
  VENUES.find((v) => v.name === name);

/* ------------------------- iconic images -------------------------- */
/* The v9 photography layer. Every image is a Wikimedia Commons file  */
/* verified public domain or CC0 / CC BY / CC BY-SA on its Commons    */
/* page before it was added, with the photographer credit and        */
/* license carried in the data and shown wherever the photo appears. */
/* Famous is not the same as free: the copyrighted wire classics     */
/* (the Leifer Ali and Liston shot above all) are deliberately not   */
/* here. The set leans on the public domain goldmine: Bain News,     */
/* the Library of Congress, the World Telegram archive, the LA Daily */
/* News collection at UCLA, and the Smithsonian.                     */

export type ImageCategory =
  | "fight"
  | "portrait"
  | "training"
  | "gloves"
  | "ring"
  | "weigh-in"
  | "crowd"
  | "poster";

export interface IconicImage {
  id: string;
  title: string;
  category: ImageCategory;
  year: number | null;
  fighter: string | null;
  fight: string | null;
  caption: string;
  image: string;
  imageCredit: string;
  imageSource: string;
  width: number;
  height: number;
}

export const IMAGES = imagesRaw as IconicImage[];

export const imageById = (id: string): IconicImage | undefined =>
  IMAGES.find((i) => i.id === id);

/* The landing hero: Louis over Schmeling, 1938. */
export const HERO_IMAGE = imageById("louis-schmeling-1938")!;

/* Fighter card photographs. Only the Prestige top group, and only    */
/* where Commons holds a verified free portrait or action shot of    */
/* the man in his era. Everyone else keeps the clean typographic     */
/* card rather than a borrowed or modern publicity photo.            */
const CARD_PHOTO: Record<string, string> = {
  "Henry Armstrong": "armstrong-portrait-1940",
  "Joe Louis": "louis-portrait-1938",
  "Willie Pep": "pep-stoltz-1943",
  "Sugar Ray Robinson": "robinson-wanes-1950",
  "Muhammad Ali": "ali-portrait-1967",
  "Archie Moore": "moore-portrait-1950s",
  "Floyd Mayweather Jr.": "mayweather-marquez-2009",
};

export const cardPhotoFor = (name: string): IconicImage | undefined => {
  const id = CARD_PHOTO[name];
  if (id) return imageById(id);
  // Fallback: any gallery image linked to this fighter, so new
  // portraits added to images.json light up cards and profiles
  // without another code change.
  return IMAGES.find((i) => i.fighter === name);
};

/* Every gallery image linked to a fighter, for the profile page's
   In pictures strip. */
export const imagesForFighter = (name: string): IconicImage[] =>
  IMAGES.filter((i) => i.fighter === name);

/* Every venue whose iconic fights involve this fighter, for the
   profile page's Iconic venues section. The reverse direction of
   the venue detail view's fighter links: the two together make the
   fighter and venue pages a loop a fan can walk all night. */
export const venuesForFighter = (name: string): Venue[] =>
  VENUES.filter((v) => v.fights.some((f) => f.fighterA === name || f.fighterB === name));

/* Legendary Fights photographs, keyed by the fight's name in         */
/* fights.json. Only fights where Commons holds a free photograph    */
/* of the fight itself, or of its fighters in that era, get one;     */
/* the rest keep the poster placeholder treatment.                   */
const FIGHT_PHOTO: Record<string, string> = {
  "The Long Count Fight": "long-count-1927",
  "Louis vs Schmeling II": "louis-schmeling-1938",
  "The St. Valentine's Day Massacre": "robinson-wanes-1950",
  "Marciano vs Walcott I": "marciano-1953",
  "Ali vs Liston II": "ali-liston-1965",
};

export const fightPhotoFor = (name: string): IconicImage | undefined => {
  const id = FIGHT_PHOTO[name];
  return id ? imageById(id) : undefined;
};

/* --------------------- career timeline bouts ---------------------- */
/* Key bouts for the current top 50 by Prestige. The first timelines   */
/* were built in v2 for that roster's top 50; the v3 roster expansion  */
/* pushed new fighters into the top 50, and v3.1 added timelines for   */
/* them, so coverage again matches the current top 50. Fighters who    */
/* dropped out of the top 50 keep their timelines, and v4.1 added     */
/* Frazier, Tyson and Leonard; v5 added Halmich, Serrano, Koseki,      */
/* Torres, Narvaez, Shields and McCallum, so 72 fighters carried one;  */
/* v6 added Elorde, Veeraphol, Vitali Klitschko and Braekhus, whom    */
/* the bigger roster pushed into the top 50, so 78 fighters carry one, v6 also adding Zivic and Rosenbloom. */
/* These are                                                         */
/* NOT complete records, only key bouts from widely published          */
/* bout summaries. Method and rounds are included only where they are  */
/* firmly published; where they are not, the fields are null rather    */
/* than guessed.                                                       */

export interface Bout {
  year: number;
  opponent: string;
  result: "W" | "L" | "D";
  method: string | null; // KO, TKO, RTD, DQ, UD, SD, MD, PTS, or null
  rounds: number | null;
  note?: string;
}

export const BOUTS = boutsRaw as Record<string, Bout[]>;

export const boutsFor = (name: string): Bout[] | undefined => BOUTS[name];

/* --------------------------- fun facts ---------------------------- */
/* Fun facts (v5.1) exist for the 25 highest Prestige fighters only.   */
/* Each entry is an ordered list written to a fixed structure: the     */
/* first three facts are career facts (signature achievements,         */
/* records, defining fights) and the rest are lesser-known material    */
/* for fans (personal history, quirks, unusual bouts, life outside     */
/* the ring). Every fact comes from Wikipedia, Wikidata, or widely     */
/* published reporting; stories that are legend rather than record     */
/* are phrased as legend. The validator checks that every Prestige     */
/* top 25 fighter has an entry of at least 15 facts.                   */

export const FUN_FACTS = funFactsRaw as Record<string, string[]>;

export const funFactsFor = (name: string): string[] | undefined => FUN_FACTS[name];

/** The career facts are always the first three entries. */
export const CAREER_FACT_COUNT = 3;

/* --------------------------- quotes ------------------------------- */
/* Iconic quotes (v10). Every quote was verified on the fighter's    */
/* Wikiquote page before admission: the words are his own as the     */
/* source gives them, with the occasion or the quoting publication   */
/* carried in the context field and the source page linked from the  */
/* profile. Quote aggregator sites were never used as a source, and  */
/* lines the sources themselves flag as misattributed stay out.      */
/* Fighters with no verified quotes simply have no quotes section.   */

export interface Quote {
  text: string;
  context: string;
  source: string;
}

export const QUOTES = quotesRaw as Record<string, Quote[]>;

export const quotesFor = (name: string): Quote[] | undefined => QUOTES[name];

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
  resume: number; // 1..99, championship resume: defenses, wins, named wins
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

  // RESUME: the championship body of work, kept separate from Prestige
  // so the GOAT index can weight it on its own slider. Title defenses
  // count most, then wins over other dataset fighters, then total wins.
  const resume = clamp99(f.titleDefenses * 2.4 + f.wins * 0.28 + namedWins * 4);

  const overall = clamp99(
    (power + chin + ringIQ + heart + prestige) / 5
  );

  return { bouts, winRate, koRate, longevity, power, chin, ringIQ, heart, prestige, resume, overall };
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
  France: "250",
  Poland: "616",
  Romania: "642",
  Hungary: "348",
  Colombia: "170",
  Venezuela: "862",
  "South Africa": "710",
  Indonesia: "360",
  "South Korea": "410",
  Netherlands: "528",
  Norway: "578",
  Belgium: "056",
  "Costa Rica": "188",
  Latvia: "428",
  Uganda: "800",
  Uzbekistan: "860",
  "Dominican Republic": "214",
  Peru: "604",
  Uruguay: "858",
  Finland: "246",
  Greece: "300",
  Cameroon: "120",
  Zimbabwe: "716",
  Montenegro: "499",
  Bahamas: "044",
  Kenya: "404",
  Spain: "724",
  "Trinidad and Tobago": "780",
  Turkey: "792",
  Malawi: "454",
  Croatia: "191",
  Bulgaria: "100",
  Mongolia: "496",
  "Czech Republic": "203",
  Pakistan: "586",
  Kyrgyzstan: "417",
  India: "356",
  Guyana: "328",
  Israel: "376",
  Senegal: "686",
  Albania: "008",
  Angola: "024",
  Belize: "084",
  Bolivia: "068",
  "Bosnia and Herzegovina": "070",
  Egypt: "818",
  Guatemala: "320",
  Iraq: "368",
  Laos: "418",
  Libya: "434",
  Lithuania: "440",
  Malaysia: "458",
  Malta: "470",
  Monaco: "492",
  Morocco: "504",
  Namibia: "516",
  Nepal: "524",
  Paraguay: "600",
  Serbia: "688",
  "Sierra Leone": "694",
  Slovenia: "705",
  Syria: "760",
  Tajikistan: "762",
  Tanzania: "834",
  Tunisia: "788",
  Vietnam: "704",
  Zambia: "894",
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

/* --------------------- era-adjusted ratings ----------------------- */
/* Raw ratings compare a fighter against the whole century at once,   */
/* which quietly punishes fighters from deep or weak eras and flatters */
/* fighters from top-heavy ones. The era-adjusted view asks a fairer   */
/* question: how far above or below the fighters of his own time did   */
/* this man stand?                                                     */
/*                                                                     */
/* Cohort: the app's five era bands above. A fighter belongs to the    */
/* band containing his peak year, where peak year is his first title   */
/* year, or the midpoint of his career if he never held a title.       */
/* Decade cohorts were considered and rejected: the 1910s cohort has   */
/* 3 fighters and the 1920s has 8, and a z-score over a handful of     */
/* men is noise, not measurement. The era bands hold 39 to 74          */
/* fighters each.                                                      */
/*                                                                     */
/* Formula, per rating and per cohort:                                 */
/*   z = (raw rating - cohort mean) / cohort standard deviation        */
/*   era-adjusted = clamp(50 + 15 x z, 1, 99)                          */
/* So the average fighter of an era scores 50, one standard deviation  */
/* above his era scores 65, two above scores 80. The adjusted overall  */
/* is the mean of the five adjusted ratings, clamped the same way.     */
/*                                                                     */
/* Limits, stated plainly: this rescales within an era, it does not    */
/* prove the eras were equal. A 90 era-adjusted in a thin era is a     */
/* claim about dominance over contemporaries, not a claim that the     */
/* fighter beats a 90 raw from a deep era. Raw stays the default.      */

export type RatingMode = "raw" | "era";

export interface RatingSet {
  power: number;
  chin: number;
  ringIQ: number;
  heart: number;
  prestige: number;
  resume: number;
  overall: number;
}

export function peakYear(f: Fighter): number {
  return f.firstTitleYear ?? Math.floor((f.careerStart + f.careerEnd) / 2);
}

export function cohortOf(f: Fighter) {
  return eraOf(peakYear(f));
}

const RATING_KEYS = ["power", "chin", "ringIQ", "heart", "prestige", "resume"] as const;

function buildEraAdjusted(): Map<string, RatingSet> {
  const cohorts = new Map<string, Fighter[]>();
  for (const f of FIGHTERS) {
    const key = cohortOf(f).key;
    const arr = cohorts.get(key) ?? [];
    arr.push(f);
    cohorts.set(key, arr);
  }
  // Mean and population standard deviation of each rating, per cohort.
  const stats = new Map<string, Record<string, { mean: number; sd: number }>>();
  for (const [key, members] of cohorts) {
    const per: Record<string, { mean: number; sd: number }> = {};
    for (const rk of RATING_KEYS) {
      const vals = members.map((m) => DERIVED.get(m.name)![rk]);
      const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
      const variance = vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length;
      per[rk] = { mean, sd: Math.sqrt(variance) };
    }
    stats.set(key, per);
  }
  const out = new Map<string, RatingSet>();
  for (const f of FIGHTERS) {
    const per = stats.get(cohortOf(f).key)!;
    const raw = DERIVED.get(f.name)!;
    const adj = {} as Record<(typeof RATING_KEYS)[number], number>;
    for (const rk of RATING_KEYS) {
      const { mean, sd } = per[rk];
      const z = sd > 0 ? (raw[rk] - mean) / sd : 0;
      adj[rk] = clamp99(50 + 15 * z);
    }
    out.set(f.name, {
      power: adj.power,
      chin: adj.chin,
      ringIQ: adj.ringIQ,
      heart: adj.heart,
      prestige: adj.prestige,
      resume: adj.resume,
      overall: clamp99(
        (adj.power + adj.chin + adj.ringIQ + adj.heart + adj.prestige) / 5
      ),
    });
  }
  return out;
}

export const ERA_ADJUSTED: Map<string, RatingSet> = buildEraAdjusted();

export function ratingsFor(name: string, mode: RatingMode): RatingSet {
  const d = DERIVED.get(name)!;
  if (mode === "raw") {
    return {
      power: d.power,
      chin: d.chin,
      ringIQ: d.ringIQ,
      heart: d.heart,
      prestige: d.prestige,
      resume: d.resume,
      overall: d.overall,
    };
  }
  return ERA_ADJUSTED.get(name)!;
}

export const COHORT_SIZES = ERAS.map((e) => ({
  label: e.label,
  from: e.from,
  to: e.to,
  count: FIGHTERS.filter((f) => cohortOf(f).key === e.key).length,
}));

export function topByPrestige(n: number): Fighter[] {
  return [...FIGHTERS]
    .sort((a, b) => DERIVED.get(b.name)!.prestige - DERIVED.get(a.name)!.prestige)
    .slice(0, n);
}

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

/* --------------------------- GOAT index --------------------------- */
/* One composite ranking of the whole roster, built only from numbers */
/* already in the app: the five derived ratings plus Resume, the      */
/* championship body of work (title defenses, total wins, and wins    */
/* over other dataset fighters, combined in derive()). The composite  */
/* is a weighted mean of the six components, with the weights         */
/* normalized by their sum, so the sliders in the GOAT view can be    */
/* set freely and the score stays on the familiar 1 to 99 scale.      */
/*                                                                    */
/* Default weights, chosen to mirror how legacy is usually argued:    */
/* Prestige carries the most (30), then Ring IQ (20), then Power and  */
/* Resume (15 each), then Chin and Heart (10 each). Every weight is   */
/* the user's to change; the defaults are a starting argument, not a  */
/* verdict. In era-adjusted mode all six components, Resume included, */
/* are the era-adjusted values, so the toggle means the same thing    */
/* here as everywhere else in the app.                                */

export type GoatComponentKey = "prestige" | "power" | "chin" | "ringIQ" | "heart" | "resume";

export const GOAT_COMPONENTS: { key: GoatComponentKey; label: string }[] = [
  { key: "prestige", label: "Prestige" },
  { key: "power", label: "Power" },
  { key: "chin", label: "Chin" },
  { key: "ringIQ", label: "Ring IQ" },
  { key: "heart", label: "Heart" },
  { key: "resume", label: "Resume" },
];

export const GOAT_DEFAULT_WEIGHTS: Record<GoatComponentKey, number> = {
  prestige: 30,
  ringIQ: 20,
  power: 15,
  resume: 15,
  chin: 10,
  heart: 10,
};

export function goatComponents(name: string, mode: RatingMode): Record<GoatComponentKey, number> {
  const r = ratingsFor(name, mode);
  return {
    prestige: r.prestige,
    power: r.power,
    chin: r.chin,
    ringIQ: r.ringIQ,
    heart: r.heart,
    resume: r.resume,
  };
}

export function goatScore(
  name: string,
  mode: RatingMode,
  weights: Record<GoatComponentKey, number>
): number {
  const total = GOAT_COMPONENTS.reduce((s, c) => s + Math.max(0, weights[c.key]), 0);
  if (total <= 0) return 0;
  const comps = goatComponents(name, mode);
  const sum = GOAT_COMPONENTS.reduce(
    (s, c) => s + comps[c.key] * Math.max(0, weights[c.key]),
    0
  );
  return sum / total;
}

export function strongestComponent(
  name: string,
  mode: RatingMode
): { key: GoatComponentKey; label: string; value: number } {
  const comps = goatComponents(name, mode);
  let best = GOAT_COMPONENTS[0];
  for (const c of GOAT_COMPONENTS) {
    if (comps[c.key] > comps[best.key]) best = c;
  }
  return { key: best.key, label: best.label, value: comps[best.key] };
}

export interface GoatRow {
  fighter: Fighter;
  score: number;
  strongest: { key: GoatComponentKey; label: string; value: number };
}

export function goatRanking(
  mode: RatingMode,
  weights: Record<GoatComponentKey, number>
): GoatRow[] {
  return FIGHTERS.map((fighter) => ({
    fighter,
    score: goatScore(fighter.name, mode, weights),
    strongest: strongestComponent(fighter.name, mode),
  })).sort((a, b) => b.score - a.score || b.fighter.wins - a.fighter.wins);
}
