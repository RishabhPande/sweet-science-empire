// Dataset validation for Sweet Science Empire.
// Run with: npm test
// Checks required fields, internal consistency of records, coordinate
// ranges, duplicates, and career span sanity. Also writes the derived
// nations summary to src/data/nations.json.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fighters = JSON.parse(readFileSync(join(root, "src/data/fighters.json"), "utf8"));
const fights = JSON.parse(readFileSync(join(root, "src/data/fights.json"), "utf8"));
const gyms = JSON.parse(readFileSync(join(root, "src/data/gyms.json"), "utf8"));
const bouts = JSON.parse(readFileSync(join(root, "src/data/bouts.json"), "utf8"));
const funfacts = JSON.parse(readFileSync(join(root, "src/data/funfacts.json"), "utf8"));
const lineage = JSON.parse(readFileSync(join(root, "src/data/lineage.json"), "utf8"));
const upcoming = JSON.parse(readFileSync(join(root, "src/data/upcoming.json"), "utf8"));
const recent = JSON.parse(readFileSync(join(root, "src/data/recent.json"), "utf8"));
const venues = JSON.parse(readFileSync(join(root, "src/data/venues.json"), "utf8"));
const images = JSON.parse(readFileSync(join(root, "src/data/images.json"), "utf8"));
const quotes = JSON.parse(readFileSync(join(root, "src/data/quotes.json"), "utf8"));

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
  "Indonesia", "South Korea", "Netherlands", "Norway", "Belgium",
  "Costa Rica", "Latvia", "Uganda", "Uzbekistan", "Dominican Republic",
  "Peru", "Uruguay", "Finland", "Greece", "Cameroon", "Zimbabwe",
  "Montenegro", "Bahamas", "Kenya", "Spain", "Trinidad and Tobago",
  "Turkey", "Malawi", "Croatia", "Bulgaria", "Mongolia", "Czech Republic",
  "Pakistan", "Kyrgyzstan", "India", "Guyana", "Israel", "Senegal",
  "Albania", "Angola", "Belize", "Bolivia", "Bosnia and Herzegovina",
  "Egypt", "Guatemala", "Iraq", "Laos", "Libya", "Lithuania", "Malaysia",
  "Malta", "Monaco", "Morocco", "Namibia", "Nepal", "Paraguay", "Serbia",
  "Sierra Leone", "Slovenia", "Somalia", "Syria", "Tajikistan", "Tanzania",
  "Tunisia", "Vietnam", "Zambia",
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

if (fighters.length < 390)
  fail(`roster has ${fighters.length} fighters, expected at least 390 after the v5 expansion`);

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
// the set held 62 fighters; v4.1 added Frazier, Tyson and Leonard to
// close the famous gaps in the rivalry web, so it held 65; v5 added
// timelines for Halmich, Serrano, Koseki, Torres and Narvaez, plus
// Shields and McCallum, whom the bigger roster pushed into the top 50,
// so it held 72; v6 added Elorde, Veeraphol, Vitali Klitschko and
// Braekhus, pushed into the top 50 by the v6 roster, and v6 also added timelines for Fritzie Zivic and Maxie Rosenbloom, so it now holds 78;
// v14 added Siriporn Thaweesuk, whom the v14 roster expansion pushed
// into the top 50, so it now holds 79.
// The checks here are: the set holds
// exactly 79 fighters, every fighter in the current Prestige top 50 has
// a timeline (Prestige computed with the same formula as
// src/lib/derived.ts), every timeline fighter exists in the roster, and
// every timeline is internally sound (fields, chronology, years inside
// the career, and W/L/D counts that never exceed the man's real record).
const byFighterName = new Map(fighters.map((f) => [f.name, f]));
if (Object.keys(bouts).length !== 79)
  fail(`bouts: expected 79 timeline fighters, found ${Object.keys(bouts).length}`);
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

// Fun facts (v5.1). Coverage is exactly the Prestige top 25 (same formula
// and stable sort as topByPrestige in src/lib/derived.ts): every one of
// those fighters must have an entry, every entry must belong to a roster
// fighter, each entry must hold at least 15 facts (the first three are
// the career facts, the rest lesser-known material), and no fact may
// carry an em-dash or en-dash.
const top25Names = [...fighters]
  .sort((a, b) => prestigeOf(b) - prestigeOf(a))
  .slice(0, 25)
  .map((f) => f.name);
