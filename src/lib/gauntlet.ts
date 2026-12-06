import { BOUTS, FUN_FACTS } from "./details";
import { QUOTES } from "./quotes";
import {
  FIGHTERS,
  FIGHTS,
  Fighter,
  byName,
  cohortOf,
} from "./derived";

/* ------------------------------------------------------------------ */
/* The Gauntlet (v17): a ten-question boxing quiz built entirely      */
/* from the atlas's own data. Every question is generated from the    */
/* roster, the quote pages, the fun facts, the career timelines and   */
/* the legendary fights table, so every answer can be checked against */
/* the record the reader can open from the explanation. Nothing is    */
/* invented: distractors are drawn from the same division first,      */
/* then the same era cohort, then the whole roster, which is what     */
/* makes them plausible rather than random.                           */
/*                                                                    */
/* Rounds are seeded. The daily challenge seeds from the calendar     */
/* date, so every visitor on a given day faces the same ten           */
/* questions; free play seeds from the clock.                         */
/* ------------------------------------------------------------------ */

export interface GauntletQuestion {
  kind: string;
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  /* The fighter whose profile the explanation links to. */
  fighterName: string;
}

/* mulberry32: a small deterministic generator, so a seed always
   rebuilds the same round. */
export function rngFrom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const dailySeed = (d: Date): number =>
  d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();

type Rng = () => number;

function shuffle<T>(rng: Rng, arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const pick = <T,>(rng: Rng, arr: T[]): T => arr[Math.floor(rng() * arr.length)];

/* Plausible wrong answers: same division first, then the same era
   cohort, then anyone. Distinct, and never the subject himself. */
function distractorNames(subject: Fighter, n: number, rng: Rng): string[] {
  const out: string[] = [];
  const pools = [
    shuffle(rng, FIGHTERS.filter((f) => f.name !== subject.name && f.division === subject.division)),
    shuffle(rng, FIGHTERS.filter((f) => f.name !== subject.name && cohortOf(f).key === cohortOf(subject).key)),
    shuffle(rng, FIGHTERS.filter((f) => f.name !== subject.name)),
  ];
  for (const pool of pools) {
    for (const f of pool) {
      if (out.length >= n) return out;
      if (!out.includes(f.name)) out.push(f.name);
    }
  }
  return out;
}

function nameOptions(subject: Fighter, rng: Rng): { options: string[]; answerIndex: number } {
  const options = shuffle(rng, [subject.name, ...distractorNames(subject, 3, rng)]);
  return { options, answerIndex: options.indexOf(subject.name) };
}

const recordLine = (f: Fighter) =>
  `${f.wins} wins, ${f.losses} losses and ${f.draws} draws, ${f.kos} of the wins by knockout`;

/* ------------------------- question builders ---------------------- */

function quoteQuestion(rng: Rng): GauntletQuestion | null {
  const names = Object.keys(QUOTES).filter((n) => byName(n) && QUOTES[n].length > 0);
  if (names.length < 4) return null;
  const name = pick(rng, names);
  const fighter = byName(name)!;
  const quote = pick(rng, QUOTES[name]);
  // Quote pages make the most plausible wrong answers; fill any gaps
  // with the usual division and era distractors.
  const others = shuffle(rng, names.filter((n) => n !== name)).slice(0, 3);
  const extra = distractorNames(fighter, 3, rng).filter((n) => !others.includes(n));
  const distractors = [...others, ...extra].slice(0, 3);
  const options = shuffle(rng, [name, ...distractors]);
  return {
    kind: "Who said it",
    prompt: `Who said it? "${quote.text}"`,
    options,
    answerIndex: options.indexOf(name),
    explanation: `${name}. ${quote.context}. The line is carried on his quote page, sourced from Wikiquote.`,
    fighterName: name,
  };
}

function recordQuestion(rng: Rng): GauntletQuestion | null {
  const pool = shuffle(rng, FIGHTERS);
  for (const f of pool) {
    const clash = FIGHTERS.some(
      (o) => o.name !== f.name && o.wins === f.wins && o.losses === f.losses && o.draws === f.draws
    );
    if (clash) continue;
    const { options, answerIndex } = nameOptions(f, rng);
    return {
      kind: "Name the record",
      prompt: `Which fighter finished his career with a record of ${f.wins}-${f.losses}-${f.draws}?`,
      options,
      answerIndex,
      explanation: `${f.name}, the ${f.division} from ${f.country}: ${recordLine(f)}, across a career from ${f.careerStart} to ${f.careerEnd}.`,
      fighterName: f.name,
    };
  }
  return null;
}

const DIVISION_ORDER = [
  "Minimumweight", "Light Flyweight", "Flyweight", "Super Flyweight", "Bantamweight",
  "Super Bantamweight", "Featherweight", "Super Featherweight", "Lightweight",
  "Super Lightweight", "Welterweight", "Super Welterweight", "Middleweight",
  "Super Middleweight", "Light Heavyweight", "Cruiserweight", "Heavyweight",
];

function divisionQuestion(rng: Rng): GauntletQuestion | null {
  const f = pick(rng, FIGHTERS);
  const idx = DIVISION_ORDER.indexOf(f.division);
  const near = DIVISION_ORDER.filter((_, i) => i !== idx && Math.abs(i - idx) <= 3);
  const far = DIVISION_ORDER.filter((d) => d !== f.division && !near.includes(d));
  const distractors = [...shuffle(rng, near).slice(0, 2), ...shuffle(rng, far).slice(0, 1)];
  const options = shuffle(rng, [f.division, ...distractors]);
  return {
    kind: "The division",
    prompt: `In which division did ${f.name} make his name?`,
    options,
    answerIndex: options.indexOf(f.division),
    explanation: `${f.name} campaigned at ${f.division}, finishing ${f.wins}-${f.losses}-${f.draws} with ${f.titleDefenses} world title defenses.`,
    fighterName: f.name,
  };
}

function countryQuestion(rng: Rng): GauntletQuestion | null {
  const f = pick(rng, FIGHTERS);
  const counts = new Map<string, number>();
  for (const o of FIGHTERS) counts.set(o.country, (counts.get(o.country) ?? 0) + 1);
  const others = shuffle(
    rng,
    [...counts.keys()].filter((c) => c !== f.country).sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0)).slice(0, 24)
  ).slice(0, 3);
  const options = shuffle(rng, [f.country, ...others]);
  return {
    kind: "The homeland",
    prompt: `Which country did ${f.name} fight out of?`,
    options,
    answerIndex: options.indexOf(f.country),
    explanation: `${f.name} was born in ${f.birthCity}, ${f.country}, and fought as a ${f.division} from ${f.careerStart} to ${f.careerEnd}.`,
    fighterName: f.name,
  };
}

