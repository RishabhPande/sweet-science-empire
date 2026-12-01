import { ReactNode } from "react";

/* A small hover and focus tooltip (Phase 2), CSS only, no library.
   Wrap any focusable or hoverable element; the note appears above
   it for mouse and keyboard alike. Keep the text short: a tooltip
   explains a label, it does not carry content a reader needs. */
export default function Tooltip({
  text,
  children,
}: {
  text: string;
  children: ReactNode;
}) {
  return (
    <span className="group relative inline-flex">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 hidden w-max max-w-[240px] -translate-x-1/2 border border-line bg-coal px-2.5 py-1.5 text-left font-body text-xs normal-case leading-snug tracking-normal text-bone shadow-overlay group-hover:block group-focus-within:block"
      >
        {text}
      </span>
    </span>
  );
}
