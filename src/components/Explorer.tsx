import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { DERIVED, FIGHTERS, Fighter, RatingMode, ratingsFor } from "../lib/derived";
import FactBadge from "./FactBadge";

const statsFor = (mode: RatingMode): { key: string; label: string; get: (f: Fighter) => number }[] => [
  { key: "wins", label: "Wins", get: (f) => f.wins },
  { key: "kos", label: "Knockouts", get: (f) => f.kos },
  { key: "koRate", label: "KO rate %", get: (f) => Math.round(DERIVED.get(f.name)!.koRate * 100) },
  { key: "defenses", label: "Title defenses", get: (f) => f.titleDefenses },
  { key: "bouts", label: "Total bouts", get: (f) => DERIVED.get(f.name)!.bouts },
  { key: "winRate", label: "Win rate %", get: (f) => Math.round(DERIVED.get(f.name)!.winRate * 100) },
  { key: "longevity", label: "Career years", get: (f) => DERIVED.get(f.name)!.longevity },
  { key: "power", label: mode === "era" ? "Power (era-adjusted)" : "Power (derived)", get: (f) => ratingsFor(f.name, mode).power },
  { key: "chin", label: mode === "era" ? "Chin (era-adjusted)" : "Chin (derived)", get: (f) => ratingsFor(f.name, mode).chin },
  { key: "ringIQ", label: mode === "era" ? "Ring IQ (era-adjusted)" : "Ring IQ (derived)", get: (f) => ratingsFor(f.name, mode).ringIQ },
  { key: "heart", label: mode === "era" ? "Heart (era-adjusted)" : "Heart (derived)", get: (f) => ratingsFor(f.name, mode).heart },
  { key: "prestige", label: mode === "era" ? "Prestige (era-adjusted)" : "Prestige (derived)", get: (f) => ratingsFor(f.name, mode).prestige },
  { key: "born", label: "Born (year)", get: (f) => f.born },
];

const DIVISIONS = ["All divisions", ...Array.from(new Set(FIGHTERS.map((f) => f.division))).sort()];

