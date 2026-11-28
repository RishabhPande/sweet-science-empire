import { useEffect, useMemo, useRef } from "react";
import * as d3 from "d3";
import { feature } from "topojson-client";
import worldData from "world-atlas/countries-110m.json";
import {
  COUNTRY_ID,
  CountryAgg,
  DERIVED,
  FIGHTERS,
  Fighter,
  GYMS,
  Lens,
} from "../lib/derived";

interface Props {
  lens: Lens;
  rankings: CountryAgg[];
  year: number | null;
  showHubs: boolean;
  onSelectFighter: (f: Fighter) => void;
  onSelectCountry: (country: string) => void;
}

export default function WorldMap({ lens, rankings, year, showHubs, onSelectFighter, onSelectCountry }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);

  const valueById = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rankings) {
      const id = COUNTRY_ID[r.country];
      if (id) m.set(id, r.value);
    }
    return m;
  }, [rankings]);

  const maxVal = Math.max(1, ...rankings.map((r) => r.value));

  const dots = useMemo(
    () =>
      FIGHTERS.filter((f) => year === null || (f.careerStart <= year && f.careerEnd >= year)),
    [year]
  );

  useEffect(() => {
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    const width = 960;
    const height = 500;
    const projection = d3
      .geoNaturalEarth1()
      .fitExtent(
        [
          [8, 8],
          [width - 8, height - 8],
        ],
        { type: "Sphere" } as never
      );
    const path = d3.geoPath(projection as never);

    const topo = worldData as unknown as { objects: Record<string, never> };
    const countries = feature(topo as never, topo.objects.countries) as unknown as {
      features: { id: string; properties: { name: string } }[];
    };

    const color = d3
      .scaleLinear<string>()
      .domain([0, maxVal * 0.45, maxVal])
      .range(["#3a2a12", "#c9a227", "#e02644"])
      .clamp(true);

    const g = svg.append("g");
    g.selectAll("path")
      .data(countries.features)
      .join("path")
      .attr("d", path as never)
      .attr("fill", (d) => {
        const v = valueById.get(String(d.id).padStart(3, "0"));
        return v && v > 0 ? color(v) : "#181410";
      })
      .attr("stroke", "#0a0908")
      .attr("stroke-width", 0.4)
      .style("cursor", (d) => (valueById.has(String(d.id).padStart(3, "0")) ? "pointer" : "default"))
      .on("click", (_e, d) => {
        const entry = Object.entries(COUNTRY_ID).find(
          ([, id]) => id === String(d.id).padStart(3, "0")
        );
        if (entry) onSelectCountry(entry[0]);
      })
      .append("title")
      .text((d) => {
        const entry = Object.entries(COUNTRY_ID).find(
          ([, id]) => id === String(d.id).padStart(3, "0")
        );
        if (!entry) return d.properties.name;
        const r = rankings.find((x) => x.country === entry[0]);
        return r ? `${entry[0]}: ${lens.format(r.value)}` : entry[0];
      });

    // Birthplace dots
    const dg = svg.append("g");
    dg.selectAll("circle")
      .data(dots)
      .join("circle")
      .attr("cx", (f) => projection([f.lon, f.lat])?.[0] ?? -10)
      .attr("cy", (f) => projection([f.lon, f.lat])?.[1] ?? -10)
      .attr("r", (f) => 2 + DERIVED.get(f.name)!.prestige / 22)
      .attr("fill", "#e02644")
      .attr("fill-opacity", 0.75)
      .attr("stroke", "#0a0908")
      .attr("stroke-width", 0.6)
      .style("cursor", "pointer")
      .on("click", (_e, f) => onSelectFighter(f))
      .append("title")
      .text((f) => `${f.name} · born ${f.birthCity}, ${f.country}`);

    // Gyms and arenas
    if (showHubs) {
      const hg = svg.append("g");
      hg.selectAll("rect")
        .data(GYMS)
        .join("rect")
        .attr("x", (h) => (projection([h.lon, h.lat])?.[0] ?? -10) - 3.5)
        .attr("y", (h) => (projection([h.lon, h.lat])?.[1] ?? -10) - 3.5)
        .attr("width", 7)
        .attr("height", 7)
        .attr("transform", (h) => {
          const p = projection([h.lon, h.lat]) ?? [0, 0];
          return `rotate(45 ${p[0]} ${p[1]})`;
        })
        .attr("fill", (h) => (h.type === "gym" ? "#e8c766" : "#7fb2d9"))
        .attr("stroke", "#0a0908")
        .append("title")
        .text((h) => `${h.name} (${h.type}) · ${h.city}, ${h.country}`);
    }
  }, [valueById, maxVal, dots, showHubs, lens, rankings, onSelectFighter, onSelectCountry]);

  return (
    <div className="border border-line bg-coal">
      <svg ref={svgRef} viewBox="0 0 960 500" className="block h-auto w-full" role="img" aria-label="World map of boxing" />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line px-4 py-2 font-mono text-[11px] text-faded">
        <span>
          Lens: <span className="text-gold">{lens.label}</span>
        </span>
        <span>Low {lens.format(0)}</span>
        <span>High {lens.format(maxVal)}</span>
        <span className="flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-blood" /> birthplace, sized by prestige
        </span>
        {showHubs && (
          <>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rotate-45 bg-goldbright" /> gym
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rotate-45 bg-[#7fb2d9]" /> arena
            </span>
          </>
        )}
        <span>{dots.length} fighters on the map{year !== null ? ` in ${year}` : ""}</span>
      </div>
    </div>
  );
}