function boutQuestion(rng: Rng): GauntletQuestion | null {
  const names = Object.keys(BOUTS).filter((n) => byName(n));
  const name = pick(rng, names);
  const bouts = BOUTS[name];
  const titled = bouts.filter((b) => /title/i.test(b.note ?? ""));
  const bout = pick(rng, titled.length ? titled : bouts);
  const winner =
    bout.result === "W" ? name : bout.result === "L" ? bout.opponent : "It ended in a draw";
  const options = shuffle(rng, [name, bout.opponent, "It ended in a draw", "It was ruled a no contest"]);
  const method =
    bout.method && bout.rounds
      ? ` by ${bout.method} in round ${bout.rounds}`
      : bout.method
        ? ` by ${bout.method}`
        : "";
  return {
    kind: "Who won",
    prompt: `${name} met ${bout.opponent} in ${bout.year}. Who won?`,
    options,
    answerIndex: options.indexOf(winner),
    explanation:
      bout.result === "D"
        ? `Nobody: the ${bout.year} meeting ended in a draw. ${bout.note ?? ""}`.trim()
        : `${winner} won${method}. ${bout.note ?? ""}`.trim(),
    fighterName: name,
  };
}

function redact(text: string, f: Fighter): string {
  let out = text;
  const tokens = new Set<string>();
  tokens.add(f.name);
  if (f.nickname) tokens.add(f.nickname);
  for (const w of f.name.split(/[\s.]+/)) if (w.length >= 4) tokens.add(w);
  for (const w of (f.nickname ?? "").split(/[\s.]+/)) if (w.length >= 4) tokens.add(w);
  for (const t of [...tokens].sort((a, b) => b.length - a.length)) {
    const esc = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`\\b${esc}\\b`, "gi"), "_____");
  }
  return out;
}

function factQuestion(rng: Rng): GauntletQuestion | null {
  const names = Object.keys(FUN_FACTS).filter((n) => byName(n));
  const name = pick(rng, names);
  const fighter = byName(name)!;
  const fact = pick(rng, FUN_FACTS[name]);
  const { options, answerIndex } = nameOptions(fighter, rng);
  return {
    kind: "Whose story",
    prompt: `Which fighter is this story about? ${redact(fact, fighter)}`,
    options,
    answerIndex,
    explanation: `${name}. The full story sits on the Fun Facts page with the rest of his tales.`,
    fighterName: name,
  };
}

function decadeLabel(year: number): string {
  return `the ${Math.floor(year / 10) * 10}s`;
}

function titleDecadeQuestion(rng: Rng): GauntletQuestion | null {
  const pool = FIGHTERS.filter((f) => f.firstTitleYear !== null);
  const f = pick(rng, pool);
  const correct = decadeLabel(f.firstTitleYear!);
  const base = Math.floor(f.firstTitleYear! / 10) * 10;
  const options = shuffle(rng, [
    correct,
    decadeLabel(base - 10),
    decadeLabel(base + 10),
    decadeLabel(base + (rng() < 0.5 ? 20 : -20)),
  ]);
  return {
    kind: "The first crown",
    prompt: `In which decade did ${f.name} win his first world title?`,
    options,
    answerIndex: options.indexOf(correct),
    explanation: `${f.name} first held a world title in ${f.firstTitleYear}, and defended it ${f.titleDefenses} times in all.`,
    fighterName: f.name,
  };
}