let funFactCount = 0;
for (const name of top25Names) {
  if (!(name in funfacts))
    fail(`funfacts: top 25 Prestige fighter ${name} has no fun facts entry`);
}
for (const [name, facts] of Object.entries(funfacts)) {
  if (!byFighterName.has(name)) fail(`funfacts: ${name} is not a fighter in the dataset`);
  if (!Array.isArray(facts)) {
    fail(`funfacts: ${name}: entry is not a list`);
    continue;
  }
  if (facts.length < 15)
    fail(`funfacts: ${name} has ${facts.length} facts, expected at least 15`);
  for (const fact of facts) {
    funFactCount++;
    if (typeof fact !== "string" || fact.trim().length === 0)
      fail(`funfacts: ${name}: empty or non-string fact`);
    else if (/[—–]/.test(fact))
      fail(`funfacts: ${name}: fact contains an em-dash or en-dash: ${fact.slice(0, 60)}...`);
  }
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

// Lineal heavyweight lineage (v4). The chain must be internally sound:
// every link carries its fields, reign years never run backwards, every
// non-vacancy link names the previous holder as the man beaten for the
// crown, the title fight's details match that claim (opponent, year the
// reign began, a real method, a sane round count), every vacancy is
// explained by a note, and a holder's name is spelled one way throughout.
if (!Array.isArray(lineage) || lineage.length < 30)
  fail(`lineage: expected at least 30 links, found ${Array.isArray(lineage) ? lineage.length : "none"}`);
if (Array.isArray(lineage) && lineage.length > 0) {
  if (lineage[0].holder !== "Gene Tunney")
    fail(`lineage: chain must open with Gene Tunney, found ${lineage[0].holder}`);
  if (lineage[lineage.length - 1].holder !== "Oleksandr Usyk")
    fail(`lineage: chain must close with Oleksandr Usyk, found ${lineage[lineage.length - 1].holder}`);
}
const holderSpellings = new Map();
let prevLink = null;
let prevFrom = -Infinity;
let lineageInRoster = 0;
for (const link of lineage) {
  for (const k of ["holder", "from", "to", "wonFrom", "wonFight"]) {
    if (!(k in link)) fail(`lineage: ${link.holder ?? "?"}: missing field ${k}`);
  }
  if (link.from > link.to)
    fail(`lineage: ${link.holder}: reign ${link.from}-${link.to} ends before it starts`);
  if (link.from < prevFrom)
    fail(`lineage: ${link.holder}: reign starts ${link.from}, before the previous link's ${prevFrom}`);
  prevFrom = link.from;
  const norm = String(link.holder).toLowerCase().replace(/\s+/g, " ").trim();
  if (holderSpellings.has(norm) && holderSpellings.get(norm) !== link.holder)
    fail(`lineage: holder spelled two ways: "${holderSpellings.get(norm)}" and "${link.holder}"`);
  holderSpellings.set(norm, link.holder);
  if (byFighterName.has(link.holder)) lineageInRoster++;
  if (link.wonFrom === null) {
    if (typeof link.note !== "string" || link.note.length === 0)
      fail(`lineage: ${link.holder} takes a vacant crown with no note explaining the vacancy`);
  } else if (prevLink && link.wonFrom !== prevLink.holder) {
    fail(`lineage: ${link.holder} won the crown from ${link.wonFrom}, but the previous holder is ${prevLink.holder}`);
  }
  if (link.wonFight !== null && link.wonFight !== undefined) {
    const wf = link.wonFight;
    if (link.wonFrom !== null && wf.opponent !== link.wonFrom)
      fail(`lineage: ${link.holder}: title fight opponent ${wf.opponent} is not the man he won the crown from (${link.wonFrom})`);
    if (wf.year !== link.from)
      fail(`lineage: ${link.holder}: title fight year ${wf.year} does not match the reign start ${link.from}`);
    if (!BOUT_METHODS.includes(wf.method))
      fail(`lineage: ${link.holder}: bad title fight method ${wf.method}`);
    if (!Number.isInteger(wf.rounds) || wf.rounds < 1 || wf.rounds > 15)
      fail(`lineage: ${link.holder}: bad title fight rounds ${wf.rounds}`);
  }
  prevLink = link;
}

// Rivalry derivation inputs (v4). The web in src/lib/rivalries.ts counts
// a fight once by matching the two timelines' records of it, which only
// works when paired records mirror each other. Where a pairing in one
// year is recorded exactly once by each man, the results must mirror
// (W against L, D against D). Years where a pair fought twice, or where
// only one man kept the fight, are the derivation's problem, not a data
// error, and are skipped here.
const pairYearRecords = new Map();
for (const [name, list] of Object.entries(bouts)) {
  for (const b of list) {
    if (!(b.opponent in bouts)) continue;
    const key = `${[name, b.opponent].sort().join(" vs ")}|${b.year}`;
    const group = pairYearRecords.get(key) ?? [];
    group.push({ owner: name, result: b.result });
    pairYearRecords.set(key, group);
  }
}
const RESULT_MIRROR = { W: "L", L: "W", D: "D" };
let mirroredPairs = 0;
for (const [key, group] of pairYearRecords) {
  if (group.length === 2 && group[0].owner !== group[1].owner) {
    mirroredPairs++;
    if (RESULT_MIRROR[group[0].result] !== group[1].result)
      fail(`rivalries: ${key} records do not mirror (${group[0].result} vs ${group[1].result})`);
  }
}

// Upcoming schedule and recent results (v4.1). Both files are hand
// compiled snapshots with a lastUpdated stamp. The checks are
// structural: the stamp and every fight's date must be a real ISO
// calendar date, upcoming dates must run ascending and recent dates
// descending, the required fields must be present and non-empty, and a
// recent fight's scorecards must be either null (no report published
// all three) or exactly three score strings.
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const isRealDate = (s) =>
  typeof s === "string" && ISO_DATE.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));
