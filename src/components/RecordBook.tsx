import { Fighter } from "../lib/derived";
import { MARQUEE, RECORD_BOOK } from "../lib/records";
import FactBadge from "./FactBadge";
import Card from "./ui/Card";
import ViewHeader from "./ui/ViewHeader";

/* The Record Book (v17): the atlas's all-time leaderboards, laid
   out as a hall rather than a spreadsheet. Four marquee marks open
   the page as poster cards; below them every category gets its own
   plaque with the top ten, each name opening the fighter profile.
   Every number is a recorded field sorted, never a new formula, and
   the limits of the data (no title-fight counts, champion ages by
   year) are printed on the page. */

export default function RecordBook({ onSelect }: { onSelect: (f: Fighter) => void }) {
  return (
    <div>
      <ViewHeader
        eyebrow="The record"
        title="The Record Book"
        intro="The all-time marks of the roster, read straight off the recorded numbers: wins, knockouts, defenses, years. Two honest limits, printed rather than hidden. The data counts title defenses, not title fights, so there is no title-fights column. And births and first titles are recorded by year, so champion ages are exact to the year, not the day."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {MARQUEE.map((m) => (
          <Card key={m.label} frame className="p-5">
            <div className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-crimson">
              {m.label}
            </div>
            <div className="tnum poster-title mt-2 text-5xl text-gold">{m.row.display.split(" ")[0]}</div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-faded">
              {m.row.display.split(" ").slice(1).join(" ") || "on the record"}
            </div>
            <button
              onClick={() => onSelect(m.row.fighter)}
              className="poster-title mt-3 block text-left text-2xl text-bone transition-colors duration-fast hover:text-goldbright"
            >
              {m.row.fighter.name}
            </button>
            <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-faded">
              {m.row.note}
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid gap-x-6 gap-y-10 lg:grid-cols-2">
        {RECORD_BOOK.map((cat) => (
          <section key={cat.key} aria-label={cat.title}>
            <h2 className="poster-title text-2xl text-gold">{cat.title}</h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-faded">{cat.blurb}</p>
            <ol className="mt-3 divide-y divide-line border border-line bg-card">
              {cat.rows.map((r, i) => (
                <li key={r.fighter.name}>
                  <button
                    onClick={() => onSelect(r.fighter)}
                    className="flex min-h-11 w-full items-center gap-3 px-4 py-2.5 text-left transition-colors duration-fast hover:bg-coal"
                  >
                    <span className="tnum poster-title w-8 shrink-0 text-xl text-crimson">{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-bone">
                        {r.fighter.name}
                        <FactBadge name={r.fighter.name} />
                      </span>
                      <span className="block font-mono text-[11px] uppercase tracking-wider text-faded">
                        {r.note}
                      </span>
                    </span>
                    <span className="tnum shrink-0 font-mono text-sm font-bold text-gold">
                      {r.display}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <p className="mt-10 max-w-3xl font-mono text-[11px] leading-relaxed tracking-wider text-faded">
        Every row opens the full fighter profile. The counts are the roster's recorded numbers, the
        same ones behind the map, the GOAT Index and the Explorer; if a record looks wrong, the
        profile shows the career it came from.
      </p>
    </div>
  );
}
