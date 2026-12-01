/* The one switcher (Phase 2): map lenses, Raw and Era-adjusted,
   era chips, every either-or in the atlas renders through this.
   A radiogroup of real buttons, each at least 44px tall, the
   active one filled with gold. Wraps when the option list is long,
   as the thirteen lenses are. */
export default function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = "md",
  wrap = false,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
  size?: "sm" | "md";
  wrap?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={`flex gap-1 ${wrap ? "flex-wrap" : ""}`}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`inline-flex items-center justify-center border font-mono uppercase transition-colors duration-fast ${
              size === "sm"
                ? "min-h-11 px-2.5 text-[11px] tracking-wider"
                : "min-h-11 px-3 text-[11px] tracking-wider"
            } ${
              active
                ? "border-gold bg-gold font-bold text-night"
                : "border-line text-faded hover:border-gold hover:text-gold"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
