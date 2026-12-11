import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { reloadOnce } from "./lib/reloadOnce";
import "./index.css";

/* Stale-chunk recovery (Dec 2026 fix): Vite announces a failed
   lazy-chunk load with this event before React sees the rejected
   import. One guarded reload fetches the current build, whose
   chunk names exist again; the error boundary in App covers any
   failure that still gets through. */
window.addEventListener("vite:preloadError", (event) => {
  event.preventDefault();
  reloadOnce();
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
