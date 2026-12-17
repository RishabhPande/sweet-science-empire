import { FormEvent } from "react";

/* The site header (Phase 2). The views are grouped into five
   families; the labels themselves are unchanged. Every target is
   at least 44px tall. On phones the nav is one scroll strip with a
   fading right edge to hint that more sits off screen. The search
   box no longer hijacks the reader: typing only fills the box, and
   the search view opens on Enter, so a tap mid-article costs
   nothing. Escape clears the box. */
export type NavKey =
  | "map"
  | "explorer"
  | "search"
  | "venues"
  | "funfacts"
  | "gallery"
  | "simulator"
  | "tournament"
  | "dreamcard"
  | "compare"
  | "goat"
  | "divisions"
  | "p4p"
  | "draw"
  | "advisors"
  | "timeline"
  | "lineage"
  | "rivalries"
  | "wonders"
  | "fights"
  | "upcoming"
  | "results"
  | "methodology"
  | "sources"
  | "gauntlet"
  | "records"
  | "onthisday";

export const NAV_GROUPS: { label: string; items: { key: NavKey; label: string }[] }[] = [
  {
    label: "Explore",
    items: [
      { key: "map", label: "Map" },
      { key: "explorer", label: "Explorer" },
      { key: "search", label: "Search" },
      { key: "timeline", label: "Timeline" },
    ],
  },
  {
    label: "Fighters",
    items: [
      { key: "goat", label: "GOAT Index" },
      { key: "divisions", label: "Divisions" },
      { key: "p4p", label: "Pound for Pound" },
      { key: "compare", label: "Compare" },
      { key: "lineage", label: "Lineage" },
      { key: "rivalries", label: "Rivalries" },
    ],
  },
  {
    label: "Play",
    items: [
      { key: "simulator", label: "Simulator" },
      { key: "tournament", label: "Tournament" },
      { key: "dreamcard", label: "Dream Card" },
      { key: "draw", label: "The Draw" },
      { key: "gauntlet", label: "The Gauntlet" },
      { key: "advisors", label: "Advisors" },
    ],
  },
  {
    label: "Rooms and nights",
    items: [
      { key: "venues", label: "Venues" },
      { key: "fights", label: "Legendary Fights" },
      { key: "wonders", label: "Wonders" },
      { key: "gallery", label: "Iconic Images" },
      { key: "funfacts", label: "Fun Facts" },
    ],
  },
  {
    label: "The record",
    items: [
      { key: "records", label: "Record Book" },
      { key: "onthisday", label: "On This Day" },
      { key: "upcoming", label: "Upcoming" },
      { key: "results", label: "Results" },
      { key: "methodology", label: "Methodology" },
      { key: "sources", label: "Sources" },
    ],
  },
];

/* Every navigable view key, for the hash router and the command
   palette (Phase 3). Derived from the groups so the three never
   drift apart. */
export const NAV_KEYS: NavKey[] = NAV_GROUPS.flatMap((g) => g.items.map((i) => i.key));
export const NAV_LABELS: Record<string, string> = Object.fromEntries(
  NAV_GROUPS.flatMap((g) => g.items.map((i) => [i.key, i.label] as [string, string]))
);

export default function Header({
  view,
  onNavigate,
  query,
  onQueryChange,
  onSearchSubmit,
  onOpenPalette,
}: {
  /* The current view. A view with no nav item of its own (the
     fighter profile) passes its own key and nothing highlights. */
  view: string;
  onNavigate: (v: NavKey) => void;
  query: string;
  onQueryChange: (q: string) => void;
  onSearchSubmit: () => void;
  /* Opens the Ctrl K command palette (Phase 3). */
  onOpenPalette?: () => void;
}) {
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };
  return (
    <header className="sticky top-0 z-40 border-b border-gold/25 bg-night/95 shadow-header backdrop-blur">
      <div className="mx-auto max-w-7xl px-4 py-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <button
            onClick={() => onNavigate("map")}
            className="poster-title flex min-h-11 items-center text-lg text-bone transition-colors hover:text-goldbright sm:text-xl"
          >
            Sweet Science&nbsp;<span className="text-crimson">Empire</span>
          </button>
          <form onSubmit={submit} className="min-w-[150px] flex-1 sm:flex-none">
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") onQueryChange("");
              }}
              placeholder="Search fighters, facts, venues"
              aria-label="Search fighters, facts and venues. Press Enter to search."
              autoComplete="off"
              className="h-11 w-full border border-line bg-coal px-3 font-mono text-[11px] text-bone placeholder:text-faded focus:border-gold sm:w-60"
            />
          </form>
          {onOpenPalette && (
            <button
              onClick={onOpenPalette}
              className="hidden min-h-11 items-center gap-2 border border-line px-3 font-mono text-[11px] uppercase tracking-widest text-faded transition-colors duration-fast hover:border-gold hover:text-gold sm:inline-flex"
              aria-label="Open the jump-to palette, Control K"
            >
              Jump to
              <kbd className="border border-line px-1 py-0.5 text-[10px]">Ctrl K</kbd>
            </button>
          )}
        </div>
        <nav
          aria-label="Atlas sections"
          className="scroll-thin mt-1 flex max-w-full flex-nowrap gap-x-4 overflow-x-auto pb-1 max-md:[mask-image:linear-gradient(to_right,black_92%,transparent_100%)] md:flex-wrap md:overflow-visible"
        >
          {NAV_GROUPS.map((g) => (
            <div key={g.label} className="flex items-center gap-1">
              <button
                onClick={() => onNavigate(g.items[0].key)}
                aria-label={`${g.label} section, open ${g.items[0].label}`}
                title={`Open ${g.items[0].label}`}
                className="inline-flex min-h-11 items-center whitespace-nowrap pr-1 font-mono text-[10px] uppercase tracking-[0.25em] text-faded transition-colors duration-fast hover:text-gold"
              >
                {g.label}
              </button>
              {g.items.map((n) => (
                <button
                  key={n.key}
                  onClick={() => onNavigate(n.key)}
                  aria-current={view === n.key ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center whitespace-nowrap px-2.5 font-mono text-[11px] uppercase tracking-widest transition-colors duration-fast ${
                    view === n.key
                      ? "bg-gold font-bold text-night"
                      : "text-faded hover:bg-coal hover:text-gold"
                  }`}
                >
                  {n.label}
                </button>
              ))}
            </div>
          ))}
        </nav>
      </div>
    </header>
  );
}