for (const [label, file] of [["upcoming", upcoming], ["recent", recent]]) {
  if (!isRealDate(file.lastUpdated))
    fail(`${label}: lastUpdated ${file.lastUpdated} is not a valid ISO date`);
  if (!Array.isArray(file.fights) || file.fights.length === 0)
    fail(`${label}: fights must be a non-empty array`);
}
if (Array.isArray(upcoming.fights)) {
  let prev = "";
  for (const f of upcoming.fights) {
    const tag = `upcoming: ${f.fighterA ?? "?"} vs ${f.fighterB ?? "?"}`;
    for (const k of ["date", "fighterA", "fighterB", "venue", "city", "watch"]) {
      if (typeof f[k] !== "string" || f[k].length === 0)
        fail(`${tag}: missing or empty field ${k}`);
    }
    if (!("stakes" in f) || !("note" in f)) fail(`${tag}: stakes and note fields must be present`);
    if (!isRealDate(f.date)) fail(`${tag}: date ${f.date} is not a valid ISO date`);
    if (f.date < prev) fail(`${tag}: dates out of ascending order at ${f.date}`);
    prev = f.date;
  }
}
const RESULT_METHODS = ["KO", "TKO", "RTD", "DQ", "UD", "SD", "MD", "PTS"];
if (Array.isArray(recent.fights)) {
  let prev = "9999-99-99";
  for (const f of recent.fights) {
    const tag = `recent: ${f.fighterA ?? "?"} vs ${f.fighterB ?? "?"}`;
    for (const k of ["date", "fighterA", "fighterB", "winner", "method", "venue", "city", "summary"]) {
      if (typeof f[k] !== "string" || f[k].length === 0)
        fail(`${tag}: missing or empty field ${k}`);
    }
    if (!("round" in f) || !("stakes" in f) || !("scorecards" in f))
      fail(`${tag}: round, stakes and scorecards fields must be present`);
    if (!isRealDate(f.date)) fail(`${tag}: date ${f.date} is not a valid ISO date`);
    if (f.date > prev) fail(`${tag}: dates out of descending order at ${f.date}`);
    prev = f.date;
    if (f.winner !== f.fighterA && f.winner !== f.fighterB)
      fail(`${tag}: winner ${f.winner} is neither fighter`);
    if (!RESULT_METHODS.includes(f.method)) fail(`${tag}: bad method ${f.method}`);
    if (f.round !== null && (!Number.isInteger(f.round) || f.round < 1 || f.round > 15))
      fail(`${tag}: bad round ${f.round}`);
    if (
      f.scorecards !== null &&
      (!Array.isArray(f.scorecards) ||
        f.scorecards.length !== 3 ||
        f.scorecards.some((s) => typeof s !== "string" || !/^\d{1,3}-\d{1,3}$/.test(s)))
    )
      fail(`${tag}: scorecards must be null or exactly three score strings`);
  }
}