export default function Explorer({ onSelect }: { onSelect: (f: Fighter) => void }) {
  const [xKey, setXKey] = useState("kos");
  const [yKey, setYKey] = useState("defenses");
  const [division, setDivision] = useState("All divisions");
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState("prestige");
  const [sortDir, setSortDir] = useState(-1);
  const [mode, setMode] = useState<RatingMode>("raw");
  const svgRef = useRef<SVGSVGElement>(null);

  const STATS = useMemo(() => statsFor(mode), [mode]);

  const xStat = STATS.find((s) => s.key === xKey)!;
  const yStat = STATS.find((s) => s.key === yKey)!;
  const sortStat = STATS.find((s) => s.key === sortKey) ?? STATS[11];

  const rows = useMemo(() => {
    let list = FIGHTERS.filter(
      (f) =>
        (division === "All divisions" || f.division === division) &&
        f.name.toLowerCase().includes(query.toLowerCase())
    );
    list = [...list].sort((a, b) => sortDir * (sortStat.get(a) - sortStat.get(b)));
    return list;
  }, [division, query, sortStat, sortDir]);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    const W = 720;
    const H = 420;
    const M = { t: 16, r: 16, b: 42, l: 48 };
    const data = FIGHTERS.filter((f) => division === "All divisions" || f.division === division);
    const x = d3
      .scaleLinear()
      .domain(d3.extent(data, (f) => xStat.get(f)) as [number, number])
      .nice()
      .range([M.l, W - M.r]);
    const y = d3
      .scaleLinear()
      .domain(d3.extent(data, (f) => yStat.get(f)) as [number, number])
      .nice()
      .range([H - M.b, M.t]);

    svg
      .append("g")
      .attr("transform", `translate(0,${H - M.b})`)
      .call(d3.axisBottom(x).ticks(7))
      .selectAll("text")
      .attr("fill", "#a79c8a");
    svg
      .append("g")
      .attr("transform", `translate(${M.l},0)`)
      .call(d3.axisLeft(y).ticks(7))
      .selectAll("text")
      .attr("fill", "#a79c8a");
    svg.selectAll(".domain, .tick line").attr("stroke", "#2c2620");
    svg
      .append("text")
      .attr("x", W / 2)
      .attr("y", H - 6)
      .attr("text-anchor", "middle")
      .attr("fill", "#c9a227")
      .attr("font-size", 12)
      .text(xStat.label);
    svg
      .append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -H / 2)
      .attr("y", 14)
      .attr("text-anchor", "middle")
      .attr("fill", "#c9a227")
      .attr("font-size", 12)
      .text(yStat.label);

    svg
      .selectAll("circle")
      .data(data)
      .join("circle")
      .attr("cx", (f) => x(xStat.get(f)))
      .attr("cy", (f) => y(yStat.get(f)))
      .attr("r", 4.5)
      .attr("fill", (f) => (f.stance === "southpaw" ? "#7fb2d9" : "#e02644"))
      .attr("fill-opacity", 0.8)
      .attr("stroke", "#0a0908")
      .style("cursor", "pointer")
      .on("click", (_e, f) => onSelect(f))
      .append("title")
      .text((f) => `${f.name}: ${xStat.label} ${xStat.get(f)}, ${yStat.label} ${yStat.get(f)}`);
  }, [xStat, yStat, division, onSelect]);

  const selectCls =
    "border border-line bg-coal px-2 py-1.5 font-mono text-xs text-bone focus:border-gold";

  return (
    <div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="block">
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-faded">X axis</span>
          <select className={selectCls} value={xKey} onChange={(e) => setXKey(e.target.value)}>
            {STATS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-faded">Y axis</span>
          <select className={selectCls} value={yKey} onChange={(e) => setYKey(e.target.value)}>
            {STATS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-faded">Division</span>
          <select className={selectCls} value={division} onChange={(e) => setDivision(e.target.value)}>
            {DIVISIONS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-faded">Search table</span>
          <input
            type="text"
            className={selectCls}
            placeholder="Fighter name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-faded">Ratings</span>
          <span className="flex gap-1">
            {(
              [
                ["raw", "Raw"],
                ["era", "Era-adjusted"],
              ] as [RatingMode, string][]
            ).map(([m, label]) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`border px-2 py-1.5 font-mono text-xs ${
                  mode === m
                    ? "border-gold bg-gold font-bold text-night"
                    : "border-line bg-coal text-faded hover:border-gold hover:text-gold"
                }`}
              >
                {label}
              </button>
            ))}
          </span>
        </label>
        <span className="pb-2 font-mono text-[11px] text-faded">
          <span className="text-blood">●</span> orthodox · <span className="text-[#7fb2d9]">●</span> southpaw · click a dot or a row
          {mode === "era" && " · derived stats are era-adjusted: 50 is the fighter's era average"}
        </span>
      </div>

      <div className="mt-4 border border-line bg-coal">
        <svg ref={svgRef} viewBox="0 0 720 420" className="block h-auto w-full" role="img" aria-label="Stat scatter plot" />
      </div>

      <div className="scroll-thin mt-4 max-h-96 overflow-auto border border-line">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-card">
            <tr>
              {[
                { k: "name", label: "Fighter", stat: null },
                { k: "record", label: "W-L-D", stat: null },
                ...STATS.filter((s) => ["kos", "koRate", "defenses", "power", "chin", "ringIQ", "prestige"].includes(s.key)).map(
                  (s) => ({ k: s.key, label: s.label.replace(" (derived)", ""), stat: s })
                ),
              ].map((col) => (
                <th key={col.k} className="px-3 py-2 font-mono text-[11px] uppercase tracking-wider text-faded">
                  {col.stat ? (
                    <button
                      className="hover:text-gold"
                      onClick={() => {
                        if (sortKey === col.k) setSortDir(-sortDir);
                        else {
                          setSortKey(col.k);
                          setSortDir(-1);
                        }
                      }}
                    >
                      {col.label} {sortKey === col.k ? (sortDir === -1 ? "↓" : "↑") : ""}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((f) => {
              const d = DERIVED.get(f.name)!;
              const r = ratingsFor(f.name, mode);
              return (
                <tr
                  key={f.name}
                  onClick={() => onSelect(f)}
                  className="cursor-pointer border-t border-line transition-colors hover:bg-card"
                >
                  <td className="px-3 py-2 font-semibold text-bone">
                    {f.name}
                    <FactBadge name={f.name} />
                    <span className="ml-2 font-mono text-[10px] uppercase text-faded">{f.division}</span>
                  </td>
                  <td className="px-3 py-2 font-mono text-faded">
                    {f.wins}-{f.losses}-{f.draws}
                  </td>
                  <td className="px-3 py-2 font-mono">{f.kos}</td>
                  <td className="px-3 py-2 font-mono">{Math.round(d.koRate * 100)}%</td>
                  <td className="px-3 py-2 font-mono">{f.titleDefenses}</td>
                  <td className="px-3 py-2 font-mono">{r.power}</td>
                  <td className="px-3 py-2 font-mono">{r.chin}</td>
                  <td className="px-3 py-2 font-mono">{r.ringIQ}</td>
                  <td className="px-3 py-2 font-mono text-gold">{r.prestige}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
