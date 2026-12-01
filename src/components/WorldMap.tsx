import { useCallback, useEffect, useMemo, useRef } from "react";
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

/* The world map (Phase 3). Zoom and pan come from the D3 already in
   the entry chunk: wheel and drag on desktop, pinch on touch, and
   buttons everywhere, which are the honest mobile zoom. A single
   touch still scrolls the page (touch-action: pan-y and a zoom
   filter that only starts on wheel, mouse drag, or two fingers),
   so the map never becomes a scroll trap on a phone. Hovering a
   country, a birthplace dot or a hub raises one tooltip with the
   numbers behind the mark; the native title stays as a fallback.
   The choropleth low end and the empty-land fill were both lifted
   off the page background in Phase 3, so low-count countries and
   coastlines (the Timeline view especially) read again. */
export default function WorldMap({ lens, rankings, year, showHubs, onSelectFighter, onSelectCountry }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const layerRef = useRef<SVGGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const transformRef = useRef<d3.ZoomTransform>(d3.zoomIdentity);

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

  const showTip = useCallback((html: string, event: MouseEvent) => {
    const tip = tipRef.current;
    const wrap = wrapRef.current;
    if (!tip || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    tip.innerHTML = html;
    tip.style.display = "block";
    const x = Math.min(event.clientX - rect.left + 14, rect.width - 200);
    const y = Math.min(event.clientY - rect.top + 14, rect.height - 90);
    tip.style.left = `${Math.max(4, x)}px`;
    tip.style.top = `${Math.max(4, y)}px`;
  }, []);

  const hideTip = useCallback(() => {
    if (tipRef.current) tipRef.current.style.display = "none";
  }, []);

  /* Zoom behavior, attached once. The transform lives in a ref so
     a data redraw (lens or year change) keeps the reader's zoom. */
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const svg = d3.select(el);
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 8])
      .filter((event: MouseEvent | TouchEvent | WheelEvent) => {
        if (event.type === "wheel") return true;
        if (event.type === "mousedown") return true;
        if (event.type === "touchstart") return (event as TouchEvent).touches.length >= 2;
        return false;
      })
      .on("zoom", (event) => {
        transformRef.current = event.transform;
        d3.select(layerRef.current).attr("transform", event.transform.toString());
      });
    zoomRef.current = zoom;
    svg.call(zoom);
    // One finger must keep scrolling the page on touch screens;
    // d3.zoom sets touch-action: none, so hand vertical panning
    // back to the browser after the behavior attaches.
    svg.style("touch-action", "pan-y");
    return () => {
      svg.on(".zoom", null);
    };
  }, []);

  const zoomBy = (factor: number) => {
    const svg = svgRef.current;
    const zoom = zoomRef.current;
    if (!svg || !zoom) return;
    d3.select(svg).transition().duration(200).call(zoom.scaleBy, factor);
  };

  const zoomReset = () => {
    const svg = svgRef.current;
    const zoom = zoomRef.current;
    if (!svg || !zoom) return;
    d3.select(svg).transition().duration(200).call(zoom.transform, d3.zoomIdentity);
  };

  useEffect(() => {
    const layer = d3.select(layerRef.current);
    layer.selectAll("*").remove();
    layer.attr("transform", transformRef.current.toString());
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
      .range(["#4a3517", "#c9a227", "#f2495f"])
      .clamp(true);

    const countryName = (d: { id: string; properties: { name: string } }) => {
      const entry = Object.entries(COUNTRY_ID).find(
        ([, id]) => id === String(d.id).padStart(3, "0")
      );
      return entry ? entry[0] : d.properties.name;
    };

    const g = layer.append("g");
    g.selectAll("path")
      .data(countries.features)
      .join("path")
      .attr("d", path as never)
      .attr("fill", (d) => {
        const v = valueById.get(String(d.id).padStart(3, "0"));
        return v && v > 0 ? color(v) : "#221b13";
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
      .on("mouseover", (e, d) => {
        const name = countryName(d);
        const r = rankings.find((x) => x.country === name);
        showTip(
          r
            ? `<strong>${name}</strong><br>${lens.label}: ${lens.format(r.value)}<br>${r.fighters.length} fighters in the atlas`
            : `<strong>${name}</strong>`,
          e as MouseEvent
        );
      })
      .on("mousemove", (e, d) => {
        const name = countryName(d);
        const r = rankings.find((x) => x.country === name);
        showTip(
          r
            ? `<strong>${name}</strong><br>${lens.label}: ${lens.format(r.value)}<br>${r.fighters.length} fighters in the atlas`
            : `<strong>${name}</strong>`,
          e as MouseEvent
        );
      })
      .on("mouseout", hideTip)
      .append("title")
      .text((d) => {
        const name = countryName(d);
        const r = rankings.find((x) => x.country === name);
        return r ? `${name}: ${lens.format(r.value)}` : name;
      });

    // Birthplace dots
    const dg = layer.append("g");
    dg.selectAll("circle")
      .data(dots)
      .join("circle")
      .attr("cx", (f) => projection([f.lon, f.lat])?.[0] ?? -10)
      .attr("cy", (f) => projection([f.lon, f.lat])?.[1] ?? -10)
      .attr("r", (f) => 2 + DERIVED.get(f.name)!.prestige / 22)
      .attr("fill", "#f2495f")
      .attr("fill-opacity", 0.75)
      .attr("stroke", "#0a0908")
      .attr("stroke-width", 0.6)
      .style("cursor", "pointer")
      .on("click", (_e, f) => onSelectFighter(f))
      .on("mouseover", (e, f) =>
        showTip(
          `<strong>${f.name}</strong><br>${f.wins}-${f.losses}-${f.draws} · ${f.division}<br>born ${f.birthCity}, ${f.country}`,
          e as MouseEvent
        )
      )
      .on("mouseout", hideTip)
      .append("title")
      .text((f) => `${f.name} · born ${f.birthCity}, ${f.country}`);

    // Gyms and arenas
    if (showHubs) {
      const hg = layer.append("g");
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
        .on("mouseover", (e, h) =>
          showTip(`<strong>${h.name}</strong><br>${h.type} · ${h.city}, ${h.country}`, e as MouseEvent)
        )
        .on("mouseout", hideTip)
        .append("title")
        .text((h) => `${h.name} (${h.type}) · ${h.city}, ${h.country}`);
    }
  }, [valueById, maxVal, dots, showHubs, lens, rankings, onSelectFighter, onSelectCountry, showTip, hideTip]);

  const zoomBtn =
    "flex min-h-11 min-w-11 items-center justify-center border border-line bg-night/85 font-mono text-base text-bone transition-colors duration-fast hover:border-gold hover:text-gold";

  return (
    <div className="border border-line bg-coal">
      <div ref={wrapRef} className="relative">
        <svg
          ref={svgRef}
          viewBox="0 0 960 500"
          className="block h-auto w-full"
          role="img"
          aria-label="World map of boxing. Use the zoom buttons to zoom, or the country rankings list beside the map."
        >
          <g ref={layerRef} />
        </svg>
        <div className="absolute right-2 top-2 flex gap-1">
          <button type="button" onClick={() => zoomBy(1.5)} className={zoomBtn} aria-label="Zoom in on the map">
            +
          </button>
          <button type="button" onClick={() => zoomBy(1 / 1.5)} className={zoomBtn} aria-label="Zoom out on the map">
            -
          </button>
          <button
            type="button"
            onClick={zoomReset}
            className="flex min-h-11 items-center justify-center border border-line bg-night/85 px-3 font-mono text-[11px] uppercase tracking-widest text-bone transition-colors duration-fast hover:border-gold hover:text-gold"
            aria-label="Reset the map zoom"
          >
            Reset
          </button>
        </div>
        <div
          ref={tipRef}
          aria-hidden
          className="pointer-events-none absolute z-10 hidden max-w-[190px] border border-gold/50 bg-night/95 px-2.5 py-1.5 font-mono text-[11px] leading-relaxed text-bone shadow-overlay"
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line px-4 py-2 font-mono text-[11px] text-faded">
        <span>
          Lens: <span className="text-gold">{lens.label}</span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="flex gap-0.5" aria-hidden>
            <span className="inline-block h-2.5 w-2.5" style={{ background: "#4a3517" }} />
            <span className="inline-block h-2.5 w-2.5" style={{ background: "#c9a227" }} />
            <span className="inline-block h-2.5 w-2.5" style={{ background: "#f2495f" }} />
          </span>
          Low {lens.format(0)} to high {lens.format(maxVal)}
        </span>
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
        <span className="text-faded/70">Drag, scroll or pinch to zoom</span>
      </div>
    </div>
  );
}