// Venues (v8, extended in v14). Exactly 43 rooms. Every venue carries its facts (city,
// country, capacity, opened, closed), a significance note with no
// em-dash or en-dash, and 2 to 4 iconic fights with a year and a
// one-line note each. A venue either carries a complete Commons photo
// set (image URL on upload.wikimedia.org or thumb.wikimedia.org, a
// photographer credit naming a free license, and the Commons file
// page) or carries all three as null and renders a poster placeholder.
if (!Array.isArray(venues) || venues.length !== 53)
  fail(`venues: expected exactly 53 venues after the v15 expansion, found ${Array.isArray(venues) ? venues.length : "none"}`);
const venueNames = new Set();
let venueFightCount = 0;
let venuePhotoCount = 0;
const FREE_LICENSE = /CC0|CC BY|public domain/i;
for (const v of venues ?? []) {
  const tag = `venues: ${v.name ?? "?"}`;
  for (const k of ["name", "city", "country", "capacity", "opened", "closed", "note", "image", "imageCredit", "imageSource", "fights"]) {
    if (!(k in v)) fail(`${tag}: missing field ${k}`);
  }
  if (venueNames.has(v.name)) fail(`${tag}: duplicate venue name`);
  venueNames.add(v.name);
  if (typeof v.city !== "string" || v.city.length === 0) fail(`${tag}: empty city`);
  if (typeof v.country !== "string" || v.country.length === 0) fail(`${tag}: empty country`);
  if (!Number.isInteger(v.capacity) || v.capacity < 500 || v.capacity > 150000)
    fail(`${tag}: implausible capacity ${v.capacity}`);
  if (!Number.isInteger(v.opened) || v.opened < 1800 || v.opened > 2026)
    fail(`${tag}: implausible opened year ${v.opened}`);
  if (v.closed !== null && (!Number.isInteger(v.closed) || v.closed < v.opened || v.closed > 2026))
    fail(`${tag}: closed year ${v.closed} inconsistent with opened ${v.opened}`);
  if (typeof v.note !== "string" || v.note.trim().length < 40)
    fail(`${tag}: significance note missing or too short`);
  else if (/[—–]/.test(v.note)) fail(`${tag}: note contains an em-dash or en-dash`);
  const photoFields = [v.image, v.imageCredit, v.imageSource];
  if (photoFields.every((x) => x === null)) {
    // Pictureless venue: allowed, renders the poster placeholder.
  } else if (photoFields.every((x) => typeof x === "string" && x.length > 0)) {
    venuePhotoCount++;
    if (!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(v.image))
      fail(`${tag}: image is not a Wikimedia URL: ${v.image}`);
    if (!/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(v.imageSource))
      fail(`${tag}: image source is not a Commons file page: ${v.imageSource}`);
    if (!FREE_LICENSE.test(v.imageCredit))
      fail(`${tag}: image credit names no free license: ${v.imageCredit}`);
  } else {
    fail(`${tag}: image, imageCredit and imageSource must be all set or all null`);
  }
  if (!Array.isArray(v.fights) || v.fights.length < 2 || v.fights.length > 4)
    fail(`${tag}: has ${Array.isArray(v.fights) ? v.fights.length : "no"} iconic fights, expected 2 to 4`);
  for (const f of v.fights ?? []) {
    venueFightCount++;
    for (const k of ["year", "fighterA", "fighterB", "note"]) {
      if (!(k in f)) fail(`${tag}: iconic fight missing field ${k}`);
    }
    if (!Number.isInteger(f.year) || f.year < 1900 || f.year > 2026)
      fail(`${tag}: iconic fight year ${f.year} out of range`);
    if (Number.isInteger(f.year) && Number.isInteger(v.opened) && f.year < v.opened)
      fail(`${tag}: iconic fight in ${f.year} predates the venue opening in ${v.opened}`);
    if (Number.isInteger(f.year) && v.closed !== null && Number.isInteger(v.closed) && f.year > v.closed)
      fail(`${tag}: iconic fight in ${f.year} is after the venue closed in ${v.closed}`);
    if (typeof f.fighterA !== "string" || f.fighterA.length === 0)
      fail(`${tag}: iconic fight has an empty fighterA`);
    if (typeof f.fighterB !== "string" || f.fighterB.length === 0)
      fail(`${tag}: iconic fight has an empty fighterB`);
    if (typeof f.note !== "string" || f.note.trim().length < 20)
      fail(`${tag}: iconic fight ${f.fighterA} vs ${f.fighterB} note missing or too short`);
    else if (/[—–]/.test(f.note))
      fail(`${tag}: iconic fight ${f.fighterA} vs ${f.fighterB} note contains an em-dash or en-dash`);
  }
}

