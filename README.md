# Sweet Science Empire

**Live app: [rishabhpande.github.io/sweet-science-empire](https://rishabhpande.github.io/sweet-science-empire/)** · Mirror: [Hugging Face Space](https://huggingface.co/spaces/RishabhPande/sweet-science-empire)

A hundred years of boxing, mapped. One dataset of the sport's stars from 1926 to 2026, turned into a world map, a set of lenses, fighter cards with game-style ratings, a stat explorer, a fight simulator, and a timeline you can scrub from the Long Count Fight to Usyk vs Fury.

It started with a simple idea: boxing fans argue about everything and settle almost nothing, because the numbers live in a hundred scattered places. This project puts the numbers in one place and builds the argument tools on top of them.

## What is in v1

- **147 fighters** across every division and era, each with record, knockouts, times stopped, title defenses, first title year, career span, birthplace coordinates, stance, and best wins. (The roster has since grown to 406; see v3 and v5 below.)
- **21 iconic fights**, from Louis vs Schmeling II to the Thrilla in Manila to Usyk vs Fury I, each with venue and an editorial significance score.
- **15 gyms and arenas**: Kronk, Wild Card, Gleason's, the Garden, the Tokyo Dome, and the rest of the sport's sacred ground.
- **World map** with 13 lenses (champions, total KOs, KO rate, title defenses, prestige, power, southpaw share, three era lenses, longevity, activity, heavyweight land). Every lens recolors the map and re-ranks the countries.
- **Derived ratings** for every fighter: Power, Chin, Ring IQ, Heart, Prestige. Computed from the real record by formulas published in the app and summarized below.
- **Explorer**: any stat against any stat as a scatter plot, plus a sortable, filterable table of everyone.
- **Fight simulator**: pick any two fighters, get win and stoppage probabilities from the derived ratings and a round-by-round story. It is labeled as a simulation everywhere, because it is one.
- **Six advisors**: a Trainer, a Promoter, a Cutman, an Analyst, a Historian, and a Matchmaker, each reading the current lens, year, and selected fighter and saying something specific about them.
- **Timeline**: scrub 1926 to 2026 and watch who was active, who held titles, and which legendary nights were happening.
- **Wonders**: seven immortal boxers and seven legendary fights, picked by stated rules, not by voting.

## What is new in v2

- **Era-adjusted ratings**: every derived rating also exists in an era-adjusted form. A fighter is scored against the fighters of his own era band (assigned by peak year: first title year, or career midpoint), using a z-score rescaled onto the same 1 to 99 range, so 50 is the era average and 65 is one standard deviation above it. Toggle between Raw and Era-adjusted on any fighter card and in the Explorer. Raw stays the default. The formula and its limits are in the app under Methodology and summarized below.
- **Fantasy tournament**: a new view. Sixteen fighters seeded by Prestige in a standard single-elimination bracket, by division (heavyweight by default), from a custom pick of any sixteen, or from the whole roster. Every match is played by the same simulator engine, seeded by a bracket seed, so a bracket is deterministic and replayable: same field, same seed, same results. Play it round by round or all at once, click any match for the round-by-round story, and meet the simulated champion at the end. It is labeled as a simulation everywhere, because it is one.
- **Career timelines**: the 50 highest Prestige fighters carry a timeline of key bouts on their cards, 748 bouts in total across 72 fighters, about ten each: debut, title wins and losses, the famous nights, the final bout. Key bouts only, not complete records. Method and rounds appear only where firmly published; otherwise the bout stands on year, opponent, and result alone.

## What is new in v3

- **Roster expansion to 268 fighters**: 121 additions to the original 147. The gaps get filled division by division: the missing champions of the early heavyweight years (Baer, Carnera, Sharkey), the light heavyweight line from John Henry Lewis and Billy Conn to Michalczewski, the junior divisions in depth (Wilde and Villa at flyweight, Chang and Yuh at light flyweight, Pongsaklek's 21 defenses), a real women's roster (Martin, Laila Ali, Rijker, Holm, Braekhus, and the current champions), and the sport's other heartlands: Ghana (Konadu, Kotey, Clottey), Cuba (Gavilan, Napoles, Casamayor, Rigondeaux), Thailand, the Philippines, Japan's lighter weights, South Korea, and Eastern Europe. New fighters flow into everything automatically: the map and its lenses, the Explorer, the simulator, the tournament pools, and the nations table, which then covered 42 countries.
- **Compare mode**: pick any two fighters and get a radar chart of the six ratings (raw or era-adjusted), a side by side table of the recorded numbers, a plain verdict line counting who leads in how many categories, and, when both fighters carry a career timeline, the two careers interleaved year by year. A Simulate button hands the pairing to the Simulator preselected.
- **GOAT index**: one composite ranking of all 406 fighters. The composite is a weighted mean of six components: Prestige, Power, Chin, Ring IQ, Heart, and Resume, a new rating for the championship body of work (title defenses x 2.4 + total wins x 0.28 + wins over other dataset fighters x 4). Default weights: Prestige 30, Ring IQ 20, Power 15, Resume 15, Chin 10, Heart 10. Six sliders re-weight the components and the list reorders live; each row shows the composite score and the fighter's strongest component. Raw and era-adjusted modes both work, and a reset button restores the defaults.
- **Timeline coverage**: the career timelines cover the current Prestige top 50. They began as the v2 fifty; when the v3 expansion pushed new fighters into the top 50, v3.1 built timelines for them too, and the fighters who dropped out kept theirs; v4.1 then added Frazier, Tyson and Leonard, so 65 fighters carry timelines. They are hand built key-bout histories, not a live leaderboard. The validator checks that the set holds 65 and that every current top 50 fighter has a timeline. (v5 took the set to 72 timelines and 748 bouts; see below.)

## What is new in v4

- **Lineal lineage**: the heavyweight crown as the man who beat the man, Tunney (1926) to Usyk, in a new data file (`src/data/lineage.json`) and a Lineage view: a vertical chain of reign cards with the fight that won each crown, vacancies marked where a champion retired or was stripped without losing in the ring, and the three judgment calls (Frazier recognized from Ellis 1970, Holmes from Ali 1980, Klitschko from Chagaev 2009) stated in the notes and on the Methodology page. Holders who are in the roster open their fighter cards; five who were not at v4 (Braddock, both Spinkses, Douglas, Briggs) render as plain nodes (v5 has since brought Michael Spinks and Douglas into the roster, so three remain outside). The validator now checks the chain mechanically: every non-vacancy link must name the previous holder as the man beaten, the title fight must match the reign's first year, and the years must never run backwards.
- **Rivalry web**: a D3 force-directed graph derived at load from the career timelines, not hand written. The same fight is usually recorded in both men's timelines from opposite sides, so records are matched into single meetings by year plus mirrored result, with method and rounds agreement breaking ties in two-fight years (Holyfield-Lewis 1999, Charles-Marciano 1954). 57 rivalries, 76 meetings, 46 fighters as shipped; the v4.1 timelines took it to 66 rivalries, 91 meetings, 49 fighters. Clicking a node opens the fighter's card; clicking an edge (or a row in the deepest-series list) shows the series score and every meeting. It is labeled honestly in the app: key bouts from the timelines, not complete records, so real meetings are missing whenever a fight made neither man's key bouts or one man has no timeline.
- **Dream card builder**: book up to six fantasy bouts, a main event and five beneath it, with an optional card name and a venue from the gyms and arenas table. The builder warns (and does not block) when two fighters sit more than one weight class apart. Fight Night plays every bout with the simulator, seeded by the card itself (name, venue, and pairings in order), so the same card always produces the same night, and renders a results report undercard first and main event last, flagging upsets, defined mechanically as a winner with the lower Prestige rating.

## What is new in v4.1

- **Three missing timelines**: Joe Frazier, Mike Tyson and Sugar Ray Leonard carry career timelines now, 14 key bouts each (681 in total across 65 fighters). They were the famous hole in the v4 rivalry web: Ali vs Frazier, Tyson vs Holyfield and Lewis, Leonard vs Duran, Hearns and Hagler all appear as edges now.
- **Upcoming fights**: a live schedule view (`src/data/upcoming.json`) covering the significant fights from the last update through roughly the next three months: date, a days-from-today countdown computed at runtime, the stakes, the venue and city, and how to watch in the US. Fights drop off the page at runtime once their date passes, so the section ages gracefully between updates. The schedule is compiled from public broadcaster and publication listings, refreshed daily and subject to change; an unconfirmed venue or broadcaster reads TBA rather than a guess.
- **Recent results**: a Results view (`src/data/recent.json`) next to Upcoming, newest first: the title fights and major headliners of roughly the last ninety days, with the winner, method and round, the stakes, the venue, a short factual summary, and the judges' scorecards where a published report carried all three. Results and scorecards are compiled from published reports and refreshed daily; where no report published the cards, the field is null, never reconstructed.

## What is new in v5

- **Roster expansion to 406 fighters**: 138 additions to the v4 roster of 268. The heavyweight bench gets its missing contenders and forgotten champions (Lyle, Young, Cooney, the fragmented eighties titleholders Witherspoon, Thomas, Tubbs, Page and Dokes, Douglas, Sanders, McCall, Mercer, Morrison, Golota, Byrd, Ruiz Jr. and Povetkin). Cruiserweight becomes a real division (Jirov, Juan Carlos Gomez, Adamek, Cunningham, Glowacki, Makabu, Dorticos, Briedis, Okolie). The lighter weights deepen across every era: Laciar, Betulio Gonzalez, Chitalada and Arbachakov at flyweight, Zaragoza and Pintor at the bantam weights, Tokuyama, Penalosa and Ancajas at super flyweight, Grigorian's 17 defenses at lightweight, Serrano and Uchiyama at super featherweight, Oleydong and Takayama at minimumweight. Five new countries join the map (Belgium, Costa Rica, Latvia, Uganda, Uzbekistan), so the nations table now covers 47 countries.
- **A real women's roster**: from 18 fighters to 48. The pioneers are here (Couch, St. John, Halmich and her 28 flyweight title defenses in Germany, Kentikian), the great Mexican champions (Torres, Juarez, Nava, Munoz, Zamora), Japan's long-reigning champions (Koseki and her record 17 atomweight defenses, Fujioka), and the modern stars' peers and rivals (Hammer, Persoon, Cameron, McCaskill, Jonas, Harper, Thorslund, Valle, Mrdjenovich, Crews-Dezurn). Same fields, same formulas, same standards as the men's roster.
- **Seven new timelines**: Regina Halmich, Amanda Serrano, Momo Koseki, Ana Maria Torres and Omar Narvaez (27 title defenses across two divisions) carry key-bout timelines, and so do Claressa Shields and Mike McCallum, whom the bigger roster's named-win web pushed into the Prestige top 50. The set now holds 72 timelines and 748 key bouts, and the rivalry web derived from them grows to 69 rivalries, 96 meetings and 52 fighters: McCallum vs Toney and McCallum vs Curry join the web, as does Narvaez vs Inoue.
- **Lineage completions**: Michael Spinks and Buster Douglas were plain nodes in the Lineage view, holders with no roster entry. Both are full roster fighters now, so only Braddock, Leon Spinks and Shannon Briggs remain outside.

## What is new in v5.1

- **Fun facts for the Prestige top 25**: a new data file (`src/data/funfacts.json`) and a Fun Facts section on the fighter card, covering exactly the 25 highest Prestige fighters in the roster (Armstrong, Chavez and Louis at the top; Halmich, Narvaez and Wonjongkam carrying the lighter weights and the women's roster). Each fighter gets at least 15 facts in a fixed order: the first three are career facts (signature achievements, records, defining fights), and the rest are the lesser-known material fans trade, from Armstrong's poetry books and Pep's plane crash to Ottke's two apprenticeships and Wonjongkam's Muay Thai start. 441 facts in total. The validator checks the coverage mechanically: every Prestige top 25 fighter must have an entry of at least 15 facts, and no fact may slip in an em-dash or en-dash.

## What is new in v9

- **The photography layer** (`src/data/images.json`): 22 curated images from Wikimedia Commons, every one verified public domain or CC0 / CC BY / CC BY-SA on its Commons file page before admission, with photographer credit and license stored in the data and printed wherever the photo appears. Famous is not the same as free: the copyrighted wire classics are deliberately absent, and the set leans on the public domain goldmine instead, Bain News and wire photos of the twenties and thirties, the Library of Congress, the World Telegram archive, the LA Daily News collection at UCLA, and the Smithsonian. Eight frames make up the in-the-ring set (Louis over Schmeling in 1938, the AP frame of Ali over Liston in 1965, the Long Count, Robinson and Pep in action, Mayweather's comeback night, Katie Taylor at the London Olympics, and George Bellows' 1924 painting of Dempsey knocked through the ropes), alongside five portraits, Armstrong training twice over, the 1938 Louis and Schmeling weigh-in, Tunney's actual Long Count gloves at the Smithsonian, two ring photographs and two crowd photographs.
- **A poster hero and dressed sections**: the landing page now opens full bleed on the 1938 Louis and Schmeling photograph, graded dark and gold so the poster type sits on top of it, with the credit in the corner. Section headers wear quiet photographic backdrops under heavy night gradients: Tunney's gloves behind Fun Facts, the MGM Grand ring behind the Rooms, Armstrong's hand wraps behind the GOAT Index, and the Soldier Field crowd behind Legendary Fights. Nothing sits behind dense tables.
- **Photographs on cards**: seven Prestige fighters (Armstrong, Louis, Pep, Robinson, Ali, Moore, Mayweather) carry a verified era photograph on their fighter cards, and five Legendary Fights (the Long Count, Louis and Schmeling II, the St. Valentine's Day Massacre, Marciano and Walcott I, Ali and Liston II) carry one on theirs; the other fight cards wear a poster placeholder rather than a borrowed image. A new Iconic Images page gathers the whole set with category filters, and a strip of the same frames runs along the landing page. All photographs are Commons thumbnails, lazy loaded, with fixed aspect boxes so nothing shifts as they arrive. The validator now covers the image data (Commons-only URLs, free license named in every credit, linked fighters and fights must exist, no em-dashes or en-dashes).

## What is new in v8

- **Search across the whole atlas**: a search box in the header and a dedicated Search page match fighters by name, nickname, country, division and birthplace, fun facts by their text, and venues by name, city, country and the fighters in their iconic fights. Matching is token based with accents folded, results are grouped as you type, Escape clears, and clicking a fighter opens his card while clicking a venue opens its room page. All client side against the bundled data, no new dependencies.
- **The Rooms: the 30 most storied venues in boxing** (`src/data/venues.json`): a new Venues page with the Garden, Wembley Stadium, Caesars Palace's old outdoor arena, the Polo Grounds, the Tokyo Dome, Korakuen Hall, the Araneta Coliseum, Luna Park, York Hall and 21 more, past and present, ten countries between them. Every venue carries a Wikimedia Commons photograph with the photographer's name and license credited under the picture (all 30 have one; the file format allows a null photo with a styled poster placeholder, and the validator enforces all-or-nothing photo fields). Each room lists 2 to 4 iconic fights, 89 in total, every one checked against the venue's or the fight's Wikipedia page, and fighters who are in the roster link through to their cards. The validator now covers venues (exactly 30, capacities, opening and closing years consistent with their fights, no em-dashes or en-dashes) and search integrity (every field the search indexes is a usable string).

## What is new in v6

- **Roster expansion to 653 fighters**: 247 additions to the v5 roster of 406, every record cross-checked against Wikipedia fighter pages and widely published sources (BoxRec is still deliberately not used). The women's roster more than doubles, from 48 to 109: the German era in depth (Menzer, Sahin, Bormann, Adler), Mexico's champions (Chavez, Rivas, Lourdes Juarez, Garcia, Enriquez), Japan's atomweights (Tada, Tsunami, Kuroki, Iwakawa), Argentina (Farias, Oliveras), the heavyweight women (Ward, Mahfood, Robinson, Ragosina, Daniels, Peres), and the current stars' rivals (Mathis, Lauren, Bridges, Nicolson, Clavel, Spencer, Mossely). The men's additions fill the historical gaps: the old-timers (Siki, Rosenbloom, Loughran, Zivic, Beau Jack, Montgomery), the postwar champions (Maxim, Bobo Olson, Turpin, Giardello, Tiger, Benvenuti, Mazzinghi), the Korean and Japanese champions of the eighties (Moon, Park, Chi), the Thai bantamweights, South Africa's super bantamweights (Ncita, Ledwaba), and the modern contenders (Whyte, Fortuna, Walters, Mbilli). Gabriel Elorde, the great Filipino junior lightweight champion missing until now, finally joins.
- **24 new nations**: the map grows from 47 to 71 countries, adding Spain, Greece, Turkey, Finland, Croatia, Bulgaria, the Czech Republic, Montenegro, Kyrgyzstan, Mongolia, India, Pakistan, Israel, Senegal, Cameroon, Zimbabwe, Malawi, Kenya, Guyana, the Bahamas, Trinidad and Tobago, the Dominican Republic, Peru and Uruguay.
- **Six new career timelines**: the bigger roster pushed Gabriel Elorde, Veeraphol Sahaprom, Vitali Klitschko and Cecilia Braekhus into the Prestige top 50, and Fritzie Zivic and Maxie Rosenbloom arrived already belonging there; all six gained timelines built from their published record tables, so 78 fighters now carry one and the key bout count rises to 831. The expansion also exposed a swapped pair of entries in Sandy Saddler's timeline (his two Elorde fights had each other's years and results); both are corrected to match the published record. Canelo Alvarez and Maxie Rosenbloom climbed into the Prestige top 25 on the strength of the new roster, so both gain fun facts entries, and the file now holds 475 facts for 27 fighters.

## What is new in v7.1

- Fun Facts gets its own page in the main menu: a poster framed random fact on every visit, an
  Another fact button, a counter, and a browse by fighter grid covering all 28 fighters and 494
  facts, each opening the full list or the fighter card.
- A gold Facts marker now sits next to the name of every fighter who has fun facts, in the
  Explorer table, the GOAT Index, the Wonders list, the map country panels and the fighter card
  itself, so the story carriers are easy to spot.
- The landing page deals one random fact up front as a taste of the page.
- Polish pass: a gold ruled sticky header, a soft fade as views change and facts swap, lift and
  shadow hovers on cards, gold scrollbar and selection accents, visible keyboard focus rings, and
  reduced motion support. No new dependencies.

## What is new in v7

- **Roster expansion to 774 fighters, built for the small nations**: 121 additions, and this time the map comes first. 27 countries appear for the first time: Albania, Angola, Belize, Bolivia, Bosnia and Herzegovina, Egypt, Guatemala, Iraq, Laos, Libya, Lithuania, Malaysia, Malta, Monaco, Morocco, Namibia, Nepal, Paraguay, Serbia, Sierra Leone, Slovenia, Syria, Tajikistan, Tanzania, Tunisia, Vietnam and Zambia. The new flags bring their national heroes with them: Verno Phillips, the world champion from Belize City; Taoufik Belbouli, who held the WBA cruiserweight title for Tunisia; Lottie Mwale and Felix Bwalya for Zambia; Julius Indongo and Paulus Moses for Namibia; Jan Zaveck, Slovenia's IBF welterweight champion; Nguyen Thi Thu Nhi, the first Vietnamese boxer to win a world title; and Sara Bailey, who claimed the WBA light flyweight title in her fourth professional fight.
- **Depth for the thin countries**: the one and two fighter nations of v6 get reinforcements. The Bahamas add Elisha Obed, the first Bahamian world champion, plus Sherman Williams and Jermain Mackey. Panama add two champions of the seventies, Alfonso Frazer and Enrique Pinder, and Vicente Mosquera. Guyana add Howard Eastman, Andre Purlette and former WBA welterweight champion Andrew Lewis. Nicaragua add Eddie Gazo, who held the WBA and lineal light middleweight titles and defended them three times. The Netherlands go from one fighter to five, led by WBO super featherweight champion Regilio Tuur and his five title defenses. Twelve women join, among them Hanna Gabriels of Costa Rica, a champion in four weight classes with nine title defenses, Bulgaria's Galina Ivanova and Daisy Lang, and Peru's Linda Laura Lecca.
- **Same standards, stated plainly**: every record was verified on the fighter's Wikipedia page, infobox checked against the record table, and BoxRec is still deliberately not used. Fighters whose pages could not settle their own numbers were left out, among them Kamel Bou Ali of Tunisia, whose infobox and record summary disagree, and Ecuador's Carlos Gongora and Erick Bone, whose infoboxes run ahead of their published tables. No new fighter cracks the Prestige top 50, so the 78 timelines carry over unchanged. The bigger roster does push Antonio Cervantes into the Prestige top 25, because his old title win over Alfonso Frazer now counts against a roster fighter, so Cervantes gains a fun facts entry and the file grows to 494 facts for 28 fighters.

## What is new in v20

- **Pound for Pound, the full argument**: every one of the 50 entries on the editorial all-time
  list now carries the complete case for its place, four to six lines each. The biggest wins,
  the titles and the length of the reigns, what made the man special in his era, and the honest
  clause on why he sits at that slot rather than the one above or below it: the short prime, the
  thin division, the one man he could never solve. The order itself is unchanged from v19, and
  every name was re-verified against the roster, all 50 links resolving to the right profile.

## What is new in v19

- **Pound for Pound**: the editorial all-time top 50, argued rather than computed. One fixed
  order with a written case for every name, weighing resume, dominance, longevity, titles won
  across divisions, quality of opposition and era context. It sits beside the GOAT Index, not
  on top of it: the Index ranks by formula and this page is the judgment call, and the two are
  meant to disagree in places. Each row shows the divisions the man conquered, his record and
  career span from the dataset, and his derived Overall rating for reference, with a name click
  through to the full profile. A footnote owns the honest gap: Sam Langford, Bob Fitzsimmons
  and Jack Johnson are not yet in the atlas, because their careers began before 1906, the
  dataset's current floor, and are omitted by data coverage rather than by merit.

## What is new in v18

- **Divisions**: every weight class argued on its own page. Pick one of the 17 divisions and the
  men line up by Overall, Prestige, Power or Ring IQ, raw or era-adjusted, with an era scope that
  can keep the argument inside one generation. Above the table sit the division's all-time marks
  (most wins, most knockouts, most defenses, longest career, highest KO rate, youngest champion),
  read straight off the recorded fields, and below it the top men's career spans are drawn as
  arcs with a gold tick at the first title year.
- **The Draw**: the fantasy matchup you did not have to pick. Two names come out of a hat under a
  rule you set (open draw, same division, cross era, civil war, legends only, or orthodox against
  southpaw), and the Simulator's engine calls the fight on the spot, with a route through to the
  full round by round.
- **Explorer filters**: the scatter and the table now narrow together by stance, status, era of a
  fighter's prime, and country, with unbeaten only and champions only switches and a live count of
  what the filters leave standing.
- **Share this fighter**: every profile carries a share button that hands over one line with the
  record, the division and the Overall rating, plus the profile's deep link, through the system
  share sheet where one exists and the clipboard everywhere else.
- No data files changed and no rating formula moved. Everything above reads the roster exactly
  as v17 left it.

## The derived ratings, in short

The full formulas are in the app under Methodology. The short version:

- **Power**: knockout rate, adjusted upward when the knockouts came against championship level opposition, plus a small bonus for career KO total.
- **Chin**: how rarely a fighter was stopped across his whole career. Never stopped in fifty fights rates near the top.
- **Ring IQ**: decision dominance, meaning the share of wins that came on the cards, weighted by win rate and title experience.
- **Heart**: a proxy from workload. Total bouts, title defenses, and career length. There is no record book column for courage, and the methodology page says this is the softest rating.
- **Prestige**: title defenses, wins over other fighters in the dataset, total wins, an unbeaten bonus, and longevity.
- **Resume**: title defenses, total wins, and wins over other dataset fighters, weighted toward defenses. It exists so the GOAT index can price the championship body of work separately from legacy.

Ratings run 1 to 99 and are estimates for exploration and fun. The recorded numbers underneath them are the real thing.

**Era adjustment**: raw ratings judge a man against the whole century. The era-adjusted version computes, for each rating and each era band, the cohort mean and standard deviation, then maps the fighter's z-score onto the same scale: 50 + 15 x z, clamped to 1 to 99. Cohorts are the app's five era bands by peak year (39 to 74 fighters each after the v3 expansion). Decade cohorts were rejected on purpose: the 1910s cohort has 3 fighters and the 1920s has 8, and a z-score over a handful of men is noise. The honest limit: adjustment measures dominance over contemporaries. It does not prove one era was as strong as another, and a big era-adjusted number in a thin era is not the same claim as a big raw number in a deep one.

## Data sources

- **Wikipedia** is the open backbone: records, title histories, results, venues.
- **Wikidata** cross-checks birthplaces, dates, and totals.
- **OpenBoxing and public record books** sanity check the early era fighters, whose records vary a little between sources. Where sources disagree, the most widely published figure wins.
- **Olympic results** and public **Ring and TBRB rankings** are planned additions.
- **CompuBox** punch stats exist only for televised fights, so they are planned as a clearly labeled subset for big fights, never blended into career numbers.
- **The live schedule and results** (v4.1) are compiled from ESPN's boxing schedule, The Ring, BoxingScene and the broadcasters' own listings (DAZN, Netflix, Prime Video, TNT, ESPN), refreshed daily and subject to change.
- **The fun facts** (v5.1) are drawn from the same open backbone, Wikipedia and Wikidata, plus widely published reporting (Hall of Fame citations, The Ring, national broadcaster profiles). Every fact is one that a published source states outright; where a famous story is legend rather than record, the fact says so instead of presenting it as settled history.
- **BoxRec** is not scraped. Its terms forbid it, and this project stays on the right side of that line even though it is the deepest database in the sport.

## Run it

```bash
npm install
npm run dev      # local development
npm test         # validates the datasets and rebuilds nations.json
npm run build    # static output in dist/
```

The build is a plain static site (Vite + React + TypeScript + Tailwind, D3 for the map and charts). Host the `dist/` folder anywhere.

## Roadmap

- Division by division expansion of the dataset toward every world champion of the century, not just the stars.
- Punch stats subset for televised superfights, clearly separated from career totals.
- A who-beat-who network graph, so the Ali to Frazier to Foreman web is one picture.
- Title lineage timelines: every belt, every holder, one long river per division.
- Gym pages with the fighters each gym produced.
- Amateur and Olympic pedigrees on the fighter cards.

## A note on honesty

Career records for famous fighters are well established and this dataset uses them as published. Title defense counts combine a fighter's reigns across divisions. A few numbers for early era fighters and still-active fighters are the best published figures at build time and will drift as careers continue. Anything derived or estimated says so in the app, in the methodology, and here.

The career timelines are the softest data in the project. They are key bouts chosen from widely published summaries, not complete records, and the thinnest belong to fighters whose careers were documented far from the English language press: Khaosai Galaxy's timeline has six entries against an average of ten. Where a method or a round count could not be confirmed, it was left out rather than guessed.

The v3 additions carry the same standard and one extra caveat. Champions whose careers were documented mostly outside the English language record books, several of the Thai, Korean, and early era additions above all, use the conservative widely published figures, and a few of their secondary numbers (times stopped above all) are best published knowledge rather than settled record. Active fighters' records are as of late November 2026 and will drift as their careers continue.
