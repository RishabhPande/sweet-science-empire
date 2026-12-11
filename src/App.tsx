import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { HomeHero, HomePath } from "./components/HomeBand";
import WorldMap from "./components/WorldMap";
import FactBadge from "./components/FactBadge";
import Header, { NAV_KEYS, NAV_LABELS, NavKey } from "./components/Header";
import CommandPalette from "./components/CommandPalette";
import ViewErrorBoundary from "./components/ViewErrorBoundary";
import Card from "./components/ui/Card";
import SegmentedControl from "./components/ui/SegmentedControl";
import Drawer from "./components/ui/Drawer";
import { SkeletonView } from "./components/ui/Skeleton";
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
const Divisions = lazy(() => import("./components/Divisions"));
const PoundForPound = lazy(() => import("./components/PoundForPound"));
const TheDraw = lazy(() => import("./components/TheDraw"));
const Advisors = lazy(() => import("./components/Advisors"));
const Timeline = lazy(() => import("./components/Timeline"));
const Lineage = lazy(() => import("./components/Lineage"));
const Rivalries = lazy(() => import("./components/Rivalries"));
const Wonders = lazy(() => import("./components/Wonders"));
const LegendaryFights = lazy(() => import("./components/LegendaryFights"));
const Upcoming = lazy(() => import("./components/Upcoming"));
const Results = lazy(() => import("./components/Results"));
const Gauntlet = lazy(() => import("./components/Gauntlet"));
const RecordBook = lazy(() => import("./components/RecordBook"));
const OnThisDay = lazy(() => import("./components/OnThisDay"));
const Methodology = lazy(() =>
  import("./components/InfoPages").then((m) => ({ default: m.Methodology }))
);
const Sources = lazy(() =>
  import("./components/InfoPages").then((m) => ({ default: m.Sources }))
);

/* The v15 dataset split: the fighter card and the home daily band
   render from the detail datasets (photographs, timelines, fun
   facts), so they load with that lazy data chunk instead of the
   entry. Both appear only after a reader acts (selecting a fighter)
   or below the map, and render exactly as before once loaded. */
const FighterCard = lazy(() => import("./components/FighterCard"));
const HomeDaily = lazy(() => import("./components/HomeDaily"));

const CardLoading = () => (
  <Card className="p-4">
    <p className="font-mono text-[11px] text-faded">Loading the fighter card...</p>
  </Card>
);

const DailyLoading = () => <div className="mt-8 min-h-[480px]" aria-hidden="true" />;

const ViewLoading = () => <SkeletonView />;

/* Deep links (v12): #/fighter/<slug> and #/venue/<slug>, where the
   slug is the name lowercased with every run of non-alphanumerics
   folded to a single hyphen. Shareable, and the back button walks
   them because each profile or venue open pushes a hash entry. */
const slugify = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

