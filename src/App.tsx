import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import HomeBand, { HomePath } from "./components/HomeBand";
import WorldMap from "./components/WorldMap";
import FighterCard from "./components/FighterCard";
import FactBadge from "./components/FactBadge";
import {
  FIGHTERS,
  Fighter,
  LENSES,
  LensKey,
  VENUES,
  Venue,
  countryAggregates,
} from "./lib/derived";

/* View-level code splitting (v13): the entry bundle carries the     */
/* shell and the home (map) view only. Every other view is a lazy    */
/* chunk the browser fetches the first time the reader opens it, so  */
/* the first download stays small no matter how many views the atlas */
/* grows. A cold load on a fighter or venue deep link sets the view  */
/* state from the hash exactly as before; Suspense shows the loading */
/* note while that view's chunk arrives, then the page renders.      */
const Explorer = lazy(() => import("./components/Explorer"));
const FighterProfile = lazy(() => import("./components/FighterProfile"));
const Search = lazy(() => import("./components/Search"));
const Venues = lazy(() => import("./components/Venues"));
const FunFacts = lazy(() => import("./components/FunFacts"));
const Gallery = lazy(() => import("./components/Gallery"));
const Simulator = lazy(() => import("./components/Simulator"));
const Tournament = lazy(() => import("./components/Tournament"));
const DreamCard = lazy(() => import("./components/DreamCard"));
const Compare = lazy(() => import("./components/Compare"));
const GoatIndex = lazy(() => import("./components/GoatIndex"));
const Advisors = lazy(() => import("./components/Advisors"));
const Timeline = lazy(() => import("./components/Timeline"));
const Lineage = lazy(() => import("./components/Lineage"));
const Rivalries = lazy(() => import("./components/Rivalries"));
const Wonders = lazy(() => import("./components/Wonders"));
const LegendaryFights = lazy(() => import("./components/LegendaryFights"));
const Upcoming = lazy(() => import("./components/Upcoming"));
const Results = lazy(() => import("./components/Results"));
const Methodology = lazy(() =>
  import("./components/InfoPages").then((m) => ({ default: m.Methodology }))
);
const Sources = lazy(() =>
  import("./components/InfoPages").then((m) => ({ default: m.Sources }))
);

const ViewLoading = () => (
  <div className="py-16 text-center font-mono text-[11px] uppercase tracking-[0.25em] text-faded">
    Loading the atlas
  </div>
);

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

        <Suspense fallback={<ViewLoading />}>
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

        {view === "fights" && <LegendaryFights />}

        {view === "upcoming" && <Upcoming />}

        {view === "results" && <Results />}

        {view === "methodology" && <Methodology />}
        {view === "sources" && <Sources />}
        </Suspense>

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
