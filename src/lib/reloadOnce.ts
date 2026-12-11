/* Stale-chunk recovery (Dec 2026 fix). Every atlas view except the
   map is a lazy chunk whose file name carries a content hash, and
   every deploy replaces the whole set: the previous build's chunks
   are deleted from the host. A reader who opened the atlas before
   a deploy (a tab left open, or a cached copy of the entry script)
   therefore holds chunk names that no longer exist, and the first
   tab they open after the deploy asks the server for a file that
   is gone. The view can never arrive. The cure is a plain reload,
   which fetches the current entry script and the current chunk
   names, and the hash in the address bar puts the reader straight
   back on the tab they asked for. reloadOnce performs that reload
   at most once per half minute, so a chunk that is missing for a
   worse reason (a genuinely broken deploy) cannot spin the page
   in a reload loop: after one automatic try, the error boundary
   shows its recovery card instead. */

const KEY = "sse-chunk-reload-at";
const WINDOW_MS = 30000;

/* True when an error smells like a failed lazy-chunk load rather
   than a bug inside a view: the fetch and module wording differs
   per browser, so match the known phrases. */
export function isChunkLoadError(err: unknown): boolean {
  const text =
    err instanceof Error ? `${err.name}: ${err.message}` : String(err ?? "");
  return (
    /ChunkLoadError/i.test(text) ||
    /dynamically imported module/i.test(text) ||
    /Importing a module script failed/i.test(text) ||
    /module script failed/i.test(text) ||
    /Failed to fetch/i.test(text) ||
    /error loading dynamically/i.test(text) ||
    /not a valid JavaScript MIME type/i.test(text)
  );
}

/* Reload the page once, guarded. Returns true when a reload was
   actually triggered, false when one already happened inside the
   guard window (or storage is unavailable and we cannot prove it
   is safe to try). */
export function reloadOnce(): boolean {
  try {
    const last = Number(window.sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last < WINDOW_MS) return false;
    window.sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    /* Storage blocked (some private modes): reload anyway, once
       per error, since the boundary only reaches here on a real
       failure and the alternative is a permanently dead tab. */
  }
  window.location.reload();
  return true;
}

/* Forget the guard, for the manual reload button on the recovery
   card: a reader who clicks it means it, loop risk and all. */
export function reloadNow(): void {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  window.location.reload();
}
