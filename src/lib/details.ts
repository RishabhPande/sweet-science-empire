import boutsRaw from "../data/bouts.json";
import funFactsRaw from "../data/funfacts.json";
import imagesRaw from "../data/images.json";

/* ------------------------------------------------------------------ */
/* The detail datasets (v15 split).                                    */
/*                                                                     */
/* Photographs, career-timeline bouts and fun facts live here, apart   */
/* from the core atlas data in derived.ts, so the entry chunk that     */
/* every visitor downloads first carries only the roster, the rooms    */
/* and the ratings. This module is imported by the views that render   */
/* photographs, timelines and facts (the gallery, profiles, the        */
/* fighter card, the daily band) and arrives as a lazy chunk the       */
/* first time one of them opens. The landing hero and the small        */
/* counts the shell needs stay in derived.ts, backed by hero.json      */
/* and fact-index.json, which the validator locks to these files.      */
/* ------------------------------------------------------------------ */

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

