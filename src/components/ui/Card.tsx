import { HTMLAttributes } from "react";

/* The house card (Phase 2): a ruled panel on the card surface.
   frame swaps the plain rule for the poster frame; interactive adds
   the lift on hover; elevation picks a step from the shadow scale. */
export default function Card({
  frame = false,
  interactive = false,
  elevation = "card",
  className = "",
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement> & {
  frame?: boolean;
  interactive?: boolean;
  elevation?: "none" | "card" | "raised" | "overlay";
}) {
  const shadow =
    elevation === "none"
      ? ""
      : elevation === "card"
        ? "shadow-card"
        : elevation === "raised"
          ? "shadow-raised"
          : "shadow-overlay";
  return (
    <div
      className={`${frame ? "poster-frame" : "border border-line"} bg-card ${shadow} ${
        interactive
          ? "transition duration-base hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-raised"
          : ""
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
