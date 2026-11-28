// Dataset validation for Sweet Science Empire.
// Run with: npm test
// Checks required fields, internal consistency of records, coordinate
// ranges, duplicates, and career span sanity. Also writes the derived
// nations summary to src/data/nations.json.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fighters = JSON.parse(readFileSync(join(root, "src/data/fighters.json"), "utf8"));
const fights = JSON.parse(readFileSync(join(root, "src/data/fights.json"), "utf8"));
const gyms = JSON.parse(readFileSync(join(root, "src/data/gyms.json"), "utf8"));
const bouts = JSON.parse(readFileSync(join(root, "src/data/bouts.json"), "utf8"));

let failures = 0;
const fail = (msg) => {
  failures++;
  console.error("FAIL:", msg);
};

const required = [
  "name", "nickname", "country", "birthCity", "lat", "lon", "born", "stance",
  "division", "wins", "losses", "draws", "kos", "koLosses", "titleDefenses",
  "firstTitleYear", "careerStart", "careerEnd", "notableWins", "status",
];

const names = new Set();
const DIVISIONS = [
  "Heavyweight", "Cruiserweight", "Light Heavyweight", "Super Middleweight",
  "Middleweight", "Super Welterweight", "Welterweight", "Super Lightweight",
  "Lightweight", "Super Featherweight", "Featherweight", "Super Bantamweight",
  "Bantamweight", "Super Flyweight", "Flyweight", "Light Flyweight",
  "Minimumweight",
];
// Must match COUNTRY_ID in src/lib/derived.ts: a fighter whose country is
// missing here renders as a dot on the map but his country never colors in.
const COUNTRIES = [
  "United States", "Mexico", "United Kingdom", "Philippines", "Cuba",
  "Panama", "Argentina", "Puerto Rico", "Ukraine", "Russia", "Kazakhstan",
  "Japan", "Thailand", "Italy", "Germany", "Sweden", "Algeria", "Nigeria",
  "Ghana", "Jamaica", "United States Virgin Islands", "Nicaragua", "Canada",
  "Australia", "Ireland", "Denmark", "China", "New Zealand", "Brazil",
  "Armenia", "Democratic Republic of the Congo", "Saudi Arabia", "France",
  "Poland", "Romania", "Hungary", "Colombia", "Venezuela", "South Africa",
  "Indonesia", "South Korea", "Netherlands", "Norway",
];
for (const f of fighters) {
  for (const k of required) {
    if (!(k in f)) fail(`${f.name ?? "?"}: missing field ${k}`);
  }
  if (names.has(f.name)) fail(`${f.name}: duplicate name`);
  names.add(f.name);
  if (!DIVISIONS.includes(f.division)) fail(`${f.name}: unknown division ${f.division}`);
  if (!COUNTRIES.includes(f.country)) fail(`${f.name}: country ${f.country} has no map id`);
  if (!["orthodox", "southpaw"].includes(f.stance)) fail(`${f.name}: bad stance ${f.stance}`);
  if (!["legend", "active", "recent"].includes(f.status)) fail(`${f.name}: bad status ${f.status}`);
  if (f.kos > f.wins) fail(`${f.name}: KOs ${f.kos} exceed wins ${f.wins}`);
  if (f.koLosses > f.losses) fail(`${f.name}: stoppage losses ${f.koLosses} exceed losses ${f.losses}`);
  if (f.wins < 0 || f.losses < 0 || f.draws < 0) fail(`${f.name}: negative record value`);
  if (f.lat < -90 || f.lat > 90 || f.lon < -180 || f.lon > 180)
    fail(`${f.name}: coordinates out of range`);
  if (f.careerEnd < f.careerStart) fail(`${f.name}: career ends before it starts`);
  if (f.careerStart < 1926 - 20 || f.careerEnd > 2026)
    fail(`${f.name}: career span ${f.careerStart}-${f.careerEnd} outside expected range`);
  if (f.firstTitleYear !== null && (f.firstTitleYear < f.careerStart || f.firstTitleYear > f.careerEnd))
    fail(`${f.name}: first title year ${f.firstTitleYear} outside career`);
  if (!Array.isArray(f.notableWins) || f.notableWins.length < 2)
    fail(`${f.name}: needs at least 2 notable wins`);
  if (f.titleDefenses < 0 || f.titleDefenses > 30)
    fail(`${f.name}: title defenses ${f.titleDefenses} implausible`);
  if (f.wins + f.losses + f.draws < 5) fail(`${f.name}: suspiciously few bouts`);
}

if (fighters.length < 250)
  fail(`roster has ${fighters.length} fighters, expected at least 250 after the v3 expansion`);

for (const f of fights) {
  for (const k of ["name", "year", "fighterA", "fighterB", "result", "venue", "city", "country", "lat", "lon", "significance"]) {
    if (!(k in f)) fail(`fight ${f.name ?? "?"}: missing field ${k}`);
  }
  if (f.year < 1926 || f.year > 2026) fail(`fight ${f.name}: year ${f.year} out of range`);
  if (f.lat < -90 || f.lat > 90 || f.lon < -180 || f.lon > 180)
    fail(`fight ${f.name}: coordinates out of range`);
  if (f.significance < 1 || f.significance > 100)
    fail(`fight ${f.name}: significance ${f.significance} out of range`);
}

for (const g of gyms) {
  for (const k of ["name", "type", "city", "country", "lat", "lon", "note"]) {
    if (!(k in g)) fail(`gym ${g.name ?? "?"}: missing field ${k}`);
  }
  if (!["gym", "arena"].includes(g.type)) fail(`gym ${g.name}: bad type ${g.type}`);
  if (g.lat < -90 || g.lat > 90 || g.lon < -180 || g.lon > 180)
    fail(`gym ${g.name}: coordinates out of range`);
}