// Search integrity (v8). The Search view matches on fighter name,
// nickname, country, division and birthplace, on fun fact text, and on
// venue name, city, country and iconic-fight names. The fighter fields
// are already required and non-nullable above; here we assert the text
// fields are usable strings, every fun fact is searchable text, and
// every venue is reachable by its name, city and country tokens.
for (const f of fighters) {
  for (const k of ["name", "nickname", "country", "division", "birthCity"]) {
    if (typeof f[k] !== "string")
      fail(`search: ${f.name ?? "?"}: field ${k} is not a string, search cannot index it`);
  }
}
for (const [name, facts] of Object.entries(funfacts)) {
  if (!Array.isArray(facts) || facts.some((x) => typeof x !== "string" || x.trim().length === 0))
    fail(`search: fun facts for ${name} are not all searchable strings`);
}
for (const v of venues ?? []) {
  for (const k of ["name", "city", "country"]) {
    if (typeof v[k] !== "string" || v[k].trim().length === 0)
      fail(`search: venue ${v.name ?? "?"}: field ${k} is empty, search cannot index it`);
  }
}

// Iconic images (v9). The photography layer. Every entry is a
// Wikimedia Commons file verified public domain or CC0 / CC BY /
// CC BY-SA on its Commons page before admission: the image URL must
// sit on upload.wikimedia.org or thumb.wikimedia.org, the source
// must be the Commons file page, and the credit must name the free
// license. Captions, titles and credits carry no em-dash or en-dash.
// A linked fighter must be in the roster and a linked fight must be
// in fights.json, so the gallery and card lookups can never dangle.
const IMAGE_CATEGORIES = ["fight", "portrait", "training", "gloves", "ring", "weigh-in", "crowd", "poster"];
if (!Array.isArray(images) || images.length < 200 || images.length > 400)
  fail(`images: expected 200 to 400 curated images after the v15 expansion, found ${Array.isArray(images) ? images.length : "none"}`);
const imageIds = new Set();
const fightNames = new Set(fights.map((f) => f.name));
for (const im of images ?? []) {
  const tag = `images: ${im.id ?? "?"}`;
  for (const k of ["id", "title", "category", "year", "fighter", "fight", "caption", "image", "imageCredit", "imageSource", "width", "height"]) {
    if (!(k in im)) fail(`${tag}: missing field ${k}`);
  }
  if (imageIds.has(im.id)) fail(`${tag}: duplicate image id`);
  imageIds.add(im.id);
  if (!IMAGE_CATEGORIES.includes(im.category)) fail(`${tag}: unknown category ${im.category}`);
  if (typeof im.title !== "string" || im.title.trim().length < 4)
    fail(`${tag}: title missing or too short`);
  else if (/[—–]/.test(im.title)) fail(`${tag}: title contains an em-dash or en-dash`);
  if (typeof im.caption !== "string" || im.caption.trim().length < 40)
    fail(`${tag}: caption missing or too short`);
  else if (/[—–]/.test(im.caption)) fail(`${tag}: caption contains an em-dash or en-dash`);
  // The floor is 1800, not 1900: the v11 expansion deliberately
  // includes bareknuckle and early gloved era posters and prints.
  if (im.year !== null && (!Number.isInteger(im.year) || im.year < 1800 || im.year > 2026))
    fail(`${tag}: year ${im.year} out of range`);
  if (im.fighter !== null && !byFighterName.has(im.fighter))
    fail(`${tag}: fighter ${im.fighter} is not in the roster`);
  if (im.fight !== null && !fightNames.has(im.fight))
    fail(`${tag}: fight ${im.fight} is not in fights.json`);
  if (!/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(im.image ?? ""))
    fail(`${tag}: image is not a Wikimedia URL: ${im.image}`);
  if (!/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(im.imageSource ?? ""))
    fail(`${tag}: image source is not a Commons file page: ${im.imageSource}`);
  if (!FREE_LICENSE.test(im.imageCredit ?? ""))
    fail(`${tag}: image credit names no free license: ${im.imageCredit}`);
  else if (/[—–]/.test(im.imageCredit)) fail(`${tag}: credit contains an em-dash or en-dash`);
  if (!Number.isInteger(im.width) || im.width < 300 || !Number.isInteger(im.height) || im.height < 300)
    fail(`${tag}: implausible dimensions ${im.width}x${im.height}`);
}
// The three structural anchors the UI hard-codes must exist: the
// landing hero, and one backdrop image for each dressed section.
for (const anchor of ["louis-schmeling-1938", "tunney-gloves-1927", "mgm-ring-2008", "armstrong-wraps", "soldier-field-1927"]) {
  if (!imageIds.has(anchor)) fail(`images: UI anchor image ${anchor} is missing`);
}

