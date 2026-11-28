# Sweet Science Empire

A hundred years of boxing, mapped. One dataset of the sport's stars from 1926 to 2026, turned into a world map, a set of lenses, fighter cards with game-style ratings, a stat explorer, a fight simulator, and a timeline you can scrub from the Long Count Fight to Usyk vs Fury.

It started with a simple idea: boxing fans argue about everything and settle almost nothing, because the numbers live in a hundred scattered places. This project puts the numbers in one place and builds the argument tools on top of them.

## What is in v1

- **147 fighters** across every division and era, each with record, knockouts, times stopped, title defenses, first title year, career span, birthplace coordinates, stance, and best wins.
- **21 iconic fights**, from Louis vs Schmeling II to the Thrilla in Manila to Usyk vs Fury I, each with venue and an editorial significance score.
- **15 gyms and arenas**: Kronk, Wild Card, Gleason's, the Garden, the Tokyo Dome, and the rest of the sport's sacred ground.
- **World map** with 13 lenses (champions, total KOs, KO rate, title defenses, prestige, power, southpaw share, three era lenses, longevity, activity, heavyweight land). Every lens recolors the map and re-ranks the countries.
- **Derived ratings** for every fighter: Power, Chin, Ring IQ, Heart, Prestige. Computed from the real record by formulas published in the app and summarized below.
- **Explorer**: any stat against any stat as a scatter plot, plus a sortable, filterable table of everyone.
- **Fight simulator**: pick any two fighters, get win and stoppage probabilities from the derived ratings and a round-by-round story. It is labeled as a simulation everywhere, because it is one.
- **Six advisors**: a Trainer, a Promoter, a Cutman, an Analyst, a Historian, and a Matchmaker, each reading the current lens, year, and selected fighter and saying something specific about them.
- **Timeline**: scrub 1926 to 2026 and watch who was active, who held titles, and which legendary nights were happening.
- **Wonders**: seven immortal boxers and seven legendary fights, picked by stated rules, not by voting.

## The derived ratings, in short

The full formulas are in the app under Methodology. The short version:

- **Power**: knockout rate, adjusted upward when the knockouts came against championship level opposition, plus a small bonus for career KO total.
- **Chin**: how rarely a fighter was stopped across his whole career. Never stopped in fifty fights rates near the top.
- **Ring IQ**: decision dominance, meaning the share of wins that came on the cards, weighted by win rate and title experience.
- **Heart**: a proxy from workload. Total bouts, title defenses, and career length. There is no record book column for courage, and the methodology page says this is the softest rating.
- **Prestige**: title defenses, wins over other fighters in the dataset, total wins, an unbeaten bonus, and longevity.

Ratings run 1 to 99 and are estimates for exploration and fun. The recorded numbers underneath them are the real thing.

## Data sources

- **Wikipedia** is the open backbone: records, title histories, results, venues.
- **Wikidata** cross-checks birthplaces, dates, and totals.
- **OpenBoxing and public record books** sanity check the early era fighters, whose records vary a little between sources. Where sources disagree, the most widely published figure wins.
- **Olympic results** and public **Ring and TBRB rankings** are planned additions.
- **CompuBox** punch stats exist only for televised fights, so they are planned as a clearly labeled subset for big fights, never blended into career numbers.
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
