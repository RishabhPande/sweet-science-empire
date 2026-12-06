import { DERIVED, FIGHTERS, Fighter } from "./derived";

/* ------------------------------------------------------------------ */
/* The Record Book (v17): all-time leaderboards read straight off     */
/* the roster. Nothing here is computed by a new formula; every       */
/* category is a sort of recorded fields (wins, knockouts, title      */
/* defenses, career years, year of birth, first title year), the      */
/* same numbers the rest of the atlas prints.                         */
/*                                                                    */
/* What the data does not hold, the book does not claim: there is     */
/* no count of title fights (only defenses), and birthdays and title  */
/* wins are recorded by year, so the youngest and oldest champion     */
/* ages are honest to the year, not to the day. Those limits are      */
/* printed on the page rather than papered over.                      */
/* ------------------------------------------------------------------ */

export interface RecordRow {
  fighter: Fighter;
  display: string;
  note: string;
}

export interface RecordCategory {
  key: string;
  title: string;
  blurb: string;
  rows: RecordRow[];
}

const record = (f: Fighter) => `${f.wins}-${f.losses}-${f.draws}`;
const top = (rows: RecordRow[], n = 10) => rows.slice(0, n);

function build(): RecordCategory[] {
  const byWins = [...FIGHTERS].sort((a, b) => b.wins - a.wins || b.kos - a.kos);
  const byKos = [...FIGHTERS].sort((a, b) => b.kos - a.kos || b.wins - a.wins);
  const byBouts = [...FIGHTERS].sort(
    (a, b) => DERIVED.get(b.name)!.bouts - DERIVED.get(a.name)!.bouts || b.wins - a.wins
  );
  const koRatePool = FIGHTERS.filter((f) => DERIVED.get(f.name)!.bouts >= 20 && f.wins > 0).sort(
    (a, b) => DERIVED.get(b.name)!.koRate - DERIVED.get(a.name)!.koRate || b.kos - a.kos
  );
  const byDefenses = FIGHTERS.filter((f) => f.titleDefenses > 0).sort(
    (a, b) => b.titleDefenses - a.titleDefenses || b.wins - a.wins
  );
  const byLongevity = [...FIGHTERS].sort(
    (a, b) =>
      DERIVED.get(b.name)!.longevity - DERIVED.get(a.name)!.longevity || b.wins - a.wins
  );
  const unbeaten = FIGHTERS.filter((f) => f.losses === 0).sort(
    (a, b) => b.wins - a.wins || b.kos - a.kos
  );
  const champions = FIGHTERS.filter((f) => f.firstTitleYear !== null);
  const byYoungest = [...champions].sort(
    (a, b) => a.firstTitleYear! - a.born - (b.firstTitleYear! - b.born) || a.firstTitleYear! - b.firstTitleYear!
  );
  const byOldest = [...champions].sort(
    (a, b) => b.firstTitleYear! - b.born - (a.firstTitleYear! - a.born) || b.firstTitleYear! - a.firstTitleYear!
  );

  return [
    {
      key: "wins",
      title: "Most wins",
      blurb: "Career victories, the simplest count in the book and still the hardest to top.",
      rows: top(
        byWins.map((f) => ({
          fighter: f,
          display: `${f.wins} wins`,
          note: `${record(f)} · ${f.division} · ${f.careerStart} to ${f.careerEnd}`,
        }))
      ),
    },
    {
      key: "kos",
      title: "Most knockouts",
      blurb: "Career stoppage wins. Nobody in this column ever needed the judges often.",
      rows: top(
        byKos.map((f) => ({
          fighter: f,
          display: `${f.kos} KOs`,
          note: `${record(f)} · ${f.division} · ${Math.round(DERIVED.get(f.name)!.koRate * 100)}% of his wins`,
        }))
      ),
    },
    {
      key: "korate",
      title: "Highest knockout rate",
      blurb: "Knockouts as a share of wins, among fighters with at least 20 professional bouts, so a short hot streak cannot sneak in.",
      rows: top(
        koRatePool.map((f) => ({
          fighter: f,
          display: `${(DERIVED.get(f.name)!.koRate * 100).toFixed(1)}%`,
          note: `${f.kos} KOs in ${f.wins} wins · ${record(f)} · ${f.division}`,
        }))
      ),
    },
    {
      key: "bouts",
      title: "Most fights",
      blurb: "Total professional bouts, wins, losses and draws together. The old school fought every few weeks, and it shows.",
      rows: top(
        byBouts.map((f) => ({
          fighter: f,
          display: `${DERIVED.get(f.name)!.bouts} bouts`,
          note: `${record(f)} · ${f.division} · ${f.careerStart} to ${f.careerEnd}`,
        }))
      ),
    },
    {
      key: "defenses",
      title: "Most title defenses",
      blurb: "Successful world title defenses. Becoming champion is one night; this column is the years after it.",
      rows: top(
        byDefenses.map((f) => ({
          fighter: f,
          display: `${f.titleDefenses} defenses`,
          note: `First title ${f.firstTitleYear} · ${record(f)} · ${f.division}`,
        }))
      ),
    },
    {
      key: "longevity",
      title: "Longest careers",
      blurb: "Years from first professional bout to last. A different kind of greatness: staying.",
      rows: top(
        byLongevity.map((f) => ({
          fighter: f,
          display: `${DERIVED.get(f.name)!.longevity} years`,
          note: `${f.careerStart} to ${f.careerEnd} · ${DERIVED.get(f.name)!.bouts} bouts · ${record(f)}`,
        }))
      ),
    },
    {
      key: "unbeaten",
      title: "Undefeated records",
      blurb: "No losses on the record, ranked by wins. Draws are allowed; a defeat is the one thing this column forgives nothing.",
      rows: top(
        unbeaten.map((f) => ({
          fighter: f,
          display: record(f),
          note: `${f.kos} KOs · ${f.titleDefenses} title defenses · ${f.division}`,
        }))
      ),
    },
    {
      key: "youngest",
      title: "Youngest champions",
      blurb: "Age at the first world title, by year of birth and title year, so read it as exact to the year rather than the day.",
      rows: top(
        byYoungest.map((f) => ({
          fighter: f,
          display: `About ${f.firstTitleYear! - f.born}`,
          note: `Born ${f.born} · first title ${f.firstTitleYear} · ${f.division}`,
        })),
        8
      ),
    },
    {
      key: "oldest",
      title: "Oldest first-time champions",
      blurb: "Age at the first world title, the late bloomers who took the long road to the same night.",
      rows: top(
        byOldest.map((f) => ({
          fighter: f,
          display: `About ${f.firstTitleYear! - f.born}`,
          note: `Born ${f.born} · first title ${f.firstTitleYear} · ${f.division}`,
        })),
        8
      ),
    },
  ];
}

export const RECORD_BOOK: RecordCategory[] = build();

/* The marquee marks for the top of the hall: the single holder of
   the biggest counts in the book. */
export const MARQUEE: { label: string; row: RecordRow }[] = [
  { label: "Most wins", row: RECORD_BOOK.find((c) => c.key === "wins")!.rows[0] },
  { label: "Most knockouts", row: RECORD_BOOK.find((c) => c.key === "kos")!.rows[0] },
  { label: "Longest career", row: RECORD_BOOK.find((c) => c.key === "longevity")!.rows[0] },
  { label: "Most defenses", row: RECORD_BOOK.find((c) => c.key === "defenses")!.rows[0] },
];
