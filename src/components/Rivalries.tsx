import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import {
  byName,
  Fighter,
} from "../lib/derived";
import {
  BOUTS,
} from "../lib/details";
import { RIVALRIES, RIVALRY_PARTNERS, Rivalry, seriesLine } from "../lib/rivalries";
import SegmentedControl from "./ui/SegmentedControl";
import ViewHeader from "./ui/ViewHeader";

const METHOD_LABEL: Record<string, string> = {
  KO: "Knockout",
  TKO: "Stoppage",
  RTD: "Corner retirement",
  DQ: "Disqualification",
  UD: "Unanimous decision",
  SD: "Split decision",
  MD: "Majority decision",
  PTS: "Points decision",
};

const W = 980;
const H = 640;

interface GNode {
  name: string;
  partners: number;
  radius: number;
  x: number;
  y: number;
}

interface GLink {
  source: string;
  target: string;
  rivalry: Rivalry;
}

type SettledLink = { a: GNode; b: GNode; rivalry: Rivalry };

/* The web, settled before it is drawn (Phase 3). The old graph
   opened mid-simulation as a ring of nodes with colliding names
   and invisible edges, and only became a web seconds later, if
   the reader waited. The force simulation now runs to rest in
   memory (300 ticks, with a collision radius that leaves room
   for the name under each node), and the page renders the settled
   web at once. Edges carry a warm bronze at an opacity scaled by
   meetings, so the web reads before a single name does. Zoom is
   the map's pattern: wheel, drag, pinch, and buttons. Nodes are
   real tab stops: Tab walks the fighters, Enter opens a profile. */
