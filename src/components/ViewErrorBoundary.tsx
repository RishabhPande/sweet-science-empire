import { Component, ErrorInfo, ReactNode } from "react";
import Card from "./ui/Card";
import Button from "./ui/Button";
import { isChunkLoadError, reloadNow, reloadOnce } from "../lib/reloadOnce";

/* The boundary every lazy view sits behind (Dec 2026 fix). The
   atlas ships as an entry bundle plus one hashed chunk per view,
   and a deploy deletes the previous build's chunks, so a reader
   holding a pre-deploy copy of the entry script gets a chunk
   load failure the first time they open a tab after a deploy.
   Until this boundary existed, that failure had nowhere to land:
   the tab sat on its loading skeleton forever, or the whole page
   emptied. Now a chunk failure reloads the page once (the fresh
   entry script names chunks that exist, and the hash restores
   the tab), and anything else, or a chunk that still will not
   load after the automatic reload, lands on a recovery card with
   a manual reload and a way back to the map. The boundary is
   keyed by view in App, so moving to another tab remounts it
   clear. A bug inside one view can no longer take the atlas
   down with it. */

interface Props {
  /* Heading for the recovery card; names what failed to load. */
  label?: string;
  /* Compact card for the side-panel slots (the fighter card). */
  compact?: boolean;
  /* Sends the reader back to the map view. */
  onHome: () => void;
  children: ReactNode;
}

interface State {
  error: Error | null;
}

export default class ViewErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    /* Keep the real exception in the console. The Dec 11, 2026
       daily band incident was undiagnosable from the card alone:
       the boundary swallowed the error and the card named no
       cause, so a chunk load failure and a render bug looked
       identical from outside. */
    console.error(
      `[atlas] ${this.props.label ?? "a view"} failed to render:`,
      error,
      info.componentStack
    );
    /* A stale chunk gets one automatic reload. If the reload was
       already spent inside the guard window, reloadOnce says no
       and the recovery card below stays on screen. */
    if (isChunkLoadError(error)) reloadOnce();
  }

  private reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    const stale = isChunkLoadError(error);
    const { label, compact, onHome } = this.props;
    return (
      <Card className={compact ? "p-4" : "p-6"}>
        <h2 className="poster-title text-lg text-gold">
          {stale ? "This page did not load" : "Something broke on this page"}
        </h2>
        <p className="mt-2 text-sm text-bone/85">
          {stale
            ? `The atlas is refreshed often, and ${label ?? "this view"} asked for a file from an older copy of the site. A reload fetches the current copy, and you will land right back here.`
            : `${label ?? "This view"} hit an error while rendering. The rest of the atlas is unaffected. A reload usually clears it.`}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="primary" size="sm" onClick={reloadNow}>
            Reload the atlas
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              this.reset();
              onHome();
            }}
          >
            Back to the map
          </Button>
        </div>
      </Card>
    );
  }
}
