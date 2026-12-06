export function Methodology() {
  return (
    <div className="max-w-3xl space-y-5 text-[15px] leading-relaxed text-bone/90">
      <h1 className="sr-only">Methodology</h1>
      <p>
        Every number in this app comes in two kinds. Recorded numbers are the real record: wins, losses,
        draws, knockouts, times stopped, title defenses, career years. Derived ratings are game-style
        estimates computed from the recorded numbers by the formulas below. They exist so fans can compare
        fighters across eras and argue with a shared scoreboard. They are not official measurements, and
        the app labels them as derived everywhere they appear.
      </p>

      <section>
        <h2 className="poster-title text-lg text-gold">Power</h2>
        <p className="mt-1">
          Power = 88 x KO rate x (0.55 + 0.45 x opposition quality) + a small bonus for career knockout
          total (career KOs divided by 12, capped at 10). Opposition quality is itself a proxy: title
          defenses times 1.5 plus wins over other dataset fighters times 4, divided by 40 and capped at 1.
          Knocking out club fighters and knocking out champions are different things; this is the attempt
          to price that in.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">Chin</h2>
        <p className="mt-1">
          Chin = 100 x (1 - 2.4 x stoppage rate), where stoppage rate is times stopped divided by total
          bouts, minus a small sample penalty for unbeaten-chinned fighters with short careers. A fighter
          stopped once in sixty fights barely moves. A fighter stopped five times in fifty falls hard.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">Ring IQ</h2>
        <p className="mt-1">
          Ring IQ = 58 x win rate + 34 x decision share + championship experience (title defenses times
          0.5, capped at 10). Decision share is the fraction of wins that came on the cards rather than by
          knockout: the recorded trace of outboxing people instead of overpowering them.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">Heart</h2>
        <p className="mt-1">
          Heart = 34 + total bouts (0.28 each, capped at 26) + title defenses (1.1 each, capped at 22) +
          career years (0.55 each, capped at 14). This is honestly the softest rating here. There is no
          column in any record book for courage, so this uses workload and championship rounds as the
          proxy: the fighters who kept signing for hard fights, year after year, left this trace.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">Prestige</h2>
        <p className="mt-1">
          Prestige = title defenses x 2.1 + wins over other dataset fighters x 7 + total wins x 0.22 + an
          unbeaten bonus of 12 for fighters with no losses in at least 15 fights + a longevity term
          (career years x 0.35, capped at 10). It is the legacy rating, and it drives the map dot sizes,
          the Wonders list, and half the advisor lines.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">Resume</h2>
        <p className="mt-1">
          Resume = title defenses x 2.4 + total wins x 0.28 + wins over other dataset fighters x 4,
          clamped to 1 to 99. It prices the championship body of work on its own: how long a man held
          titles, how much he won, and how much of it came against the other names in this dataset. It
          is kept separate from Prestige so the GOAT index can weight the two differently. Like the
          other ratings it has an era-adjusted form, computed the same way as the rest.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">The simulator</h2>
        <p className="mt-1">
          Win probability is a logistic curve on the gap between composite ratings (Power 24 percent, Ring
          IQ 24 percent, Prestige 20 percent, Chin 18 percent, Heart 14 percent). Stoppage probability
          compares the attacker's Power against the defender's Chin. The round story is generated from
          those numbers with a generator seeded by the two names, so the same pairing always produces the
          same story. It is a toy for settling arguments, clearly labeled as a simulation in the app.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">Era-adjusted ratings (new in v2)</h2>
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
          Why era bands and not decades: the 1910s cohort holds 3 fighters and the 1920s holds 8, and a
          z-score over a handful of men is noise. The era bands hold 39 to 74 fighters each. The limits
          matter as much as the formula: adjustment rescales within an era, it does not prove the eras
          were equal in strength. A high era-adjusted score in a thin era is a claim about dominance over
          contemporaries, not proof the man beats a high raw score from a deep era. Raw ratings stay the
          default everywhere; era-adjusted is a second lens, not a correction.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">Career timelines (new in v2)</h2>
        <p className="mt-1">
          Sixty-two fighters carry a career timeline on their cards: the debut, title wins and losses,
          the famous nights, and the final bout, roughly ten key bouts each, taken from widely
          published bout summaries. The first fifty were the highest Prestige fighters of the v2
          roster. The v3 expansion added fighters, some of whom outrank timeline fighters on
          Prestige, and v3.1 added timelines for every fighter who had moved into the top 50, so
          the timelines again cover the current Prestige top 50; the fighters who dropped out keep
          theirs. These are key bouts only, not complete records: a fighter with 107 professional
          fights has a dozen entries here, chosen for what they decided. Method and rounds are
          shown only where they are firmly published; where the record is not certain, the bout
          appears with year, opponent, and result alone rather than a guessed detail.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">Compare mode (new in v3)</h2>
        <p className="mt-1">
          Compare mode puts any two fighters side by side: a radar chart of the six ratings (Power,
          Chin, Ring IQ, Heart, Prestige, and the Overall mean of the five), the recorded numbers in a
          table, and a verdict line that simply counts who leads in how many of the six categories.
          The count is arithmetic, not a judgment: a man can lead four categories narrowly and trail
          two by a mile. When both fighters carry a career timeline, the two timelines are merged by
          year so the careers can be read against each other. The Simulate button hands the exact
          pairing to the Simulator, preselected, so the argument can continue there.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">The GOAT index (new in v3)</h2>
        <p className="mt-1">
          The GOAT index ranks the whole roster by one composite: a weighted mean of six components,
          Prestige, Power, Chin, Ring IQ, Heart, and Resume, with the weights normalized by their sum
          so the score stays on the 1 to 99 scale whatever the sliders say. The default weights are
          Prestige 30, Ring IQ 20, Power 15, Resume 15, Chin 10, Heart 10: legacy first, then craft,
          then power and body of work, then durability and workload. Those defaults are a starting
          argument, not a verdict, and the sliders exist because reasonable fans weight these things
          differently. Set every slider but one to zero and the index becomes a pure ranking by that
          single component. The Raw and Era-adjusted toggle applies to all six components, Resume
          included, so era-adjusted mode asks who dominated his own time by the same blend.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">The roster (expanded in v3 and v5)</h2>
        <p className="mt-1">
          Version 3 grew the roster from 147 to 268 fighters. The additions fill the gaps the first
          roster admitted to: champions a division at a time rather than only the stars, a women's
          roster with its own champions and long reigns, and depth from the sport's other heartlands,
          Ghana, Cuba, Thailand, the Philippines, Japan's lighter weights, South Korea, and Eastern
          Europe among them. Every fighter carries the same fields and feeds the same formulas, so a
          minimumweight from Bangkok and a heavyweight from Brooklyn are scored by identical math.
          Records for the less documented champions are the conservative, widely published figures;
          where sources argue, the lower key numbers were preferred over the flattering ones.
        </p>
        <p className="mt-1">
          Version 5 grew the roster again, from 268 to 406 fighters, and the headline is the women's
          roster: 18 to 48, with the pioneers (Jane Couch, Mia St. John, Regina Halmich and her 28
          flyweight title defenses), the great Mexican champions (Ana Maria Torres, Mariana Juarez,
          Jackie Nava), Japan's long-reigning Momo Koseki and Naoko Fujioka, and the current era in
          depth (Christina Hammer, Delfine Persoon, Chantelle Cameron, Jessica McCaskill, Natasha
          Jonas, Dina Thorslund, Yokasta Valle). The men's additions run from Ron Lyle and the
          eighties heavyweight titleholders to a full cruiserweight division and the lighter
          weights' missing champions, and five new countries (Belgium, Costa Rica, Latvia, Uganda,
          Uzbekistan) take the map to 47 nations. Seven fighters gained career timelines, among them
          Halmich, Amanda Serrano and Omar Narvaez, so 72 fighters now carry one.
        </p>
        <p className="mt-1">
          Version 6 is the biggest expansion yet: 247 more fighters take the roster to 653, and the
          women's roster more than doubles, from 48 to 109, with Germany's champions (Ina Menzer,
          Hulya Sahin, Sarah Bormann), Mexico's (Yessica Chavez, Yazmin Rivas, Lourdes Juarez),
          Japan's atomweights (Etsuko Tada, Tenkai Tsunami, Yuko Kuroki), the heavyweight women
          (Vonda Ward, Natascha Ragosina, Lani Daniels) and the modern era in depth (Anne Sophie
          Mathis, Ebanie Bridges, Skye Nicolson, Kim Clavel, Estelle Mossely). The men gain the
          missing champions of every era, from Battling Siki, Maxie Rosenbloom and Gabriel Elorde
          to the Korean and Thai champions of the eighties and today's contenders, and 24 new
          countries take the map to 71 nations. Six fighters gained career timelines (Elorde,
          Veeraphol Sahaprom, Vitali Klitschko, Cecilia Braekhus, Fritzie Zivic, Rosenbloom), so
          78 fighters now carry one.
        </p>
        <p className="mt-1">
          Version 7 is the small nations round: 121 more fighters take the roster to 774, and 27
          countries appear on the map for the first time, from Albania and Angola to Vietnam and
          Zambia. The new flags arrive with their heroes: Verno Phillips of Belize, Taoufik
          Belbouli of Tunisia, Lottie Mwale of Zambia, Jan Zaveck of Slovenia, and Nguyen Thi Thu
          Nhi, the first Vietnamese world champion. The thin countries of the earlier versions get
          depth, too: the Bahamas add their first world champion, Elisha Obed; Panama add Frazer,
          Pinder and Mosquera; the Netherlands go from one fighter to five behind Regilio Tuur.
          Twelve women join, led by Hanna Gabriels, a four division champion from Costa Rica. The
          standards did not move: every record was checked on the fighter's Wikipedia page, and
          anyone whose page argued with itself was left out.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">The tournament (new in v2)</h2>
        <p className="mt-1">
          The fantasy tournament seeds sixteen fighters by Prestige in a standard bracket (1 against 16,
          8 against 9, and so on) and plays every match with the same simulator model described above.
          The generator seed for each match combines a bracket seed with the round, the match, and the
          pairing, so a given field with a given bracket seed always produces the same tournament. It is
          labeled as a simulation throughout, because that is all it is.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">The lineal lineage (new in v4)</h2>
        <p className="mt-1">
          The Lineage view traces the heavyweight crown as the man who beat the man, from Gene Tunney
          in 1926 to Oleksandr Usyk, following the commonly published lineal lists. Where a champion
          retired or was stripped without losing in the ring, the chain marks the crown vacant, and
          the next link records the fight that filled the vacancy rather than a win over the previous
          holder. Three points in the chain are genuine judgment calls, and they are resolved the
          standard way. First, the break of 1967 to 1970: Ali was stripped in 1967 and rival
          claimants held rival belts, so the chain recognizes Joe Frazier from his February 1970
          stoppage of Jimmy Ellis, the fight that unified the claim, rather than from his earlier
          partial recognition or from the 1971 Ali fight itself. Second, Larry Holmes is recognized
          from his October 1980 stoppage of the comebacking Ali; some published lists date his claim
          from the 1978 Ken Norton fight instead. Third, the vacancy after Lennox Lewis retired in
          2004: the chain recognizes Wladimir Klitschko from his 2009 stoppage of Ruslan Chagaev,
          where some lists wait for the 2013 Alexander Povetkin win. Reasonable lists differ at
          exactly these points; the chain says which side it took and why. Three holders (Braddock,
          Leon Spinks, and Shannon Briggs) are not among the 774 roster
          fighters and appear as plain nodes; Michael Spinks and Buster Douglas, plain nodes when
          this view shipped in v4, joined the roster in v5. The validator checks the chain mechanically on every
          build: every non-vacancy link must name the previous holder as the man beaten, and the
          years must never run backwards.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">The rivalry web (new in v4)</h2>
        <p className="mt-1">
          The Rivalries view is derived, not written: it is computed at load from the 78 career
          timelines. A meeting appears only when the fight is in at least one man's key-bout
          timeline and the opponent also carries a timeline, so the web shows famous meetings, not
          complete records; two men who really fought are absent if the fight made neither
          timeline's key bouts, or if one of them has no timeline at all. Because the same fight is
          usually recorded twice, once in each man's timeline from opposite sides, the derivation
          matches records into single meetings: two records are the same fight when they share a
          year and mirror each other (a win against a loss, a draw against a draw), with agreement
          on method and rounds breaking ties in years when a pair fought twice, as Holyfield and
          Lewis did in 1999. Where the two records of one fight disagree on method or rounds, the
          canonical detail is taken from the winner's timeline. Series scores are then simple counts
          over the matched meetings.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">Dream cards (new in v4)</h2>
        <p className="mt-1">
          The Dream Card books up to six fantasy bouts, a main event and five beneath it, and plays
          the night with the same simulator described above. The generator seed for each bout is
          built from the card itself: its name, its venue, and every pairing in order, so a given
          card always produces the same night and changing any name replays it differently. The
          builder warns when two fighters sit more than one weight class apart, counting classes on
          the standard ladder from heavyweight down to minimumweight, but it does not block the
          bout: cross-weight fantasy fights are half the fun of the genre, and the warning is the
          matchmaker's raised eyebrow, not a rule. An upset on the results page is defined
          mechanically, the winner holding the lower Prestige rating of the two.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">Upcoming fights (new in v4.1)</h2>
        <p className="mt-1">
          The Upcoming view is the one live corner of the app: the significant fights ahead,
          title fights and major headliners only, compiled from public broadcaster and
          publication listings (ESPN's boxing schedule, The Ring, and the broadcasters' own
          pages, DAZN, Netflix, Prime Video, TNT and the rest) and refreshed daily. It is a
          snapshot, not a feed: fights move, opponents change, and cards fall apart, so the
          view prints the date the schedule was last updated and drops a fight automatically
          once its date has passed. Where a venue or a US broadcaster was not confirmed in a
          published listing, the field says TBA rather than guessing.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">Recent results (new in v4.1)</h2>
        <p className="mt-1">
          The Results view covers roughly the last ninety days of title fights and major
          headliners, compiled from published reports and refreshed daily alongside the
          schedule. Scorecards follow the same rule as everything else here: they are shown
          only where a report actually published all three judges' scores, and the field is
          left empty where none did. No card is ever reconstructed or filled in from the
          shape of a fight.
        </p>
      </section>

      <section>
        <h2 className="poster-title text-lg text-gold">Known limits</h2>
        <p className="mt-1">
          Records for early era fighters vary slightly between sources; the dataset uses the most widely
          published figures. Title defense counts combine a fighter's reigns across divisions. Punch
          statistics are not in the app at all: CompuBox numbers exist only for televised fights and are
          planned as a subset, never blended into career totals. Career timelines inherit the same source
          variance, and the thinnest timelines belong to fighters whose records were kept far from the
          English language press, Khaosai Galaxy above all. Era-adjusted ratings are only as meaningful
          as their cohorts: the Golden Age band, at 39 fighters, is the smallest, and its standard
          deviations are the shakiest. The v3 roster leans on the same published sources as the
          original 147, but the newest additions include champions whose records were kept far from
          the major record books; their figures are the conservative published ones and are the most
          likely in the dataset to be revised.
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
      name: "Wikiquote",
      what: "The iconic quotes on the fighter profile pages. Every quote was verified on the fighter's own Wikiquote page; quote aggregator sites are never used as a source.",
      status: "Used",
    },
    {
      name: "Wikimedia Commons",
      what: "The venue photographs on the Venues page, all freely licensed and credited to their photographers under each picture.",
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
      <h1 className="sr-only">Sources</h1>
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
