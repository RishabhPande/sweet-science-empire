import { ReactNode } from "react";

/* The one view opening (Phase 3). The audit found every view
   opening a different way: a poster block here, a bare control row
   there, a disclaimer first somewhere else, and several views with
   no visible title at all. Every view now opens with the same
   shape: a small gold eyebrow naming the family, the title in
   Anton (an h1 since v17, so every view carries exactly one), and
   one short intro line. Views with a photographic
   poster header of their own (GOAT, Rooms) keep it; this is for
   the working views. */
export default function ViewHeader({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-5">
      <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold">{eyebrow}</div>
      <h1 className="poster-title mt-1 text-4xl text-bone md:text-5xl">{title}</h1>
      {intro && <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-bone/85">{intro}</p>}
      {children}
    </div>
  );
}
