import { useEffect, useMemo, useRef, useState } from "react";
import * as d3 from "d3";
import { byName, BOUTS, Fighter } from "../lib/derived";
import { RIVALRIES, RIVALRY_PARTNERS, Rivalry, seriesLine } from "../lib/rivalries";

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

export default function Rivalries({ onSelect }: { onSelect: (f: Fighter) => void }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selected, setSelected] = useState<Rivalry | null>(null);

  const { nodes, links } = useMemo(() => {
    const names = [...RIVALRY_PARTNERS.keys()].sort();
    const nodes: GNode[] = names.map((name, i) => {
      const partners = RIVALRY_PARTNERS.get(name)!.length;
      const ang = (i / names.length) * Math.PI * 2;
      return {
        name,
        partners,
        radius: 9 + partners * 2.4,
        x: W / 2 + Math.cos(ang) * 300,
        y: H / 2 + Math.sin(ang) * 220,
      };
    });
    const links: GLink[] = RIVALRIES.map((r) => ({
      source: r.a,
      target: r.b,
      rivalry: r,
    }));
    return { nodes, links };
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const simNodes = nodes.map((n) => ({ ...n })) as (GNode & d3.SimulationNodeDatum)[];
    const byNodeName = new Map(simNodes.map((n) => [n.name, n]));
    const simLinks = links.map((l) => ({
      ...l,
      source: byNodeName.get(l.source)!,
      target: byNodeName.get(l.target)!,
    })) as unknown as d3.SimulationLinkDatum<(typeof simNodes)[number]>[];

    const sim = d3
      .forceSimulation(simNodes)
      .force(
        "link",
        d3
          .forceLink(simLinks)
          .id((d) => (d as GNode).name)
          .distance(130)
          .strength(0.55)
      )
      .force("charge", d3.forceManyBody().strength(-340))
      .force("center", d3.forceCenter(W / 2, H / 2))
      .force(
        "collide",
        d3.forceCollide<(typeof simNodes)[number]>((d) => d.radius + 16)
      )
      .force("x", d3.forceX(W / 2).strength(0.04))
      .force("y", d3.forceY(H / 2).strength(0.04));

    const root = d3.select(svg);
    sim.on("tick", () => {
      root
        .selectAll<SVGLineElement, (typeof simLinks)[number]>(".rivalry-edge")
        .attr("x1", (d) => (d.source as GNode).x)
        .attr("y1", (d) => (d.source as GNode).y)
        .attr("x2", (d) => (d.target as GNode).x)
        .attr("y2", (d) => (d.target as GNode).y);
      root
        .selectAll<SVGGElement, (typeof simNodes)[number]>(".rivalry-node")
        .attr("transform", (d) => `translate(${d.x},${d.y})`);
    });
    return () => {
      sim.stop();
    };
  }, [nodes, links]);

  const totalMeetings = RIVALRIES.reduce((s, r) => s + r.bouts.length, 0);

  return (
    <div>
      <div className="border border-line bg-coal px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-faded">
        Built from the {Object.keys(BOUTS).length} career timelines: key bouts only, not complete records. A meeting appears
        here only when it made a timeline and both men carry one.
      </div>

      <p className="mt-4 max-w-3xl text-[15px] text-bone/85">
        {RIVALRIES.length} rivalries, {totalMeetings} meetings, between the {nodes.length} fighters
        whose timelines cross. The thicker the line, the more often they met; the bigger the node, the
        more of the web runs through that man. Click a fighter to open his card, click a line to read
        the series.
      </p>

      <div className="mt-4 border border-line bg-night">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full"
          role="img"
          aria-label="Force directed graph of rivalries between timeline fighters"
        >
          {links.map((l) => {
            const isSel = selected === l.rivalry;
            return (
              <line
                key={`${l.source}-${l.target}`}
                className="rivalry-edge cursor-pointer"
                x1={W / 2}
                y1={H / 2}
                x2={W / 2}
                y2={H / 2}
                stroke={isSel ? "#c9a227" : "#4a3f30"}
                strokeWidth={1 + l.rivalry.bouts.length * 1.1}
                strokeOpacity={isSel ? 1 : 0.75}
                onClick={() => setSelected(l.rivalry)}
              >
                <title>{seriesLine(l.rivalry)}</title>
              </line>
            );
          })}
          {nodes.map((n) => (
            <g
              key={n.name}
              className="rivalry-node cursor-pointer"
              transform={`translate(${n.x},${n.y})`}
              onClick={() => {
                const f = byName(n.name);
                if (f) onSelect(f);
              }}
            >
              <circle
                r={n.radius}
                fill="#1a1714"
                stroke="#c9a227"
                strokeWidth={1.5}
              />
              <circle r={Math.max(2.5, n.radius * 0.28)} fill="#b3122e" />
              <text
                y={n.radius + 13}
                textAnchor="middle"
                fill="#ece5d8"
                fontSize={10.5}
                fontFamily="JetBrains Mono, monospace"
              >
                {n.name}
              </text>
              <title>
                {n.name}: {n.partners} in-data {n.partners === 1 ? "rivalry" : "rivalries"}
              </title>
            </g>
          ))}
        </svg>
      </div>

      {selected ? (
        <div className="mt-4 border border-gold/60 bg-card p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="poster-title text-xl text-gold">
              {selected.a} vs {selected.b}
            </h4>
            <button
              onClick={() => setSelected(null)}
              className="font-mono text-[11px] text-faded hover:text-gold"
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
                <span className="w-12 font-mono text-xs text-gold">{b.year}</span>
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
            className={`border p-3 text-left ${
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
