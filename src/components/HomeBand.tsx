import {
  DETAIL_STATS,
  FIGHTERS,
  FIGHTS,
  GYMS,
  HERO_IMAGE,
} from "../lib/derived";
import Button from "./ui/Button";
import Stat from "./ui/Stat";

// The home band (v12, split in Phase 3). The old Enter the Empire
// gate is gone: the atlas opens on the map. Phase 3 splits the band
// in two so the map is the landing's second screenful, not its
// fifth: HomeHero carries the poster, the one-line promise, the
// single primary call to action and the headline numbers; the App
// then renders the lens switcher and the live map; HomeDaily
// carries the day's rotating features below the map. Rotation is
// by calendar day (days since the epoch), so every visitor on a
// given day sees the same fact, fighter and venue.
//
// Since the v15 dataset split, HomeDaily lives in its own file and
// loads as a lazy chunk with the detail datasets (photographs,
// timelines, fun facts) it renders from. HomeHero stays in the
// entry: it needs only the roster, the hero photograph record and
// the validator-locked counts in DETAIL_STATS.

export type HomePath = "explorer" | "funfacts" | "venues" | "gallery" | "goat" | "onthisday";

export function HomeHero({ onExploreMap }: { onExploreMap: () => void }) {
  const totalKOs = FIGHTERS.reduce((s, f) => s + f.kos, 0);
  const totalDefenses = FIGHTERS.reduce((s, f) => s + f.titleDefenses, 0);

  return (
    <div className="relative overflow-hidden border border-line">
      <div aria-hidden className="absolute inset-0">
        <img
          src={HERO_IMAGE.image}
          alt=""
          width={HERO_IMAGE.width}
          height={HERO_IMAGE.height}
          className="photo-hero h-full w-full object-cover object-[center_30%]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-night/85 via-night/60 to-night" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 50% 30%, rgba(143,14,36,0.22), transparent 60%), radial-gradient(ellipse 50% 40% at 50% 85%, rgba(201,162,39,0.12), transparent 60%)",
          }}
        />
      </div>
      <div className="relative px-6 py-9 text-center md:py-11">
        <div className="font-mono text-[11px] uppercase tracking-[0.35em] text-gold">
          1926 to 2026 · one hundred years of the fight game
        </div>
        <h1 className="poster-title mt-3 text-5xl text-bone md:text-7xl">
          Sweet Science <span className="text-crimson">Empire</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-bone/90">
          A century of boxing on one map: every star, the rooms they made famous, and ratings
          that finally settle the argument.
        </p>
        <div className="mt-6">
          <Button variant="primary" onClick={onExploreMap} className="px-8">
            Explore the map
          </Button>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3">
          {[
            { v: String(FIGHTERS.length), k: "fighters mapped" },
            { v: totalKOs.toLocaleString(), k: "knockouts counted" },
            { v: totalDefenses.toLocaleString(), k: "title defenses" },
            { v: `${DETAIL_STATS.timelines}`, k: "career timelines" },
            { v: `${FIGHTS.length} fights · ${GYMS.length} halls`, k: "legendary nights and gyms" },
          ].map((s) => (
            <Stat key={s.k} value={s.v} label={s.k} size="lg" />
          ))}
        </div>
        <div className="mt-4 font-mono text-[10px] text-bone/70">
          Yankee Stadium, 1938: Louis over Schmeling. {HERO_IMAGE.imageCredit} · Wikimedia Commons
        </div>
      </div>
    </div>
  );
}

