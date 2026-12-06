import { CountryAgg, Fighter, Lens } from "../lib/derived";
import { advisorLines } from "../lib/engine";

export default function Advisors({
  lens,
  rankings,
  year,
  selected,
}: {
  lens: Lens;
  rankings: CountryAgg[];
  year: number;
  selected: Fighter | null;
}) {
  const lines = advisorLines({ lens, rankings, year, selected });
  return (
    <div>
      <h1 className="sr-only">The Advisors</h1>
      <p className="mb-3 text-sm text-faded">
        Six corners of the sport, reading the same numbers you are looking at. Their lines change with the
        lens, the year, and the fighter you select.
      </p>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {lines.map((l) => (
          <figure key={l.role} className="border border-line bg-card p-4">
            <figcaption className="flex items-baseline justify-between">
              <span className="poster-title text-base text-gold">{l.name}</span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-faded">{l.role}</span>
            </figcaption>
            <blockquote className="mt-2 text-[15px] leading-relaxed text-bone/90">{l.line}</blockquote>
          </figure>
        ))}
      </div>
    </div>
  );
}
