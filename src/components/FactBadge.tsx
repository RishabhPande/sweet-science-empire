import { funFactCountFor } from "../lib/derived";

// Small gold marker shown next to a fighter's name wherever fighters are
// listed, so readers can spot the fighters who carry a fun facts entry.
// The badge needs only the count, so it reads the fact index in
// derived.ts (locked to funfacts.json by the validator) and the full
// facts stay in the lazy detail datasets.
export default function FactBadge({ name }: { name: string }) {
  const count = funFactCountFor(name);
  if (!count) return null;
  return (
    <span
      title={`${count} fun facts on this fighter's card`}
      className="ml-2 inline-block translate-y-[-1px] border border-gold/70 bg-gold/15 px-1.5 py-px align-middle font-mono text-[9px] font-bold uppercase tracking-widest text-goldbright"
    >
      Facts {count}
    </span>
  );
}