// Nations summary, derived from the fighters table.
const nations = {};
for (const f of fighters) {
  const n = (nations[f.country] ??= {
    country: f.country,
    fighters: 0,
    wins: 0,
    kos: 0,
    titleDefenses: 0,
    southpaws: 0,
  });
  n.fighters++;
  n.wins += f.wins;
  n.kos += f.kos;
  n.titleDefenses += f.titleDefenses;
  if (f.stance === "southpaw") n.southpaws++;
}
const nationsList = Object.values(nations)
  .map((n) => ({ ...n, koRate: n.wins ? +(n.kos / n.wins).toFixed(3) : 0 }))
  .sort((a, b) => b.fighters - a.fighters);
writeFileSync(
  join(root, "src/data/nations.json"),
  JSON.stringify(nationsList, null, 1) + "\n"
);

// Career timeline bouts (v2, extended in v3.1). The timelines were built
// for the 50 highest Prestige fighters of the v2 roster. The v3 expansion
// pushed new fighters into the Prestige top 50, and v3.1 added timelines
// for every one of them without removing any of the original fifty, so
// the set now holds 62 fighters. So the checks here are: the set holds
// exactly 62 fighters, every fighter in the current Prestige top 50 has
// a timeline (Prestige computed with the same formula as
// src/lib/derived.ts), every timeline fighter exists in the roster, and
// every timeline is internally sound (fields, chronology, years inside
// the career, and W/L/D counts that never exceed the man's real record).
const byFighterName = new Map(fighters.map((f) => [f.name, f]));
if (Object.keys(bouts).length !== 62)
  fail(`bouts: expected 62 timeline fighters, found ${Object.keys(bouts).length}`);
const clamp99 = (v) => Math.max(1, Math.min(99, Math.round(v)));
const prestigeOf = (f) => {
  const totalBouts = f.wins + f.losses + f.draws;
  const longevity = Math.max(1, f.careerEnd - f.careerStart + 1);
  const namedWins = f.notableWins.filter((n) => byFighterName.has(n)).length;
  return clamp99(
    f.titleDefenses * 2.1 +
      namedWins * 7 +
      f.wins * 0.22 +
      (f.losses === 0 && totalBouts >= 15 ? 12 : 0) +
      Math.min(10, longevity * 0.35)
  );
};
const top50Names = [...fighters]
  .sort((a, b) => prestigeOf(b) - prestigeOf(a))
  .slice(0, 50)
  .map((f) => f.name);
for (const name of top50Names) {
  if (!(name in bouts)) fail(`bouts: top 50 Prestige fighter ${name} has no timeline`);
}
for (const name of Object.keys(bouts)) {
  if (!byFighterName.has(name)) fail(`bouts: ${name} is not a fighter in the dataset`);
}
const BOUT_METHODS = ["KO", "TKO", "RTD", "DQ", "UD", "SD", "MD", "PTS"];
let boutCount = 0;
for (const [name, list] of Object.entries(bouts)) {
  const f = byFighterName.get(name);
  if (!f) continue;
  if (!Array.isArray(list) || list.length < 5 || list.length > 20)
    fail(`bouts: ${name} has ${Array.isArray(list) ? list.length : "no"} bouts, expected 5 to 20`);
  const counts = { W: 0, L: 0, D: 0 };
  let lastYear = 0;
  for (const b of list) {
    boutCount++;
    for (const k of ["year", "opponent", "result"]) {
      if (!(k in b)) fail(`bouts: ${name}: bout missing field ${k}`);
    }
    if (!["W", "L", "D"].includes(b.result)) fail(`bouts: ${name}: bad result ${b.result}`);
    else counts[b.result]++;
    if (typeof b.opponent !== "string" || b.opponent.length === 0)
      fail(`bouts: ${name}: empty opponent`);
    if (b.year < f.careerStart || b.year > f.careerEnd)
      fail(`bouts: ${name}: bout year ${b.year} vs ${b.opponent} outside career ${f.careerStart}-${f.careerEnd}`);
    if (b.year < lastYear) fail(`bouts: ${name}: bouts out of chronological order at ${b.year}`);
    lastYear = b.year;
    if (b.method !== null && b.method !== undefined && !BOUT_METHODS.includes(b.method))
      fail(`bouts: ${name}: bad method ${b.method} vs ${b.opponent}`);
    if (b.rounds !== null && b.rounds !== undefined && (!Number.isInteger(b.rounds) || b.rounds < 1 || b.rounds > 15))
      fail(`bouts: ${name}: bad rounds ${b.rounds} vs ${b.opponent}`);
    if (b.note !== undefined && typeof b.note !== "string")
      fail(`bouts: ${name}: note must be a string vs ${b.opponent}`);
  }
  if (counts.W > f.wins) fail(`bouts: ${name}: timeline wins ${counts.W} exceed record wins ${f.wins}`);
  if (counts.L > f.losses) fail(`bouts: ${name}: timeline losses ${counts.L} exceed record losses ${f.losses}`);
  if (counts.D > f.draws) fail(`bouts: ${name}: timeline draws ${counts.D} exceed record draws ${f.draws}`);
}

console.log(
  `fighters: ${fighters.length}, fights: ${fights.length}, gyms/arenas: ${gyms.length}, nations: ${nationsList.length}, timelines: ${Object.keys(bouts).length} fighters, ${boutCount} key bouts`
);
if (failures > 0) {
  console.error(`${failures} validation failure(s)`);
  process.exit(1);
}
console.log("All dataset checks passed.");
