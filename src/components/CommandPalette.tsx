import { useEffect, useMemo, useRef, useState } from "react";
import { FIGHTERS, Fighter, VENUES, Venue } from "../lib/derived";
import { NAV_GROUPS, NavKey } from "./Header";

/* The command palette (Phase 3). Ctrl K or Cmd K from anywhere
   opens one box that jumps to a fighter, a room, or a view: the
   atlas has 1,075 fighters and 26 views, and the grouped nav alone
   cannot get a reader to a name. Built on the Phase 2 primitives
   and the existing data only, no new dependency. Matching folds
   accents and is token based, the same rules as the Search view.
   Arrows move, Enter opens, Escape closes. */

const fold = (s: string): string =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

type Item =
  | { kind: "view"; key: NavKey; label: string; sub: string }
  | { kind: "fighter"; fighter: Fighter; label: string; sub: string }
  | { kind: "venue"; venue: Venue; label: string; sub: string };

export default function CommandPalette({
  open,
  onClose,
  onNavigate,
  onOpenFighter,
  onOpenVenue,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (v: NavKey) => void;
  onOpenFighter: (f: Fighter) => void;
  onOpenVenue: (v: Venue) => void;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (open) {
      // Remember what had focus so closing hands it back (Phase 4):
      // a modal that drops focus on the body strands keyboard
      // readers at the top of the page.
      restoreRef.current = document.activeElement as HTMLElement | null;
      setQuery("");
      setActive(0);
      // Focus after the panel paints, so the keystroke that opened
      // it is not swallowed by the input.
      const t = window.setTimeout(() => inputRef.current?.focus(), 30);
      return () => window.clearTimeout(t);
    }
    if (restoreRef.current) {
      restoreRef.current.focus?.();
      restoreRef.current = null;
    }
  }, [open ]);

  /* Tab stays inside the panel while it is open (Phase 4): the
     backdrop covers the page, so tabbing into it would put focus
     on controls the reader cannot see. */
  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab" || !panelRef.current) return;
    const els = panelRef.current.querySelectorAll<HTMLElement>("input, button");
    if (els.length === 0) return;
    const first = els[0];
    const last = els[els.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const items = useMemo<Item[]>(() => {
    const q = fold(query.trim());
    const views: Item[] = NAV_GROUPS.flatMap((g) =>
      g.items
        .filter((i) => !q || fold(i.label).includes(q) || fold(g.label).includes(q))
        .map((i) => ({ kind: "view" as const, key: i.key, label: i.label, sub: g.label }))
    );
    if (!q) return views;
    const fighters: Item[] = FIGHTERS.filter((f) =>
      fold(`${f.name} ${f.nickname} ${f.country} ${f.division} ${f.birthCity}`).includes(q)
    )
      .slice(0, 8)
      .map((f) => ({
        kind: "fighter" as const,
        fighter: f,
        label: f.name,
        sub: `${f.division} · ${f.country} · ${f.wins}-${f.losses}-${f.draws}`,
      }));
    const venues: Item[] = VENUES.filter((v) =>
      fold(`${v.name} ${v.city} ${v.country}`).includes(q)
    )
      .slice(0, 5)
      .map((v) => ({
        kind: "venue" as const,
        venue: v,
        label: v.name,
        sub: `${v.city}, ${v.country}`,
      }));
    return [...fighters, ...venues, ...views];
  }, [query]);

  useEffect(() => {
    setActive((a) => Math.min(a, Math.max(0, items.length - 1)));
  }, [items]);

  if (!open) return null;

  const run = (item: Item | undefined) => {
    if (!item) return;
    if (item.kind === "view") onNavigate(item.key);
    else if (item.kind === "fighter") onOpenFighter(item.fighter);
    else onOpenVenue(item.venue);
    onClose();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (items.length ? (a + 1) % items.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (items.length ? (a - 1 + items.length) % items.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(items[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[70] bg-night/85 px-3"
      role="dialog"
      aria-modal="true"
      aria-label="Jump to a fighter, a room, or a view"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className="mx-auto mt-[9vh] max-w-xl border border-gold/40 bg-card shadow-overlay"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={trapTab}
      >
        <div className="flex items-center gap-3 border-b border-line px-4">
          <span aria-hidden className="poster-title text-lg text-gold">
            Go
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="A fighter, a room, a view: try Ali, the Garden, GOAT"
            aria-label="Jump to a fighter, a room, or a view"
            autoComplete="off"
            className="h-12 min-w-0 flex-1 bg-transparent font-mono text-sm text-bone placeholder:text-faded"
          />
          <kbd className="shrink-0 border border-line px-1.5 py-0.5 font-mono text-[10px] text-faded">
            ESC
          </kbd>
        </div>
        <div ref={listRef} role="listbox" aria-label="Results" className="scroll-thin max-h-[52vh] overflow-y-auto py-1">
          {items.map((item, i) => (
            <button
              key={`${item.kind}-${item.label}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => run(item)}
              className={`flex min-h-11 w-full items-baseline gap-3 px-4 py-2 text-left transition-colors duration-fast ${
                i === active ? "bg-coal" : ""
              }`}
            >
              <span
                aria-hidden
                className={`w-14 shrink-0 font-mono text-[10px] uppercase tracking-widest ${
                  item.kind === "view" ? "text-faded" : item.kind === "fighter" ? "text-gold" : "text-crimson"
                }`}
              >
                {item.kind === "view" ? "View" : item.kind === "fighter" ? "Fighter" : "Room"}
              </span>
              <span className="min-w-0">
                <span className={`block truncate font-semibold ${i === active ? "text-goldbright" : "text-bone"}`}>
                  {item.label}
                </span>
                <span className="block truncate font-mono text-[11px] text-faded">{item.sub}</span>
              </span>
            </button>
          ))}
          {items.length === 0 && (
            <p className="px-4 py-3 text-sm text-faded">
              Nothing in the atlas matches that. Try a surname, a city, or a view name.
            </p>
          )}
        </div>
        <div className="border-t border-line px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-faded">
          Arrow keys move · Enter opens · Escape closes
        </div>
      </div>
    </div>
  );
}
