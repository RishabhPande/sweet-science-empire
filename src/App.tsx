import { useCallback, useEffect, useMemo, useState } from "react";
import HomeBand, { HomePath } from "./components/HomeBand";
import WorldMap from "./components/WorldMap";
import FighterCard from "./components/FighterCard";
import FighterProfile from "./components/FighterProfile";
import Explorer from "./components/Explorer";
import Simulator from "./components/Simulator";
import Tournament from "./components/Tournament";
import DreamCard from "./components/DreamCard";
import Compare from "./components/Compare";
import GoatIndex from "./components/GoatIndex";
import Advisors from "./components/Advisors";
import Timeline from "./components/Timeline";
import Lineage from "./components/Lineage";
import Rivalries from "./components/Rivalries";
import Upcoming from "./components/Upcoming";
import Results from "./components/Results";
import Wonders from "./components/Wonders";
import FunFacts from "./components/FunFacts";
import Search from "./components/Search";
import Venues from "./components/Venues";
import Gallery from "./components/Gallery";
import FactBadge from "./components/FactBadge";
import { PhotoCredit, SectionBackdrop } from "./components/Photo";
import { Methodology, Sources } from "./components/InfoPages";
import {
  FIGHTERS,
  FIGHTS,
  Fighter,
  LENSES,
  LensKey,
  VENUES,
  Venue,
  countryAggregates,
  fightPhotoFor,
  imageById,
} from "./lib/derived";

/* Deep links (v12): #/fighter/<slug> and #/venue/<slug>, where the
   slug is the name lowercased with every run of non-alphanumerics
   folded to a single hyphen. Shareable, and the back button walks
   them because each profile or venue open pushes a hash entry. */
const slugify = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

type View =
  | "map"
  | "explorer"
  | "profile"
  | "search"
  | "venues"
  | "funfacts"
  | "gallery"
  | "simulator"
  | "tournament"
  | "dreamcard"
  | "compare"
  | "goat"
  | "advisors"
  | "timeline"
  | "lineage"
  | "rivalries"
  | "wonders"
  | "fights"
  | "upcoming"
  | "results"
  | "methodology"
  | "sources";

const NAV: { key: View; label: string }[] = [
  { key: "map", label: "Map" },
  { key: "explorer", label: "Explorer" },
  { key: "search", label: "Search" },
  { key: "venues", label: "Venues" },
  { key: "funfacts", label: "Fun Facts" },
  { key: "gallery", label: "Iconic Images" },
  { key: "simulator", label: "Simulator" },
  { key: "tournament", label: "Tournament" },
  { key: "dreamcard", label: "Dream Card" },
  { key: "compare", label: "Compare" },
  { key: "goat", label: "GOAT Index" },
  { key: "advisors", label: "Advisors" },
  { key: "timeline", label: "Timeline" },
  { key: "lineage", label: "Lineage" },
  { key: "rivalries", label: "Rivalries" },
  { key: "wonders", label: "Wonders" },
  { key: "fights", label: "Legendary Fights" },
  { key: "upcoming", label: "Upcoming" },
  { key: "results", label: "Results" },
  { key: "methodology", label: "Methodology" },
  { key: "sources", label: "Sources" },
];

