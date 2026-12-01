import { ReactNode } from "react";

/* The responsive table (Phase 2). Wide analytical tables stop
   breaking the viewport: the table scrolls inside its own ruled
   container, the first column sticks so a row keeps its name in
   view, and numeric columns right-align with tabular numerals.
   Phase 3 adopts this in the Explorer and the GOAT Index, the two
   views the audit measured overflowing at 390px. */
export type DataColumn = {
  key: string;
  label: string;
  numeric?: boolean;
};

export default function DataTable({
  columns,
  rows,
  caption,
}: {
  columns: DataColumn[];
  rows: ReactNode[][];
  caption?: string;
}) {
  return (
    <div className="scroll-thin overflow-x-auto border border-line">
      <table className="w-full min-w-[620px] border-collapse text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="bg-coal">
            {columns.map((c, i) => (
              <th
                key={c.key}
                scope="col"
                className={`border-b border-line px-3 py-2.5 font-mono text-label font-normal uppercase tracking-wider text-faded ${
                  c.numeric ? "text-right" : "text-left"
                } ${i === 0 ? "sticky left-0 z-10 bg-coal" : ""}`}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, r) => (
            <tr key={r} className="transition-colors duration-fast hover:bg-coal/70">
              {cells.map((cell, i) => (
                <td
                  key={i}
                  className={`border-b border-line/60 px-3 py-2 ${
                    columns[i]?.numeric ? "tnum text-right font-mono" : ""
                  } ${i === 0 ? "sticky left-0 z-10 bg-card font-semibold" : ""}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
