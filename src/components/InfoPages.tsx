export function Methodology() {
  return (
    <div className="max-w-3xl space-y-5 text-[15px] leading-relaxed text-bone/90">
      <p>
        Every number in this app comes in two kinds. Recorded numbers are the real record: wins, losses,
        draws, knockouts, times stopped, title defenses, career years. Derived ratings are game-style
        estimates computed from the recorded numbers by the formulas below. They exist so fans can compare
        fighters across eras and argue with a shared scoreboard. They are not official measurements, and
        the app labels them as derived everywhere they appear.
      </p>

      <section>
        <h4 className="poster-title text-lg text-gold">Power</h4>
        <p className="mt-1">
          Power = 88 x KO rate x (0.55 + 0.45 x opposition quality) + a small bonus for career knockout
          total (career KOs divided by 12, capped at 10). Opposition quality is itself a proxy: title
          defenses times 1.5 plus wins over other dataset fighters times 4, divided by 40 and capped at 1.
          Knocking out club fighters and knocking out champions are different things; this is the attempt
          to price that in.
        </p>
      </section>

      <section>
        <h4 className="poster-title text-lg text-gold">Chin</h4>
        <p className="mt-1">
          Chin = 100 x (1 - 2.4 x stoppage rate), where stoppage rate is times stopped divided by total
          bouts, minus a small sample penalty for unbeaten-chinned fighters with short careers. A fighter
          stopped once in sixty fights barely moves. A fighter stopped five times in fifty falls hard.
        </p>
      </section>

      <section>
        <h4 className="poster-title text-lg text-gold">Ring IQ</h4>
        <p className="mt-1">
          Ring IQ = 58 x win rate + 34 x decision share + championship experience (title defenses times
          0.5, capped at 10). Decision share is the fraction of wins that came on the cards rather than by
          knockout: the recorded trace of outboxing people instead of overpowering them.
        </p>
      </section>

      <section>
        <h4 className="poster-title text-lg text-gold">Heart</h4>
        <p className="mt-1">
          Heart = 34 + total bouts (0.28 each, capped at 26) + title defenses (1.1 each, capped at 22) +
          career years (0.55 each, capped at 14). This is honestly the softest rating here. There is no
          column in any record book for courage, so this uses workload and championship rounds as the
          proxy: the fighters who kept signing for hard fights, year after year, left this trace.
        </p>
      </section>

      <section>
        <h4 className="poster-title text-lg text-gold">Prestige</h4>
        <p className="mt-1">
          Prestige = title defenses x 2.1 + wins over other dataset fighters x 7 + total wins x 0.22 + an
          unbeaten bonus of 12 for fighters with no losses in at least 15 fights + a longevity term
          (career years x 0.35, capped at 10). It is the legacy rating, and it drives the map dot sizes,
          the Wonders list, and half the advisor lines.
        </p>
      </section>

      <section>
        <h4 className="poster-title text-lg text-gold">The simulator</h4>
        <p className="mt-1">
          Win probability is a logistic curve on the gap between composite ratings (Power 24 percent, Ring
          IQ 24 percent, Prestige 20 percent, Chin 18 percent, Heart 14 percent). Stoppage probability
          compares the attacker's Power against the defender's Chin. The round story is generated from
          those numbers with a generator seeded by the two names, so the same pairing always produces the
          same story. It is a toy for settling arguments, clearly labeled as a simulation in the app.
        </p>
      </section>

      <section>
        <h4 className="poster-title text-lg text-gold">Era-adjusted ratings (new in v2)</h4>
        <p className="mt-1">
          Raw ratings judge every fighter against the whole century at once. The era-adjusted view asks
          how far a fighter stood above or below his own time. Each fighter belongs to a cohort: one of
          the five era bands used across this app (Golden Age 1926 to 1959, TV and Ali Era 1960 to 1979,
          Four Kings and Tyson 1980 to 1999, PPV Era 2000 to 2009, Modern Era 2010 to 2026), assigned by
          his peak year, which is his first title year or, if he never held a title, the midpoint of his
          career. For each rating, the adjustment is a z-score inside the cohort, rescaled onto the same
          1 to 99 display range: era-adjusted = 50 + 15 x (raw rating minus the cohort mean) divided by
          the cohort standard deviation, clamped to 1 to 99. The average fighter of an era scores 50, one
          standard deviation above his era scores 65, two above scores 80.
        </p>
        <p className="mt-1">
          Why era bands and not decades: the 1920s cohort holds 3 fighters and the 2020s holds 2, and a
          z-score over two or three men is noise. The era bands hold 18 to 46 fighters each. The limits
          matter as much as the formula: adjustment rescales within an era, it does not prove the eras
          were equal in strength. A high era-adjusted score in a thin era is a claim about dominance over
          contemporaries, not proof the man beats a high raw score from a deep era. Raw ratings stay the
          default everywhere; era-adjusted is a second lens, not a correction.
        </p>
      </section>

      <section>
        <h4 className="poster-title text-lg text-gold">Career timelines (new in v2)</h4>
        <p className="mt-1">
          The fifty highest Prestige fighters carry a career timeline on their cards: the debut, title
          wins and losses, the famous nights, and the final bout, roughly ten key bouts each, taken from
          widely published bout summaries. These are key bouts only, not complete records: a fighter with
          107 professional fights has a dozen entries here, chosen for what they decided. Method and
          rounds are shown only where they are firmly published; where the record is not certain, the
          bout appears with year, opponent, and result alone rather than a guessed detail.
        </p>
      </section>

      <section>
        <h4 className="poster-title text-lg text-gold">The tournament (new in v2)</h4>
        <p className="mt-1">
          The fantasy tournament seeds sixteen fighters by Prestige in a standard bracket (1 against 16,
          8 against 9, and so on) and plays every match with the same simulator model described above.
          The generator seed for each match combines a bracket seed with the round, the match, and the
          pairing, so a given field with a given bracket seed always produces the same tournament. It is
          labeled as a simulation throughout, because that is all it is.
        </p>
      </section>

      <section>
        <h4 className="poster-title text-lg text-gold">Known limits</h4>
        <p className="mt-1">
          Records for early era fighters vary slightly between sources; the dataset uses the most widely
          published figures. Title defense counts combine a fighter's reigns across divisions. Punch
          statistics are not in the app at all: CompuBox numbers exist only for televised fights and are
          planned as a subset, never blended into career totals. Career timelines inherit the same source
          variance, and the thinnest timelines belong to fighters whose records were kept far from the
          English language press, Khaosai Galaxy above all. Era-adjusted ratings are only as meaningful
          as their cohorts: the PPV Era band, at 18 fighters, is the smallest, and its standard
          deviations are the shakiest.
        </p>
      </section>
    </div>
  );
}

