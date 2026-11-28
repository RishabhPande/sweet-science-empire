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
for (const f of fighters) {
  for (const k of required) {
    if (!(k in f)) fail(`${f.name ?? "?"}: missing field ${k}`);
  }
  if (names.has(f.name)) fail(`${f.name}: duplicate name`);
  names.add(f.name);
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

console.log(
  `fighters: ${fighters.length}, fights: ${fights.length}, gyms/arenas: ${gyms.length}, nations: ${nationsList.length}`
);
if (failures > 0) {
  console.error(`${failures} validation failure(s)`);
  process.exit(1);
}
console.log("All dataset checks passed.");