// Iconic quotes (v10). Every entry belongs to a roster fighter and
// carries the quote text, the occasion or quoting publication as
// context, and the Wikipedia or Wikiquote page it was verified on.
// Quote text and context carry no em-dash or en-dash: where a sourced
// quote itself used one, the punctuation was adjusted without changing
// the words, or the quote was left out.
let quoteCount = 0;
for (const [name, list] of Object.entries(quotes)) {
  if (!byFighterName.has(name)) fail(`quotes: ${name} is not a fighter in the dataset`);
  if (!Array.isArray(list) || list.length === 0)
    fail(`quotes: ${name}: entry must be a non-empty list`);
  for (const q of list ?? []) {
    quoteCount++;
    const tag = `quotes: ${name}`;
    if (typeof q.text !== "string" || q.text.trim().length === 0)
      fail(`${tag}: quote text is empty`);
    else if (/[—–]/.test(q.text)) fail(`${tag}: quote text contains an em-dash or en-dash`);
    if (typeof q.context !== "string" || q.context.trim().length === 0)
      fail(`${tag}: quote context is empty`);
    else if (/[—–]/.test(q.context)) fail(`${tag}: quote context contains an em-dash or en-dash`);
    if (
      typeof q.source !== "string" ||
      !/^https:\/\/(en\.wikipedia\.org|en\.wikiquote\.org)\//.test(q.source)
    )
      fail(`${tag}: source is not a Wikipedia or Wikiquote page: ${q.source}`);
  }
}
if (Object.keys(quotes).length < 25)
  fail(`quotes: expected at least 25 fighters with quotes, found ${Object.keys(quotes).length}`);
if (quoteCount < 100) fail(`quotes: expected at least 100 quotes, found ${quoteCount}`);

// Dataset split locks (v15). The detail datasets (images, bouts, fun
// facts) load as a lazy chunk through src/lib/details.ts. Two small
// files stay with the core data because the shell renders them before
// any lazy chunk arrives, and both are locked to the detail datasets
// here so they can never drift:
//   hero.json       the landing hero photograph record; must be an
//                   exact copy of its record in images.json.
//   fact-index.json the counts the shell prints (timelines, total
//                   facts, photograph count) and the per-fighter fact
//                   counts the FactBadge shows; recomputed from the
//                   detail datasets on every run.
const hero = JSON.parse(readFileSync(join(root, "src/data/hero.json"), "utf8"));
const heroInImages = (images ?? []).find((i) => i.id === hero.id);
if (!heroInImages)
  fail(`split: hero.json record ${hero.id} is not in images.json`);
else if (JSON.stringify(heroInImages) !== JSON.stringify(hero))
  fail(`split: hero.json has drifted from the ${hero.id} record in images.json`);
const factIndex = JSON.parse(
  readFileSync(join(root, "src/data/fact-index.json"), "utf8")
);
if (factIndex.timelines !== Object.keys(bouts).length)
  fail(
    `split: fact-index timelines is ${factIndex.timelines}, bouts.json holds ${Object.keys(bouts).length}`
  );
if (factIndex.funFactTotal !== funFactCount)
  fail(
    `split: fact-index funFactTotal is ${factIndex.funFactTotal}, funfacts.json holds ${funFactCount}`
  );
if (factIndex.imageCount !== (images ?? []).length)
  fail(
    `split: fact-index imageCount is ${factIndex.imageCount}, images.json holds ${(images ?? []).length}`
  );
const indexNames = Object.keys(factIndex.funFactCounts ?? {}).sort();
const factNames = Object.keys(funfacts).sort();
if (JSON.stringify(indexNames) !== JSON.stringify(factNames))
  fail(`split: fact-index funFactCounts fighters do not match funfacts.json`);