export default function Rivalries({ onSelect }: { onSelect: (f: Fighter) => void }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const layerRef = useRef<SVGGElement>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const [selected, setSelected] = useState<Rivalry | null>(null);
  const [labelMode, setLabelMode] = useState<"all" | "hubs">("all");
  const [focused, setFocused] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const { nodes, links, labelOk } = useMemo(() => {
    const names = [...RIVALRY_PARTNERS.keys()].sort();
    const simNodes = names.map((name, i) => {
      const partners = RIVALRY_PARTNERS.get(name)!.length;
      const ang = (i / names.length) * Math.PI * 2;
      return {
        name,
        partners,
        radius: 9 + partners * 2.4,
        x: W / 2 + Math.cos(ang) * 300,
        y: H / 2 + Math.sin(ang) * 220,
      } as GNode & d3.SimulationNodeDatum;
    });
    const byNodeName = new Map(simNodes.map((n) => [n.name, n]));
    const simLinks = RIVALRIES.map((r) => ({
      source: byNodeName.get(r.a)!,
      target: byNodeName.get(r.b)!,
      rivalry: r,
    }));
    const sim = d3
      .forceSimulation(simNodes)
      .force(
        "link",
        d3
          .forceLink(simLinks)
          .id((d) => (d as GNode).name)
          .distance(150)
          .strength(0.5)
      )
      .force("charge", d3.forceManyBody().strength(-470))
      .force("center", d3.forceCenter(W / 2, H / 2))
      /* Collision is label-aware: a name at 10.5px mono runs about
         6.3px per character, so two small nodes can sit 40px apart
         while their names need 100px. The radius is whichever is
         larger, the node's own clearance or half the name's width.
         Whatever crowding survives is settled by the greedy label
         pass below, not by more force. */
      .force(
        "collide",
        d3
          .forceCollide<(typeof simNodes)[number]>((d) =>
            Math.max(d.radius + 24, d.name.length * 3.0)
          )
          .iterations(2)
      )
      .force("x", d3.forceX(W / 2).strength(0.05))
      .force("y", d3.forceY(H / 2).strength(0.05));
    sim.stop();
    sim.tick(500);
    /* Wide clamps: a name is wider than its node, so centers stay
       a label's width inside the frame and edge names never clip. */
    const settledNodes: GNode[] = simNodes.map((n) => ({
      name: n.name,
      partners: n.partners,
      radius: n.radius,
      x: Math.max(58, Math.min(W - 58, n.x ?? W / 2)),
      y: Math.max(38, Math.min(H - 38, n.y ?? H / 2)),
    }));
    const settled = new Map(settledNodes.map((n) => [n.name, n]));
    const settledLinks: SettledLink[] = RIVALRIES.map((r) => ({
      a: settled.get(r.a)!,
      b: settled.get(r.b)!,
      rivalry: r,
    }));
    /* Greedy label placement, the cartographer's pass: take the
       names in web order (most rivalries first) and keep a name
       only if its box clears every name already kept. A name that
       loses sits out until its node is hovered or tabbed to, when
       it draws anyway. No two printed names ever overlap. */
    const labelOk = new Set<string>();
    const boxes: { x1: number; y1: number; x2: number; y2: number }[] = [];
    for (const n of [...settledNodes].sort((a, b) => b.partners - a.partners)) {
      const w = n.name.length * 6.3 + 10;
      const box = {
        x1: n.x - w / 2,
        x2: n.x + w / 2,
        y1: n.y + n.radius + 4,
        y2: n.y + n.radius + 20,
      };
      if (!boxes.some((b) => box.x1 < b.x2 && box.x2 > b.x1 && box.y1 < b.y2 && box.y2 > b.y1)) {
        boxes.push(box);
        labelOk.add(n.name);
      }
    }
    return { nodes: settledNodes, links: settledLinks, labelOk };
  }, []);

  /* Zoom, attached once, same contract as the world map. */
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const svg = d3.select(el);
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.55, 3.5])
      .filter((event: MouseEvent | TouchEvent | WheelEvent) => {
        if (event.type === "wheel") return true;
        if (event.type === "mousedown") return true;
        if (event.type === "touchstart") return (event as TouchEvent).touches.length >= 2;
        return false;
      })
      .on("zoom", (event) => {
        d3.select(layerRef.current).attr("transform", event.transform.toString());
      });
    zoomRef.current = zoom;
    svg.call(zoom);
    svg.style("touch-action", "pan-y");
    return () => {
      svg.on(".zoom", null);
    };
  }, []);

  const zoomBy = (factor: number) => {
    if (!svgRef.current || !zoomRef.current) return;
    d3.select(svgRef.current).transition().duration(200).call(zoomRef.current.scaleBy, factor);
  };
  const zoomReset = () => {
    if (!svgRef.current || !zoomRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(200)
      .call(zoomRef.current.transform, d3.zoomIdentity);
  };

  const totalMeetings = RIVALRIES.reduce((s, r) => s + r.bouts.length, 0);
  /* All names means every name the greedy pass could place without
     an overlap, plus the name of the node under the pointer or the
     tab focus right now. Hubs only means the web's connectors. */
  const showLabel = (n: GNode) =>
    focused === n.name ||
    hovered === n.name ||
    (labelMode === "hubs" ? n.partners >= 3 : labelOk.has(n.name));

  const zoomBtn =
    "flex min-h-11 min-w-11 items-center justify-center border border-line bg-night/85 font-mono text-base text-bone transition-colors duration-fast hover:border-gold hover:text-gold";

  return (
    <div>
      <ViewHeader
        eyebrow="Fighters"
        title="Rivalries"
        intro={`${RIVALRIES.length} rivalries, ${totalMeetings} meetings, between the ${nodes.length} fighters whose timelines cross. The thicker the line, the more often they met; the bigger the node, the more of the web runs through that man. Click a fighter to open his profile, click a line to read the series.`}
      />
      <div className="border border-line bg-coal px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-faded">
        Built from the {Object.keys(BOUTS).length} career timelines: key bouts only, not complete records. A meeting appears
        here only when it made a timeline and both men carry one.
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <SegmentedControl
          size="sm"
          ariaLabel="Graph labels"
          options={[
            { value: "all", label: "All names" },
            { value: "hubs", label: "Hubs only" },
          ]}
          value={labelMode}
          onChange={(m) => setLabelMode(m)}
        />
        <span className="font-mono text-[11px] text-faded">
          Hubs are the fighters with three or more rivalries in the web. Tab walks the fighters; Enter opens a profile.
        </span>
      </div>

      <div className="relative mt-3 border border-line bg-night">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full"
          role="group"
          aria-label="Graph of rivalries between timeline fighters. Every fighter is a tab stop; the deepest series are also listed below the graph."
        >
          <g ref={layerRef}>
            {links.map((l) => {
              const isSel = selected === l.rivalry;
              return (
                <line
                  key={`${l.rivalry.a}-${l.rivalry.b}`}
                  x1={l.a.x}
                  y1={l.a.y}
                  x2={l.b.x}
                  y2={l.b.y}
                  stroke={isSel ? "#c9a227" : "#7a6238"}
                  strokeWidth={1 + l.rivalry.bouts.length * 1.1}
                  strokeOpacity={isSel ? 1 : 0.35 + Math.min(0.5, l.rivalry.bouts.length * 0.12)}
                  className="cursor-pointer"
                  onClick={() => setSelected(l.rivalry)}
                >
                  <title>{seriesLine(l.rivalry)}</title>
                </line>
              );
            })}
            {nodes.map((n) => (
              <g
                key={n.name}
                transform={`translate(${n.x},${n.y})`}
                className="cursor-pointer"
                tabIndex={0}
                role="button"
                aria-label={`${n.name}: ${n.partners} in-data ${n.partners === 1 ? "rivalry" : "rivalries"}. Press Enter to open the profile.`}
                onClick={() => {
                  const f = byName(n.name);
                  if (f) onSelect(f);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    const f = byName(n.name);
                    if (f) onSelect(f);
                  }
                }}
                onFocus={() => setFocused(n.name)}
                onBlur={() => setFocused(null)}
                onMouseEnter={() => setHovered(n.name)}
                onMouseLeave={() => setHovered(null)}
              >
                <circle
                  r={n.radius}
                  fill="#1a1714"
                  stroke={focused === n.name ? "#e8c766" : "#c9a227"}
                  strokeWidth={focused === n.name ? 3 : 1.5}
                />
                <circle r={Math.max(2.5, n.radius * 0.28)} fill="#f2495f" />
                {showLabel(n) && (
                  <text
                    y={n.radius + 13}
                    textAnchor="middle"
                    fill="#ece5d8"
                    fontSize={10.5}
                    fontFamily="JetBrains Mono, monospace"
                    style={{ paintOrder: "stroke", stroke: "#0a0908", strokeWidth: 3.5 }}
                  >
                    {n.name}
                  </text>
                )}
                <title>
                  {n.name}: {n.partners} in-data {n.partners === 1 ? "rivalry" : "rivalries"}
                </title>
              </g>
            ))}
          </g>
        </svg>
        <div className="absolute right-2 top-2 flex gap-1">
          <button type="button" onClick={() => zoomBy(1.4)} className={zoomBtn} aria-label="Zoom in on the graph">
            +
          </button>
          <button type="button" onClick={() => zoomBy(1 / 1.4)} className={zoomBtn} aria-label="Zoom out on the graph">
            -
          </button>
          <button
            type="button"
            onClick={zoomReset}
            className="flex min-h-11 items-center justify-center border border-line bg-night/85 px-3 font-mono text-[11px] uppercase tracking-widest text-bone transition-colors duration-fast hover:border-gold hover:text-gold"
            aria-label="Reset the graph zoom"
          >
            Reset
          </button>
        </div>
      </div>

      {selected ? (
        <div className="mt-4 border border-gold/60 bg-card p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="poster-title text-xl text-gold">
              {selected.a} vs {selected.b}
            </h4>
            <button
              onClick={() => setSelected(null)}
              className="inline-flex min-h-11 items-center font-mono text-[11px] text-faded transition-colors duration-fast hover:text-gold"
            >
              clear
            </button>
          </div>
          <div className="mt-1 font-mono text-xs uppercase tracking-widest text-faded">
            The series: {seriesLine(selected)} · {selected.bouts.length}{" "}
            {selected.bouts.length === 1 ? "meeting" : "meetings"} in the timelines
          </div>
          <ul className="mt-3 divide-y divide-line">
            {selected.bouts.map((b, i) => (
              <li key={i} className="flex flex-wrap items-baseline gap-x-3 py-1.5 text-sm">
                <span className="tnum w-12 font-mono text-xs text-gold">{b.year}</span>
                {b.winner ? (
                  <span>
                    <span className="font-semibold text-goldbright">{b.winner}</span> won
                    {b.method
                      ? ` · ${METHOD_LABEL[b.method] ?? b.method}${
                          b.rounds
                            ? b.method === "KO" || b.method === "TKO" || b.method === "RTD"
                              ? `, round ${b.rounds}`
                              : `, ${b.rounds} rounds`
                            : ""
                        }`
                      : ""}
                  </span>
                ) : (
                  <span>
                    Drawn
                    {b.rounds ? ` · ${b.rounds} rounds` : ""}
                    {b.method ? ` · ${METHOD_LABEL[b.method] ?? b.method}` : ""}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-4 border border-line bg-card p-4 text-sm text-faded">
          No series selected. The deepest feuds in the web are in the list below; the graph above is
          the same data, drawn as a web.
        </div>
      )}

      <h4 className="poster-title mt-6 text-lg text-gold">The deepest series</h4>
      <div className="mt-2 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {RIVALRIES.slice(0, 12).map((r) => (
          <button
            key={`${r.a}-${r.b}`}
            onClick={() => setSelected(r)}
            className={`min-h-11 border p-3 text-left transition-colors duration-fast ${
              selected === r ? "border-gold bg-card" : "border-line bg-card hover:border-gold"
            }`}
          >
            <div className="text-sm font-semibold">
              {r.a} vs {r.b}
            </div>
            <div className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-faded">
              {seriesLine(r)} · {r.bouts.length} meetings · {r.bouts[0].year} to{" "}
              {r.bouts[r.bouts.length - 1].year}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