export function Sources() {
  const rows: { name: string; what: string; status: string }[] = [
    {
      name: "Wikipedia",
      what: "Fighter records, title histories, fight results and venues. The open backbone of the dataset.",
      status: "Used",
    },
    {
      name: "Wikidata",
      what: "Structured cross-checks on birthplaces, dates, and records.",
      status: "Used",
    },
    {
      name: "OpenBoxing and public record books",
      what: "Independent record listings used to sanity check totals for early era fighters.",
      status: "Used for checks",
    },
    {
      name: "Olympic results",
      what: "Amateur pedigrees for fighters who came through the Games, planned as a card section.",
      status: "Planned",
    },
    {
      name: "The Ring and TBRB rankings",
      what: "Historical rankings where they are public, planned for era strength context.",
      status: "Planned",
    },
    {
      name: "CompuBox",
      what: "Punch statistics. These exist only for televised fights, so they will land as a clearly labeled subset for big fights, never as career numbers.",
      status: "Planned subset",
    },
    {
      name: "BoxRec",
      what: "The deepest record database in the sport. It is not scraped here: its terms forbid it, and this project stays on the right side of that line.",
      status: "Not used, on purpose",
    },
  ];
  return (
    <div className="max-w-3xl">
      <p className="text-[15px] leading-relaxed text-bone/90">
        The dataset in this app is curated by hand from open, published sources and cross-checked between
        them. Where sources disagree on an old record, the most widely published figure is used. Nothing
        here is scraped from a site that forbids it.
      </p>
      <div className="mt-5 divide-y divide-line border border-line">
        {rows.map((r) => (
          <div key={r.name} className="flex flex-col gap-1 bg-card p-4 md:flex-row md:items-baseline md:gap-4">
            <div className="w-56 shrink-0 font-bold text-bone">{r.name}</div>
            <div className="flex-1 text-sm text-faded">{r.what}</div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-gold">{r.status}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
