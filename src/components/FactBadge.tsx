import { funFactsFor } from "../lib/derived";

// Small gold marker shown next to a fighter's name wherever fighters are
// listed, so readers can spot the fighters who carry a fun facts entry.
export default function FactBadge({ name }: { name: string }) {
  const facts = funFactsFor(name);
  if (!facts) return null;
  return (
    <span
      title={`${facts.length} fun facts on this fighter's card`}
      className="ml-2 inline-block translate-y-[-1px] border border-gold/70 bg-gold/15 px-1.5 py-px align-middle font-mono text-[9px] font-bold uppercase tracking-widest text-goldbright"
    >
      Facts {facts.length}
    </span>
  );
}
