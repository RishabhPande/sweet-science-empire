import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { DERIVED, ERAS, FIGHTERS, Fighter, RatingMode, cohortOf, ratingsFor } from "../lib/derived";
import FactBadge from "./FactBadge";
import DataTable, { DataColumn } from "./ui/DataTable";
import SegmentedControl from "./ui/SegmentedControl";
import ViewHeader from "./ui/ViewHeader";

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
const COUNTRIES = ["All countries", ...Array.from(new Set(FIGHTERS.map((f) => f.country))).sort()];

/* Stance colors, the Phase 2 data tokens: blood for orthodox,
   steel for southpaw. The pair stays distinguishable under the
   common color-vision deficiencies, and the table below the chart
   carries the same numbers for anyone the chart cannot reach. */
const ORTHODOX = "#f2495f";
const SOUTHPAW = "#7fb2d9";

export default function Explorer({ onSelect }: { onSelect: (f: Fighter) => void }) {
  const [xKey, setXKey] = useState("kos");
  const [yKey, setYKey] = useState("defenses");
  const [division, setDivision] = useState("All divisions");
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState("prestige");
  const [sortDir, setSortDir] = useState(-1);
  const [mode, setMode] = useState<RatingMode>("raw");
  /* The advanced filters (v18): stance, status, era cohort, country,
     and the two record shapes fans actually ask for, unbeaten men and
     champions. They narrow the chart and the table together; the
     name search narrows the table only, so typing never redraws the
     scatter mid-word. */
  const [stance, setStance] = useState("all");
  const [status, setStatus] = useState("all");
  const [eraKey, setEraKey] = useState("all");
  const [country, setCountry] = useState("All countries");
  const [unbeaten, setUnbeaten] = useState(false);
  const [championsOnly, setChampionsOnly] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const chartWrapRef = useRef<HTMLDivElement>(null);
  const [chartW, setChartW] = useState(720);

  /* The scatter measures its container and redraws at that width
     (Phase 3). The fixed 720px viewBox was half of the audit's
     overflow story and all of its clipped-axis story: the chart
     now fits a phone exactly and uses a desktop's full width. */
  useEffect(() => {
    const el = chartWrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0].contentRect.width;
      if (w > 40) setChartW(Math.round(w));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const STATS = useMemo(() => statsFor(mode), [mode]);

  const xStat = STATS.find((s) => s.key === xKey)!;
  const yStat = STATS.find((s) => s.key === yKey)!;
  const sortStat = STATS.find((s) => s.key === sortKey) ?? STATS[11];

  const cohort = useMemo(
    () =>
      FIGHTERS.filter(
        (f) =>
          (division === "All divisions" || f.division === division) &&
          (stance === "all" || f.stance === stance) &&
          (status === "all" || f.status === status) &&
          (eraKey === "all" || cohortOf(f).key === eraKey) &&
          (country === "All countries" || f.country === country) &&
          (!unbeaten || f.losses === 0) &&
          (!championsOnly || f.firstTitleYear !== null)
      ),
    [division, stance, status, eraKey, country, unbeaten, championsOnly]
  );

  const filtersActive =
    stance !== "all" ||
    status !== "all" ||
    eraKey !== "all" ||
    country !== "All countries" ||
    unbeaten ||
    championsOnly ||
    division !== "All divisions";

  const clearFilters = () => {
    setDivision("All divisions");
    setStance("all");
    setStatus("all");
    setEraKey("all");
    setCountry("All countries");
    setUnbeaten(false);
    setChampionsOnly(false);
  };

  const rows = useMemo(() => {
    const list = cohort.filter((f) =>
      f.name.toLowerCase().includes(query.toLowerCase())
    );
    return [...list].sort((a, b) => sortDir * (sortStat.get(a) - sortStat.get(b)));
  }, [cohort, query, sortStat, sortDir]);

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    const W = chartW;
    const H = Math.max(260, Math.min(440, Math.round(W * 0.56)));
    const M = { t: 16, r: 16, b: 42, l: 48 };
    const data = cohort;
    /* A tight filter can leave a handful of men, or none. An empty
       cohort draws an empty room, and a one-value extent gets a
       padded domain so the scale never collapses to a line. */
    if (data.length === 0) return;
    const pad = (extent: [number, number]): [number, number] =>
      extent[0] === extent[1] ? [extent[0] - 1, extent[1] + 1] : extent;
    const x = d3
      .scaleLinear()
      .domain(pad(d3.extent(data, (f) => xStat.get(f)) as [number, number]))
      .nice()
      .range([M.l, W - M.r]);
    const y = d3
      .scaleLinear()
      .domain(pad(d3.extent(data, (f) => yStat.get(f)) as [number, number]))
      .nice()
      .range([H - M.b, M.t]);

    // Gridlines first, so the dots sit on top of them.
    const grid = svg.append("g").attr("aria-hidden", "true");
    for (const t of y.ticks(7)) {
      grid
        .append("line")
        .attr("x1", M.l)
        .attr("x2", W - M.r)
        .attr("y1", y(t))
        .attr("y2", y(t))
        .attr("stroke", "#241f1a")
        .attr("stroke-width", 1);
    }
    for (const t of x.ticks(7)) {
      grid
        .append("line")
        .attr("x1", x(t))
        .attr("x2", x(t))
        .attr("y1", M.t)
        .attr("y2", H - M.b)
        .attr("stroke", "#241f1a")
        .attr("stroke-width", 1);
    }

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

    /* Direct labels for the outliers, the points a reader actually
       comes to find: the three highest on each axis, named on the
       chart instead of hiding behind a click. */
    const byX = [...data].sort((a, b) => xStat.get(b) - xStat.get(a)).slice(0, 3);
    const byY = [...data].sort((a, b) => yStat.get(b) - yStat.get(a)).slice(0, 3);
    const labeled = new Map<string, Fighter>();
    for (const f of [...byX, ...byY]) labeled.set(f.name, f);

    svg
      .selectAll("circle")
      .data(data)
      .join("circle")
      .attr("cx", (f) => x(xStat.get(f)))
      .attr("cy", (f) => y(yStat.get(f)))
      .attr("r", (f) => (labeled.has(f.name) ? 5.5 : 4.5))
      .attr("fill", (f) => (f.stance === "southpaw" ? SOUTHPAW : ORTHODOX))
      .attr("fill-opacity", (f) => (labeled.has(f.name) ? 0.95 : 0.5))
      .attr("stroke", (f) => (labeled.has(f.name) ? "#e8c766" : "#0a0908"))
      .style("cursor", "pointer")
      .on("click", (_e, f) => onSelect(f))
      .append("title")
      .text((f) => `${f.name}: ${xStat.label} ${xStat.get(f)}, ${yStat.label} ${yStat.get(f)}`);

    svg
      .selectAll("text.outlier")
      .data([...labeled.values()])
      .join("text")
      .attr("class", "outlier")
      .attr("x", (f) => Math.min(x(xStat.get(f)) + 9, W - M.r - 4))
      .attr("y", (f) => y(yStat.get(f)) + 3)
      .attr("text-anchor", (f) => (x(xStat.get(f)) > W - 190 ? "end" : "start"))
      .attr("fill", "#ece5d8")
      .attr("font-size", 11)
      .attr("font-weight", 600)
      .style("paint-order", "stroke")
      .style("stroke", "#131110")
      .style("stroke-width", "3px")
      .text((f) => f.name);

    /* Declutter: the extremes of the two axes can share a corner
       (the knockout kings are often the defense kings), so walk
       the labels top to bottom and nudge each one down until its
       box clears the boxes already placed. Capped at five steps,
       so a label never wanders far from its dot. */
    const placed: { x1: number; x2: number; y: number }[] = [];
    const items = svg
      .selectAll<SVGTextElement, Fighter>("text.outlier")
      .nodes()
      .map((n) => {
        const f = d3.select(n).datum() as Fighter;
        const lx = Number(n.getAttribute("x"));
        const w = f.name.length * 6.6 + 4;
        const end = n.getAttribute("text-anchor") === "end";
        return { n, y: Number(n.getAttribute("y")), x1: end ? lx - w : lx, x2: end ? lx : lx + w };
      })
      .sort((a, b) => a.y - b.y);
    for (const it of items) {
      let y = it.y;
      for (let step = 0; step < 5; step++) {
        const clash = placed.some(
          (p) => it.x1 < p.x2 && it.x2 > p.x1 && y > p.y - 12 && y < p.y + 4
        );
        if (!clash) break;
        y += 13;
      }
      it.n.setAttribute("y", String(y));
      placed.push({ x1: it.x1, x2: it.x2, y });
    }
  }, [xStat, yStat, cohort, onSelect, chartW]);

  const selectCls =
    "min-h-11 border border-line bg-coal px-2 py-2 font-mono text-xs text-bone focus:border-gold";
  const labelCls = "mb-1 block font-mono text-label uppercase tracking-widest text-faded";

  const sortHeader = (key: string, label: string) => (
    <button
      className="inline-block px-1 py-[14px] -mx-1 -my-[14px] uppercase tracking-wider transition-colors duration-fast hover:text-gold"
      aria-label={`Sort by ${label}${sortKey === key ? (sortDir === -1 ? ", currently descending" : ", currently ascending") : ""}`}
      onClick={() => {
        if (sortKey === key) setSortDir(-sortDir);
        else {
          setSortKey(key);
          setSortDir(-1);
        }
      }}
    >
      {label} {sortKey === key ? (sortDir === -1 ? "↓" : "↑") : ""}
    </button>
  );

  const tableColumns: DataColumn[] = [
    { key: "name", label: "Fighter" },
    { key: "record", label: "W-L-D" },
    { key: "kos", label: sortHeader("kos", "KOs"), numeric: true },
    { key: "koRate", label: sortHeader("koRate", "KO rate"), numeric: true },
    { key: "defenses", label: sortHeader("defenses", "Defenses"), numeric: true },
    { key: "power", label: sortHeader("power", "Power"), numeric: true },
    { key: "chin", label: sortHeader("chin", "Chin"), numeric: true },
    { key: "ringIQ", label: sortHeader("ringIQ", "Ring IQ"), numeric: true },
    { key: "prestige", label: sortHeader("prestige", "Prestige"), numeric: true },
  ];

  const tableRows = rows.map((f) => {
    const d = DERIVED.get(f.name)!;
    const r = ratingsFor(f.name, mode);
    return [
      <span key="n">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelect(f);
          }}
          className="inline-block py-3 -my-3 text-left font-semibold text-bone transition-colors duration-fast hover:text-goldbright"
        >
          {f.name}
        </button>
        <FactBadge name={f.name} />
        <span className="ml-2 font-mono text-[10px] uppercase text-faded">{f.division}</span>
      </span>,
      <span key="r" className="tnum font-mono text-faded">
        {f.wins}-{f.losses}-{f.draws}
      </span>,
      f.kos,
      `${Math.round(d.koRate * 100)}%`,
      f.titleDefenses,
      r.power,
      r.chin,
      r.ringIQ,
      <span key="p" className="font-bold text-gold">
        {r.prestige}
      </span>,
    ];
  });

  return (
    <div className="min-w-0">
      <ViewHeader
        eyebrow="Explore"
        title="The Explorer"
        intro="Every fighter in the atlas on two axes of your choosing, then the same men as a table you can sort. Pick the axes, narrow by division, era, stance, country or record shape, and click a dot or a name to open the card."
      />
      <div className="flex flex-wrap items-end gap-3">
        <label className="block">
          <span className={labelCls}>X axis</span>
          <select className={selectCls} value={xKey} onChange={(e) => setXKey(e.target.value)}>
            {STATS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={labelCls}>Y axis</span>
          <select className={selectCls} value={yKey} onChange={(e) => setYKey(e.target.value)}>
            {STATS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={labelCls}>Division</span>
          <select className={selectCls} value={division} onChange={(e) => setDivision(e.target.value)}>
            {DIVISIONS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={labelCls}>Search table</span>
          <input
            type="text"
            className={selectCls}
            placeholder="Fighter name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div>
          <span className={labelCls}>Ratings</span>
          <SegmentedControl
            size="sm"
            ariaLabel="Rating mode"
            options={[
              { value: "raw", label: "Raw" },
              { value: "era", label: "Era-adjusted" },
            ]}
            value={mode}
            onChange={(m) => setMode(m)}
          />
        </div>
        <span className="pb-2 font-mono text-[11px] text-faded">
          <span style={{ color: ORTHODOX }}>●</span> orthodox · <span style={{ color: SOUTHPAW }}>●</span> southpaw · the
          extremes are named on the chart · click a dot or a row
          {mode === "era" && " · derived stats are era-adjusted: 50 is the fighter's era average"}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="block">
          <span className={labelCls}>Stance</span>
          <select className={selectCls} value={stance} onChange={(e) => setStance(e.target.value)}>
            <option value="all">Both stances</option>
            <option value="orthodox">Orthodox</option>
            <option value="southpaw">Southpaw</option>
          </select>
        </label>
        <label className="block">
          <span className={labelCls}>Status</span>
          <select className={selectCls} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="legend">Legends</option>
            <option value="active">Active</option>
            <option value="recent">Recent</option>
          </select>
        </label>
        <label className="block">
          <span className={labelCls}>Era of his prime</span>
          <select className={selectCls} value={eraKey} onChange={(e) => setEraKey(e.target.value)}>
            <option value="all">All eras</option>
            {ERAS.map((e) => (
              <option key={e.key} value={e.key}>
                {e.label} ({e.from} to {e.to})
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={labelCls}>Country</span>
          <select className={selectCls} value={country} onChange={(e) => setCountry(e.target.value)}>
            {COUNTRIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 pb-1 font-mono text-[11px] uppercase tracking-wider text-faded">
          <input type="checkbox" checked={unbeaten} onChange={(e) => setUnbeaten(e.target.checked)} />
          Unbeaten only
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 pb-1 font-mono text-[11px] uppercase tracking-wider text-faded">
          <input
            type="checkbox"
            checked={championsOnly}
            onChange={(e) => setChampionsOnly(e.target.checked)}
          />
          Champions only
        </label>
        <span className="pb-2 font-mono text-[11px] text-faded" role="status">
          {rows.length} of {FIGHTERS.length} fighters in the table
          {cohort.length !== rows.length && ` · ${cohort.length} on the chart before the name search`}
        </span>
        {filtersActive && (
          <button
            onClick={clearFilters}
            className="inline-flex min-h-11 items-center pb-1 font-mono text-[11px] uppercase tracking-wider text-gold transition-colors duration-fast hover:text-goldbright"
          >
            Clear filters
          </button>
        )}
      </div>
      {cohort.length === 0 && (
        <p className="mt-3 border border-line bg-coal px-4 py-3 text-sm text-faded">
          No fighter matches that combination. Loosen a filter and the room fills again.
        </p>
      )}

      <div ref={chartWrapRef} className="mt-4 border border-line bg-coal">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${chartW} ${Math.max(260, Math.min(440, Math.round(chartW * 0.56)))}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`Scatter plot of ${xStat.label} against ${yStat.label}. The same fighters are listed in the table below, which is fully sortable.`}
        />
      </div>

      <div className="mt-4">
        <DataTable
          columns={tableColumns}
          rows={tableRows}
          caption="Every fighter in the current filter, sortable by the stat columns. Activate a name to open the fighter card."
          onRowClick={(i) => rows[i] && onSelect(rows[i])}
          containerClassName="max-h-96"
        />
      </div>
    </div>
  );
}