type View = NavKey | "profile";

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
  const [paletteOpen, setPaletteOpen] = useState(false);

  /* Ctrl K or Cmd K toggles the command palette from anywhere,
     including while a form field has focus. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const lens = LENSES.find((l) => l.key === lensKey)!;
  const rankings = useMemo(() => countryAggregates(lens), [lens]);
  const countryFighters = useMemo(
    () => (country ? FIGHTERS.filter((f) => f.country === country) : []),
    [country]
  );

  /* Apply a deep link hash to state. Runs on first load and on every
     hashchange, which is what makes the back button walk profiles,
     venues and views. Idempotent: applying the hash for the fighter,
     venue or view already on screen changes nothing.
     Hash forms (Phase 3 extended the v12 pair to every view):
       #/fighter/<slug>   a fighter profile
       #/venue/<slug>     a venue page
       #/view/<nav key>   any other view, so every screen in the
                          atlas can be linked, refreshed into and
                          shared, not just profiles and rooms. */
  const applyHash = useCallback(() => {
    const hash = window.location.hash;
    const vm = hash.match(/^#\/view\/(.+)$/);
    if (vm) {
      if ((NAV_KEYS as string[]).includes(vm[1])) setView(vm[1] as View);
      return;
    }
    const m = hash.match(/^#\/(fighter|venue)\/(.+)$/);
    if (m) {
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
      return;
    }
    if (!hash || hash === "#/") setView("map");
  }, []);

  useEffect(() => {
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [applyHash]);

  /* Navigating writes the view's own hash with pushState (which
     does not fire hashchange, so there is no apply loop), and the
     back button then walks views exactly as it walks profiles. */
  const goView = (v: View) => {
    setView(v);
    const h = `#/view/${v}`;
    if (window.location.hash !== h) window.history.pushState(null, "", h);
  };

  /* The tab title names the current view: a small where-am-I cue
     for readers with several atlas tabs open. */
  useEffect(() => {
    const label =
      view === "profile" && profileFighter
        ? profileFighter.name
        : (NAV_LABELS[view] ?? "Map");
    document.title = `${label} · Sweet Science Empire`;
  }, [view, profileFighter]);

  const goSimulate = (f: Fighter) => {
    setSimPreset({ a: f, b: null });
    goView("simulator");
  };

  const goSimulatePair = (a: Fighter, b: Fighter) => {
    setSimPreset({ a, b });
    goView("simulator");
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
      {/* Skip link (Phase 4): the first tab stop on every view.
          Visually hidden until focused, then a gold block at the
          top left. It lands on main, which is focusable for this
          purpose only. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[80] focus:bg-gold focus:px-4 focus:py-3 focus:font-mono focus:text-xs focus:font-bold focus:uppercase focus:tracking-widest focus:text-night"
      >
        Skip to the atlas
      </a>
      <Header
        view={view}
        onNavigate={goView}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        onSearchSubmit={() => goView("search")}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={goView}
        onOpenFighter={openProfile}
        onOpenVenue={openVenue}
      />

      <main key={view} id="main-content" tabIndex={-1} className="view-enter mx-auto max-w-7xl px-4 py-6">
        {view === "map" && (
          <div>
            <HomeHero
              onExploreMap={() =>
                document
                  .getElementById("atlas-map")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
            />
            <div id="atlas-map" className="mt-6 scroll-mt-40">
            <div className="flex flex-wrap items-center gap-2">
              <SegmentedControl
                wrap
                size="sm"
                ariaLabel="Map lens"
                options={LENSES.map((l) => ({ value: l.key, label: l.label }))}
                value={lensKey}
                onChange={setLensKey}
              />
              <label className="ml-2 flex min-h-11 cursor-pointer items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-faded">
                <input
                  type="checkbox"
                  checked={showHubs}
                  onChange={(e) => setShowHubs(e.target.checked)}
                />
                Gyms and arenas
              </label>
            </div>
            <p className="mt-3 max-w-3xl text-[15px] text-bone/85">{lens.blurb}</p>

            <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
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
                  <ViewErrorBoundary compact label="the fighter card" onHome={() => goView("map")}><Suspense fallback={<CardLoading />}><FighterCard fighter={selected} onClose={() => setSelected(null)} onSimulate={goSimulate} onOpenProfile={openProfile} /></Suspense></ViewErrorBoundary>
                ) : (
                  <Card className="p-4">
                    <h2 className="poster-title text-lg text-gold">Country rankings</h2>
                    <p className="mb-2 font-mono text-[11px] text-faded">Under the {lens.label} lens. Click a row or a country.</p>
                    <ol className="divide-y divide-line">
                      {rankings.slice(0, 12).map((r, i) => (
                        <li key={r.country}>
                          <button
                            onClick={() => setCountry(r.country)}
                            className="flex min-h-11 w-full items-center justify-between text-left transition-colors hover:text-gold"
                          >
                            <span>
                              <span className="tnum mr-2 font-mono text-xs text-crimson">{i + 1}</span>
                              <span className="font-semibold">{r.country}</span>
                            </span>
                            <span className="tnum font-mono text-xs text-faded">{lens.format(r.value)}</span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  </Card>
                )}

                {country && (
                  <Card className="p-4">
                    <div className="flex items-baseline justify-between">
                      <h2 className="poster-title text-lg text-gold">{country}</h2>
                      <button
                        onClick={() => setCountry(null)}
                        className="inline-flex min-h-11 items-center font-mono text-[11px] text-faded transition-colors duration-fast hover:text-gold"
                      >
                        clear
                      </button>
                    </div>
                    <ul className="mt-2 divide-y divide-line">
                      {countryFighters.map((f) => (
                        <li key={f.name}>
                          <button
                            onClick={() => setSelected(f)}
                            className="flex min-h-11 w-full items-center justify-between text-left transition-colors hover:text-gold"
                          >
                            <span className="font-semibold">
                              {f.name}
                              <FactBadge name={f.name} />
                            </span>
                            <span className="tnum font-mono text-xs text-faded">
                              {f.wins}-{f.losses}-{f.draws} · {f.division}
                            </span>
                          </button>
                        </li>
                      ))}
                      {countryFighters.length === 0 && (
                        <li className="py-2 text-sm text-faded">No dataset fighters from here yet.</li>
                      )}
                    </ul>
                  </Card>
                )}
              </div>
            </div>
            </div>
            <ViewErrorBoundary label="the daily band" onHome={() => goView("map")}>
            <Suspense fallback={<DailyLoading />}>
            <HomeDaily
              onOpenFighter={openProfile}
              onOpenVenue={openVenue}
              onNavigate={(p: HomePath) => goView(p)}
            />
            </Suspense>
            </ViewErrorBoundary>
          </div>
        )}

        <ViewErrorBoundary
          key={view}
          label={view === "profile" ? "this profile" : `the ${NAV_LABELS[view] ?? view} view`}
          onHome={() => goView("map")}
        >
        <Suspense fallback={<ViewLoading />}>
        {view === "explorer" && (
          <div
            className={
              selected ? "grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]" : "min-w-0"
            }
          >
            <Explorer onSelect={setSelected} />
            {selected && (
              <div className="min-w-0">
                <div className="xl:sticky xl:top-32">
                  <ViewErrorBoundary compact label="the fighter card" onHome={() => goView("map")}><Suspense fallback={<CardLoading />}><FighterCard fighter={selected} onClose={() => setSelected(null)} onSimulate={goSimulate} onOpenProfile={openProfile} /></Suspense></ViewErrorBoundary>
                </div>
              </div>
            )}
          </div>
        )}

        {view === "profile" && profileFighter && (
          <FighterProfile
            fighter={profileFighter}
            onSelect={openProfile}
            onOpenVenue={openVenue}
            onSimulate={goSimulate}
            onBack={() => goView("goat")}
            onHome={() => goView("map")}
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

        {view === "divisions" && <Divisions onSelect={openProfile} />}

        {view === "p4p" && <PoundForPound onSelect={openProfile} />}

        {view === "draw" && <TheDraw onSelect={openProfile} onSimulatePair={goSimulatePair} />}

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

        {view === "gauntlet" && <Gauntlet onSelect={openProfile} />}

        {view === "records" && <RecordBook onSelect={openProfile} />}

        {view === "onthisday" && <OnThisDay onSelect={openProfile} />}

        {view === "methodology" && <Methodology />}
        {view === "sources" && <Sources />}
        </Suspense>
        </ViewErrorBoundary>

        {view === "advisors" && (
          <Drawer open={!!selected} onClose={() => setSelected(null)} label="Fighter card">
            {selected && (
              <ViewErrorBoundary compact label="the fighter card" onHome={() => goView("map")}><Suspense fallback={<CardLoading />}><FighterCard fighter={selected} onClose={() => setSelected(null)} onSimulate={goSimulate} onOpenProfile={openProfile} /></Suspense></ViewErrorBoundary>
            )}
          </Drawer>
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