export default function App() {
  const [view, setView] = useState<View>("map");
  const [lensKey, setLensKey] = useState<LensKey>("champions");
  const [selected, setSelected] = useState<Fighter | null>(null);
  const [country, setCountry] = useState<string | null>(null);
  const [year, setYear] = useState(1975);
  const [showHubs, setShowHubs] = useState(true);
  const [simPreset, setSimPreset] = useState<{ a: Fighter; b: Fighter | null } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [venueFocus, setVenueFocus] = useState<Venue | null>(null);
  const [profileFighter, setProfileFighter] = useState<Fighter | null>(null);

  const lens = LENSES.find((l) => l.key === lensKey)!;
  const rankings = useMemo(() => countryAggregates(lens), [lens]);
  const countryFighters = useMemo(
    () => (country ? FIGHTERS.filter((f) => f.country === country) : []),
    [country]
  );

  /* Apply a deep link hash to state. Runs on first load and on every
     hashchange, which is what makes the back button walk profiles
     and venues. Idempotent: applying the hash for the fighter or
     venue already on screen changes nothing. */
  const applyHash = useCallback(() => {
    const m = window.location.hash.match(/^#\/(fighter|venue)\/(.+)$/);
    if (!m) return;
    if (m[1] === "fighter") {
      const f = FIGHTERS.find((x) => slugify(x.name) === m[2]);
      if (f) {
        setProfileFighter(f);
        setSelected(null);
        setView("profile");
      }
    } else {
      const v = VENUES.find((x) => slugify(x.name) === m[2]);
      if (v) {
        setVenueFocus(v);
        setView("venues");
      }
    }
  }, []);

  useEffect(() => {
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [applyHash]);

  const clearHash = () => {
    if (window.location.hash) {
      window.history.pushState(null, "", window.location.pathname + window.location.search);
    }
  };

  const goView = (v: View) => {
    setView(v);
    clearHash();
  };

  const goSimulate = (f: Fighter) => {
    setSimPreset({ a: f, b: null });
    setView("simulator");
    clearHash();
  };

  const goSimulatePair = (a: Fighter, b: Fighter) => {
    setSimPreset({ a, b });
    setView("simulator");
    clearHash();
  };

  // The full profile page (v10). List views route their fighter
  // clicks here; the map and Explorer keep the compact card in their
  // side panels, with a Full profile button on the card itself.
  // Opening a profile or a venue also writes its deep link hash.
  const openProfile = (f: Fighter) => {
    setProfileFighter(f);
    setSelected(null);
    setView("profile");
    const h = `#/fighter/${slugify(f.name)}`;
    if (window.location.hash !== h) window.location.hash = h;
  };

  const openVenue = (v: Venue) => {
    setVenueFocus(v);
    setView("venues");
    const h = `#/venue/${slugify(v.name)}`;
    if (window.location.hash !== h) window.location.hash = h;
  };

  return (
    <div className="grain min-h-screen">
      <header className="sticky top-0 z-40 border-b border-gold/25 bg-night/95 shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
          <button
            onClick={() => goView("map")}
            className="poster-title text-xl text-bone transition-colors hover:text-goldbright"
          >
            Sweet Science <span className="text-crimson">Empire</span>
          </button>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (view !== "search") setView("search");
            }}
            onFocus={() => {
              if (view !== "search") setView("search");
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setSearchQuery("");
            }}
            placeholder="Search fighters, facts, venues"
            aria-label="Search fighters, facts and venues"
            autoComplete="off"
            className="w-44 border border-line bg-coal px-3 py-1.5 font-mono text-[11px] text-bone placeholder:text-faded focus:border-gold sm:w-60"
          />
          <nav className="scroll-thin -mx-1 flex max-w-full flex-nowrap gap-1 overflow-x-auto px-1 pb-1 md:flex-wrap md:overflow-visible md:pb-0">
            {NAV.map((n) => (
              <button
                key={n.key}
                onClick={() => goView(n.key)}
                className={`whitespace-nowrap px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-widest transition-colors ${
                  view === n.key ? "bg-gold font-bold text-night" : "text-faded hover:bg-coal hover:text-gold"
                }`}
              >
                {n.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main key={view} className="view-enter mx-auto max-w-7xl px-4 py-6">
        {view === "map" && (
          <div>
            <HomeBand
              onSearch={(q) => {
                setSearchQuery(q);
                goView("search");
              }}
              onOpenFighter={openProfile}
              onOpenVenue={openVenue}
              onNavigate={(p: HomePath) => goView(p)}
            />
            <div className="flex flex-wrap items-center gap-2">
              {LENSES.map((l) => (
                <button
                  key={l.key}
                  onClick={() => setLensKey(l.key)}
                  className={`border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                    lensKey === l.key
                      ? "border-gold bg-gold font-bold text-night"
                      : "border-line text-faded hover:border-gold hover:text-gold"
                  }`}
                >
                  {l.label}
                </button>
              ))}
              <label className="ml-2 flex cursor-pointer items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-faded">
                <input
                  type="checkbox"
                  checked={showHubs}
                  onChange={(e) => setShowHubs(e.target.checked)}
                />
                Gyms and arenas
              </label>
            </div>
            <p className="mt-3 max-w-3xl text-[15px] text-bone/85">{lens.blurb}</p>

            <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_340px]">
              <WorldMap
                lens={lens}
                rankings={rankings}
                year={null}
                showHubs={showHubs}
                onSelectFighter={setSelected}
                onSelectCountry={setCountry}
              />
              <div className="space-y-4">
                {selected ? (
                  <FighterCard fighter={selected} onClose={() => setSelected(null)} onSimulate={goSimulate} onOpenProfile={openProfile} />
                ) : (
                  <div className="border border-line bg-card p-4">
                    <h3 className="poster-title text-lg text-gold">Country rankings</h3>
                    <p className="mb-2 font-mono text-[11px] text-faded">Under the {lens.label} lens. Click a row or a country.</p>
                    <ol className="divide-y divide-line">
                      {rankings.slice(0, 12).map((r, i) => (
                        <li key={r.country}>
                          <button
                            onClick={() => setCountry(r.country)}
                            className="flex w-full items-baseline justify-between py-1.5 text-left transition-colors hover:text-gold"
                          >
                            <span>
                              <span className="mr-2 font-mono text-xs text-crimson">{i + 1}</span>
                              <span className="font-semibold">{r.country}</span>
                            </span>
                            <span className="font-mono text-xs text-faded">{lens.format(r.value)}</span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {country && (
                  <div className="border border-line bg-card p-4">
                    <div className="flex items-baseline justify-between">
                      <h3 className="poster-title text-lg text-gold">{country}</h3>
                      <button
                        onClick={() => setCountry(null)}
                        className="font-mono text-[11px] text-faded hover:text-gold"
                      >
                        clear
                      </button>
                    </div>
                    <ul className="mt-2 divide-y divide-line">
                      {countryFighters.map((f) => (
                        <li key={f.name}>
                          <button
                            onClick={() => setSelected(f)}
                            className="flex w-full items-baseline justify-between py-1.5 text-left transition-colors hover:text-gold"
                          >
                            <span className="font-semibold">
                              {f.name}
                              <FactBadge name={f.name} />
                            </span>
                            <span className="font-mono text-xs text-faded">
                              {f.wins}-{f.losses}-{f.draws} · {f.division}
                            </span>
                          </button>
                        </li>
                      ))}
                      {countryFighters.length === 0 && (
                        <li className="py-2 text-sm text-faded">No dataset fighters from here yet.</li>
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {view === "explorer" && (
          <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
            <Explorer onSelect={setSelected} />
            <div>
              {selected && (
                <div className="xl:sticky xl:top-20">
                  <FighterCard fighter={selected} onClose={() => setSelected(null)} onSimulate={goSimulate} onOpenProfile={openProfile} />
                </div>
              )}
            </div>
          </div>
        )}

        {view === "profile" && profileFighter && (
          <FighterProfile
            fighter={profileFighter}
            onSelect={openProfile}
            onOpenVenue={openVenue}
            onSimulate={goSimulate}
          />
        )}

        {view === "search" && (
          <Search
            query={searchQuery}
            setQuery={setSearchQuery}
            onSelect={openProfile}
            onOpenVenue={openVenue}
          />
        )}

        {view === "venues" && (
          <Venues
            focus={venueFocus}
            onConsumeFocus={() => setVenueFocus(null)}
            onSelect={openProfile}
          />
        )}

        {view === "funfacts" && <FunFacts onSelect={openProfile} />}

        {view === "gallery" && <Gallery onSelect={openProfile} />}

        {view === "simulator" && <Simulator preset={simPreset} />}

        {view === "tournament" && <Tournament />}

        {view === "dreamcard" && <DreamCard />}

        {view === "compare" && <Compare onSimulatePair={goSimulatePair} />}

        {view === "goat" && <GoatIndex onSelect={openProfile} />}

        {view === "advisors" && (
          <Advisors lens={lens} rankings={rankings} year={year} selected={selected} />
        )}

        {view === "timeline" && (
          <Timeline year={year} setYear={setYear} lens={lens} onSelect={openProfile} />
        )}

        {view === "lineage" && <Lineage onSelect={openProfile} />}

        {view === "rivalries" && <Rivalries onSelect={openProfile} />}

        {view === "wonders" && <Wonders onSelect={openProfile} />}

        {view === "fights" && (
          <div>
            <div className="relative overflow-hidden border border-line bg-card">
              {imageById("soldier-field-1927") && (
                <SectionBackdrop image={imageById("soldier-field-1927")!} />
              )}
              <div className="relative max-w-3xl p-6">
                <h2 className="poster-title text-4xl text-bone md:text-5xl">
                  Legendary <span className="text-crimson">Fights</span>
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-bone/90">
                  The nights the sport still talks about. Significance is an editorial score from 1 to 100:
                  cultural weight, what was at stake, and how long the argument has lasted. Where Wikimedia
                  Commons holds a free photograph of the fight, or of its men in that era, the card carries
                  it; the rest wear the poster treatment rather than a borrowed image.
                </p>
              </div>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {[...FIGHTS]
                .sort((a, b) => b.year - a.year)
                .map((f) => {
                  const photo = fightPhotoFor(f.name);
                  return (
                    <article
                      key={f.name}
                      className="overflow-hidden border border-line bg-card transition duration-200 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_12px_28px_rgba(0,0,0,0.4)]"
                    >
                      {photo ? (
                        <figure className="border-b border-line">
                          <img
                            src={photo.image}
                            alt={`${photo.title}. ${photo.caption}`}
                            loading="lazy"
                            width={photo.width}
                            height={photo.height}
                            className="photo-duotone h-44 w-full object-cover"
                          />
                          <PhotoCredit image={photo} />
                        </figure>
                      ) : (
                        <div
                          className="flex h-24 items-center justify-center border-b border-line bg-coal px-4 text-center"
                          aria-label={`No photograph available for ${f.name}`}
                        >
                          <div>
                            <div className="poster-title text-xl text-gold/60">{f.name}</div>
                            <div className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.25em] text-faded">
                              No Commons photograph yet
                            </div>
                          </div>
                        </div>
                      )}
                      <div className="p-4">
                        <div className="flex items-baseline justify-between">
                          <span className="poster-title text-2xl text-gold">{f.year}</span>
                          <span className="font-mono text-[11px] uppercase tracking-widest text-crimson">
                            Significance {f.significance}
                          </span>
                        </div>
                        <h4 className="mt-1 text-lg font-bold">{f.name}</h4>
                        <div className="font-mono text-xs text-faded">
                          {f.fighterA} vs {f.fighterB} · {f.venue}, {f.city}, {f.country}
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-bone/85">{f.result}</p>
                      </div>
                    </article>
                  );
                })}
            </div>
          </div>
        )}

        {view === "upcoming" && <Upcoming />}

        {view === "results" && <Results />}

        {view === "methodology" && <Methodology />}
        {view === "sources" && <Sources />}

        {view === "advisors" && selected && (
          <div className="fixed bottom-4 right-4 z-50 w-[min(92vw,380px)]">
            <FighterCard fighter={selected} onClose={() => setSelected(null)} onSimulate={goSimulate} onOpenProfile={openProfile} />
          </div>
        )}
      </main>

      <footer className="border-t border-line px-4 py-5 text-center font-mono text-[11px] text-faded">
        Sweet Science Empire · records from open sources · derived ratings are estimates, formulas on the
        Methodology page · the tournament and the dream card are simulations · career timelines are key bouts only · BoxRec
        is not scraped, its terms forbid it
      </footer>
    </div>
  );
}
