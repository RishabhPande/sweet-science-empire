import { ReactNode } from "react";

/* The responsive table (Phase 2, extended in Phase 3). Wide
   analytical tables stop breaking the viewport: the table scrolls
   inside its own ruled container, the first column sticks so a row
   keeps its name in view, and numeric columns right-align with
   tabular numerals. Phase 3 extensions, all optional so the Phase 2
   call shape still works: header cells accept nodes (the Explorer's
   sort buttons), the header row sticks when the container scrolls
   vertically, and rows can take a click (the GOAT Index selects a
   fighter by row; the name cell still carries a real button, so
   the keyboard path never depends on the row click). */
export type DataColumn = {
  key: string;
  label: ReactNode;
  numeric?: boolean;
};

export default function DataTable({
  columns,
  rows,
  caption,
  onRowClick,
  containerClassName = "",
}: {
  columns: DataColumn[];
  rows: ReactNode[][];
  caption?: string;
  onRowClick?: (rowIndex: number) => void;
  containerClassName?: string;
}) {
  return (
    <div className={`scroll-thin overflow-auto border border-line ${containerClassName}`}>
      <table className="w-full min-w-[620px] border-collapse text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="bg-coal">
            {columns.map((c, i) => (
              <th
                key={c.key}
                scope="col"
                className={`sticky top-0 border-b border-line bg-coal px-3 py-2.5 font-mono text-label font-normal uppercase tracking-wider text-faded ${
                  c.numeric ? "text-right" : "text-left"
                } ${i === 0 ? "left-0 z-30" : "z-20"}`}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, r) => (
            <tr
              key={r}
              onClick={onRowClick ? () => onRowClick(r) : undefined}
              className={`transition-colors duration-fast hover:bg-coal/70 ${
                onRowClick ? "cursor-pointer" : ""
              }`}
            >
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
