import { DERIVED, Fighter, byName } from "../lib/derived";
import { P4P_LIST } from "../lib/p4p";
import FactBadge from "./FactBadge";
import ViewHeader from "./ui/ViewHeader";

/* Pound for Pound (v19): the editorial all-time top 50. The GOAT
   Index ranks the roster by formula and lets the reader move the
   sliders; this page is the argued list, one fixed order with a
   written case for every name, weighing resume, dominance,
   longevity, titles across divisions, quality of opposition and
   era context. The list and its notes live in lib/p4p.ts as pure
   editorial content. The records, career spans and Overall
   ratings beside each name are the dataset's own, read through
   the existing derived ratings, and nothing here feeds back into
   any formula. Names open the fighter's profile, as everywhere
   else in the atlas. */

export default function PoundForPound({
  onSelect,
}: {
  onSelect: (f: Fighter) => void;
}) {
  const entries = P4P_LIST.map((entry, i) => ({
    rank: i + 1,
    entry,
    fighter: byName(entry.name),
  })).filter((r) => r.fighter !== undefined) as {
    rank: number;
    entry: (typeof P4P_LIST)[number];
    fighter: Fighter;
  }[];

  return (
    <div>
      <ViewHeader
        eyebrow="Fighters"
        title="Pound for Pound"
        intro="The all-time top 50, argued rather than computed. The ranking weighs resume, dominance, longevity, titles won across divisions, quality of opposition and era context, in that rough order, and every name carries the case for its place. It is an editorial list: the GOAT Index elsewhere in the atlas ranks by formula, this page is the judgment call, and the two are meant to disagree in places."
      />

      <div className="divide-y divide-line border border-line bg-card">
        {entries.map(({ rank, entry, fighter }) => {
          const d = DERIVED.get(fighter.name)!;
          const top = rank <= 10;
          return (
            <article
              key={entry.name}
              className={`flex gap-4 p-4 sm:gap-5 sm:p-5 ${
                top ? "border-l-4 border-l-gold bg-gold/5" : ""
              }`}
            >
              <div
                className={`tnum poster-title w-10 shrink-0 text-3xl sm:w-14 sm:text-4xl ${
                  rank <= 3 ? "text-gold" : "text-crimson"
                }`}
                aria-label={`Rank ${rank}`}
              >
                {rank}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <button
                    onClick={() => onSelect(fighter)}
                    className="poster-title text-left text-xl text-bone transition-colors duration-fast hover:text-goldbright sm:text-2xl"
                  >
                    {fighter.name}
                  </button>
                  <FactBadge name={fighter.name} />
                  {fighter.nickname && (
                    <span className="font-mono text-[11px] uppercase tracking-wider text-faded">
                      {fighter.nickname}
                    </span>
                  )}
                </div>
                <div className="tnum mt-1 font-mono text-[11px] uppercase tracking-wider text-faded">
                  {entry.divisions} · {fighter.country} · {fighter.wins}-
                  {fighter.losses}-{fighter.draws}, {fighter.kos} KO ·{" "}
                  {fighter.careerStart} to {fighter.careerEnd}
                </div>
                <p
                  className={`mt-2 max-w-3xl leading-relaxed text-bone/85 ${
                    top ? "text-[15px]" : "text-sm"
                  }`}
                >
                  {entry.note}
                </p>
              </div>
              <div className="shrink-0 text-center">
                <div className="tnum poster-title text-2xl text-gold sm:text-3xl">
                  {d.overall}
                </div>
                <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-faded">
                  Overall
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-5 max-w-3xl text-sm leading-relaxed text-faded">
        The Overall figure beside each name is the atlas's derived rating, the same
        number the Explorer and the GOAT Index use. It is shown for reference only.
        It did not set this order, and in several places the list argues against it,
        which is rather the point of an editorial page.
      </p>

      <p className="mt-3 max-w-3xl border-l-2 border-crimson pl-3 text-sm leading-relaxed text-faded">
        Three omissions are owed an explanation. Sam Langford, Bob Fitzsimmons and
        Jack Johnson are not yet in the atlas, because their careers began before
        1906, the dataset's current floor. On merit, all three belong in any honest
        all-time fifty. They are missing here by data coverage, not by judgment,
        and the list will be revisited when the roster reaches back that far.
      </p>
    </div>
  );
}
