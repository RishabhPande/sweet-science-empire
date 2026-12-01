/* One statistic (Phase 2): a tabular value over a small label.
   boxed wraps it in the ruled tile used on fighter cards; the hero
   band uses the bare form at display size. Values always render
   with tabular numerals so columns of stats line up. */
export default function Stat({
  value,
  label,
  size = "md",
  boxed = false,
  align = "center",
}: {
  value: string;
  label: string;
  size?: "sm" | "md" | "lg";
  boxed?: boolean;
  align?: "center" | "left";
}) {
  const valueSize =
    size === "lg"
      ? "poster-title text-2xl text-goldbright"
      : size === "md"
        ? "font-mono text-lg font-bold text-bone"
        : "font-mono text-base font-bold text-bone";
  return (
    <div
      className={`${boxed ? "border border-line bg-coal px-1 py-2" : ""} ${
        align === "center" ? "text-center" : "text-left"
      }`}
    >
      <div className={`tnum ${valueSize}`}>{value}</div>
      <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-faded">
        {label}
      </div>
    </div>
  );
}