else
  for (const name of factNames)
    if (factIndex.funFactCounts[name] !== funfacts[name].length)
      fail(
        `split: fact-index count for ${name} is ${factIndex.funFactCounts[name]}, funfacts.json holds ${funfacts[name].length}`
      );

// Performance budget (v13). Two rules, both enforced here so a future
// update cannot quietly make the site slow again:
//
// 1. Thumbnails only. Every photograph the app points at must be a
//    Wikimedia thumbnail URL, never the full-resolution original.
//    A card or a gallery tile never needs the multi-megabyte file,
//    and the originals were the single biggest hidden download in
//    the atlas before v13 converted them. A URL counts as a
//    thumbnail when it sits on thumb.wikimedia.org or carries the
//    /thumb/ path segment.
// 2. The initial download stays on a budget. Since v13 the app is
//    split by view: index.html pulls the entry JS and the CSS, and
//    every other view arrives as a lazy chunk when it is opened.
//    The entry plus CSS, gzipped, must stay at or under
//    INITIAL_GZIP_BUDGET bytes. The chunk table is printed on every
//    run so growth is visible, and crossing the budget fails the
//    run. The dist checks only bite when dist/ exists: the shipping
//    gate is npm run build followed by npm test. See PERFORMANCE.md.
const isThumbUrl = (u) =>
  typeof u === "string" &&
  (u.startsWith("https://thumb.wikimedia.org/") || u.includes("/thumb/"));
for (const im of images ?? []) {
  if (im.image && !isThumbUrl(im.image))
    fail(`budget: image ${im.id} points at a full-resolution original instead of a thumbnail: ${im.image}`);
}
for (const v of venues ?? []) {
  if (v.image && !isThumbUrl(v.image))
    fail(`budget: venue ${v.name} image points at a full-resolution original instead of a thumbnail: ${v.image}`);
}

const INITIAL_GZIP_BUDGET = 345000;
const distIndex = join(root, "dist", "index.html");
const distAssets = join(root, "dist", "assets");
if (existsSync(distIndex) && existsSync(distAssets)) {
  const html = readFileSync(distIndex, "utf8");
  const initialRefs = new Set(
    [...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1])
  );
  let initialRaw = 0;
  let initialGzip = 0;
  const chunkRows = [];
  for (const name of readdirSync(distAssets)) {
    const buf = readFileSync(join(distAssets, name));
    const gz = gzipSync(buf).length;
    const initial = initialRefs.has(`assets/${name}`);
    if (initial) {
      initialRaw += buf.length;
      initialGzip += gz;
    }
    chunkRows.push({ name, raw: buf.length, gz, initial });
  }
  chunkRows.sort((a, b) => b.raw - a.raw);
  console.log("performance budget: dist chunks (raw / gzip bytes):");
  for (const r of chunkRows)
    console.log(`  ${r.initial ? "initial" : "lazy   "} ${r.name}: ${r.raw} / ${r.gz}`);
  console.log(
    `performance budget: initial load is ${initialRaw} raw / ${initialGzip} gzip, budget is ${INITIAL_GZIP_BUDGET} gzip`
  );
  if (initialGzip > INITIAL_GZIP_BUDGET)
    fail(
      `budget: initial load gzip ${initialGzip} exceeds the budget of ${INITIAL_GZIP_BUDGET} bytes (see PERFORMANCE.md)`
    );
} else {
  console.log(
    "performance budget: dist/ not found, chunk sizes not checked. Run npm run build, then npm test again, before shipping."
  );
}

console.log(
  `fighters: ${fighters.length}, fights: ${fights.length}, gyms/arenas: ${gyms.length}, nations: ${nationsList.length}, timelines: ${Object.keys(bouts).length} fighters, ${boutCount} key bouts, fun facts: ${Object.keys(funfacts).length} fighters, ${funFactCount} facts, lineage: ${lineage.length} links (${lineageInRoster} holders in the roster), mirrored rivalry records: ${mirroredPairs}, upcoming: ${upcoming.fights.length} fights, recent: ${recent.fights.length} results, venues: ${venues.length} (${venuePhotoCount} with Commons photos, ${venueFightCount} iconic fights), iconic images: ${images.length}, quotes: ${Object.keys(quotes).length} fighters, ${quoteCount} quotes`
);
if (failures > 0) {
  console.error(`${failures} validation failure(s)`);
  process.exit(1);
}
console.log("All dataset checks passed.");