function koKingQuestion(rng: Rng): GauntletQuestion | null {
  const division = pick(rng, DIVISION_ORDER);
  const pool = FIGHTERS.filter((f) => f.division === division && f.kos > 0);
  if (pool.length < 4) return null;
  const four = shuffle(rng, pool).slice(0, 4);
  const max = Math.max(...four.map((f) => f.kos));
  if (four.filter((f) => f.kos === max).length !== 1) return null;
  const winner = four.find((f) => f.kos === max)!;
  const options = shuffle(rng, four.map((f) => f.name));
  return {
    kind: "The knockout king",
    prompt: `Which of these ${division}s scored the most knockouts in his career?`,
    options,
    answerIndex: options.indexOf(winner.name),
    explanation:
      `${winner.name}, with ${winner.kos} knockouts. The others: ` +
      four
        .filter((f) => f.name !== winner.name)
        .map((f) => `${f.name} ${f.kos}`)
        .join(", ") +
      ".",
    fighterName: winner.name,
  };
}

function southpawQuestion(rng: Rng): GauntletQuestion | null {
  const division = pick(rng, shuffle(rng, DIVISION_ORDER));
  const pool = FIGHTERS.filter((f) => f.division === division);
  const lefties = pool.filter((f) => f.stance === "southpaw");
  const righties = pool.filter((f) => f.stance === "orthodox");
  if (!lefties.length || righties.length < 3) return null;
  const lefty = pick(rng, lefties);
  const four = shuffle(rng, [lefty, ...shuffle(rng, righties).slice(0, 3)]);
  const options = four.map((f) => f.name);
  return {
    kind: "The left hand",
    prompt: `Which of these ${division}s fought southpaw?`,
    options,
    answerIndex: options.indexOf(lefty.name),
    explanation: `${lefty.name} fought out of the southpaw stance. The other three were orthodox.`,
    fighterName: lefty.name,
  };
}

function nicknameQuestion(rng: Rng): GauntletQuestion | null {
  const pool = FIGHTERS.filter(
    (f) => f.nickname && f.nickname.trim().length >= 3 &&
      FIGHTERS.filter((o) => o.nickname === f.nickname).length === 1
  );
  if (!pool.length) return null;
  const f = pick(rng, pool);
  const { options, answerIndex } = nameOptions(f, rng);
  return {
    kind: "The nickname",
    prompt: `Which fighter was billed as "${f.nickname}"?`,
    options,
    answerIndex,
    explanation: `${f.name}, the ${f.division} from ${f.country}, fought from ${f.careerStart} to ${f.careerEnd} and finished ${f.wins}-${f.losses}-${f.draws}.`,
    fighterName: f.name,
  };
}

function fightVenueQuestion(rng: Rng): GauntletQuestion | null {
  const fight = pick(rng, FIGHTS);
  const cities = [...new Set(FIGHTS.map((x) => x.city))].filter((c) => c !== fight.city);
  const options = shuffle(rng, [fight.city, ...shuffle(rng, cities).slice(0, 3)]);
  const subject = byName(fight.fighterA) ?? byName(fight.fighterB);
  return {
    kind: "The room",
    prompt: `"${fight.name}" (${fight.fighterA} vs ${fight.fighterB}, ${fight.year}) was fought in which city?`,
    options,
    answerIndex: options.indexOf(fight.city),
    explanation: `${fight.city}, at the ${fight.venue}. ${fight.result}`,
    fighterName: subject?.name ?? fight.fighterA,
  };
}

const BUILDERS = [
  quoteQuestion,
  recordQuestion,
  divisionQuestion,
  countryQuestion,
  boutQuestion,
  factQuestion,
  titleDecadeQuestion,
  koKingQuestion,
  southpawQuestion,
  nicknameQuestion,
  fightVenueQuestion,
];

/* Build a round of n questions from a seed. Builders are visited in
   a shuffled order so the mix of kinds varies, and a subject is
   never asked about twice in one round. */
export function buildRound(seed: number, n = 10): GauntletQuestion[] {
  const rng = rngFrom(seed);
  const out: GauntletQuestion[] = [];
  const usedSubjects = new Set<string>();
  const usedKinds = new Set<string>();
  let guard = 0;
  while (out.length < n && guard++ < 600) {
    const order = shuffle(rng, BUILDERS);
    for (const build of order) {
      if (out.length >= n) break;
      const q = build(rng);
      if (!q) continue;
      if (usedSubjects.has(q.fighterName) && guard > 120) {
        // Late in the search, allow a repeat subject rather than a
        // short round; kinds still vary.
      } else if (usedSubjects.has(q.fighterName)) {
        continue;
      }
      if (usedKinds.has(q.kind) && out.length < n - 2 && rng() < 0.6) continue;
      usedSubjects.add(q.fighterName);
      usedKinds.add(q.kind);
      out.push(q);
    }
  }
  return out;
}
