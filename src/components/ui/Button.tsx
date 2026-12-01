import { ButtonHTMLAttributes } from "react";

/* The house button (Phase 2). Mono, uppercase, square corners, and
   every size is at least 44px tall so touch targets meet the
   guideline. Variants: primary (gold fill), secondary (gold rule),
   danger (crimson rule, oxblood fill on hover), ghost (quiet rule).
   Focus rings come from the global :focus-visible style. */
type Variant = "primary" | "secondary" | "danger" | "ghost";
type Size = "sm" | "md";

const VARIANTS: Record<Variant, string> = {
  primary:
    "border-gold bg-gold font-bold text-night hover:bg-goldbright hover:border-goldbright",
  secondary:
    "border-gold/60 text-gold hover:bg-gold hover:text-night",
  danger:
    "border-crimson/70 text-blood hover:bg-oxblood hover:border-oxblood hover:text-bone",
  ghost:
    "border-line text-faded hover:border-gold hover:text-gold",
};

const SIZES: Record<Size, string> = {
  sm: "min-h-11 px-3 text-[11px] tracking-[0.2em]",
  md: "min-h-11 px-5 text-xs tracking-[0.2em]",
};

export default function Button({
  variant = "secondary",
  size = "md",
  className = "",
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 border font-mono uppercase transition-colors duration-fast disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    />
  );
}
