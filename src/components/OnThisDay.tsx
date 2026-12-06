import { useMemo, useState } from "react";
import { Fighter, byName } from "../lib/derived";
import {
  DayEvent,
  MONTH_NAMES,
  dateLabel,
  eventsOn,
  nearestDays,
} from "../lib/onthisday";
import { PhotoCredit } from "./Photo";
import Button from "./ui/Button";
import Card from "./ui/Card";
import ViewHeader from "./ui/ViewHeader";

/* On This Day (v17): the calendar view, plus the compact band the
   home page carries. Both read the same gathered dates (see
   lib/onthisday.ts for the honest sourcing note): photograph
   captions, quote occasions, dated fun facts and the modern
   results feed. A day with no entry shows the nearest dated days,
   labelled as such, never a blank page. */

const KIND_LABEL: Record<DayEvent["kind"], string> = {
  photograph: "In pictures",
  quote: "In his own words",
  fact: "From the record",
  result: "On the night",
};

function EventCard({
  event,
  onSelect,
}: {
  event: DayEvent;
  onSelect: (f: Fighter) => void;
}) {
  const fighter = event.fighterName ? byName(event.fighterName) : undefined;
  return (
    <Card className="overflow-hidden">
      {event.image && (
        <img
          src={event.image.image}
          alt={`${event.image.title}. ${event.image.caption}`}
          loading="lazy"
          width={event.image.width}
          height={event.image.height}
          className="photo-duotone h-40 w-full object-cover object-top"
        />
      )}
      {event.image && <PhotoCredit image={event.image} />}
      <div className="p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-crimson">
            {KIND_LABEL[event.kind]}
          </span>
          <span className="poster-title text-2xl text-gold">{event.year}</span>
        </div>
        <h3 className="poster-title mt-1 text-xl text-bone">{event.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-bone/85">{event.text}</p>
        {fighter && (
          <Button size="sm" variant="ghost" onClick={() => onSelect(fighter)} className="mt-3">
            Open the profile: {fighter.name}
          </Button>
        )}
      </div>
    </Card>
  );
}

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export default function OnThisDay({ onSelect }: { onSelect: (f: Fighter) => void }) {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [day, setDay] = useState(now.getDate());

  const exact = useMemo(() => eventsOn(month, day), [month, day]);
  const nearby = useMemo(() => (exact.length ? [] : nearestDays(month, day, 3)), [month, day, exact]);
  const isToday = month === now.getMonth() + 1 && day === now.getDate();

  const pickMonth = (m: number) => {
    setMonth(m);
    setDay((d) => Math.min(d, DAYS_IN_MONTH[m - 1]));
  };

  return (
    <div>
      <ViewHeader
        eyebrow="The record"
        title="On This Day"
        intro="Boxing history by the calendar day. An honest limit, stated up front: the atlas records most historic fights by year, so this page gathers the days its own pages pin down exactly, in photograph captions, quote occasions, dated fun facts and the modern results feed. Pick any date; if the record holds nothing for it, the nearest dated days stand in, labelled as such."
      />

      <div className="flex flex-wrap items-end gap-3">
        <label className="block">
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-faded">
            Month
          </span>
          <select
            value={month}
            onChange={(e) => pickMonth(Number(e.target.value))}
            className="min-h-11 border border-line bg-coal px-3 py-2 font-mono text-xs text-bone focus:border-gold"
            aria-label="Month"
          >
            {MONTH_NAMES.map((name, i) => (
              <option key={name} value={i + 1}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-faded">
            Day
          </span>
          <select
            value={day}
            onChange={(e) => setDay(Number(e.target.value))}
            className="min-h-11 border border-line bg-coal px-3 py-2 font-mono text-xs text-bone focus:border-gold"
            aria-label="Day of the month"
          >
            {Array.from({ length: DAYS_IN_MONTH[month - 1] }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>
        {!isToday && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setMonth(now.getMonth() + 1);
              setDay(now.getDate());
            }}
          >
            Back to today
          </Button>
        )}
        <span className="poster-title pb-1 text-3xl text-bone">
          {dateLabel(month, day)}
          {isToday && <span className="text-crimson"> · today</span>}
        </span>
      </div>

      {exact.length > 0 ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {exact.map((e, i) => (
            <EventCard key={`${e.kind}-${e.year}-${e.title}-${i}`} event={e} onSelect={onSelect} />
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <p className="max-w-3xl text-[15px] leading-relaxed text-bone/85">
            The record holds nothing dated exactly {dateLabel(month, day)}. The nearest days it
            does hold are these:
          </p>
          {nearby.map((nd) => (
            <section key={`${nd.month}-${nd.day}`} className="mt-8" aria-label={dateLabel(nd.month, nd.day)}>
              <h2 className="poster-title text-2xl text-gold">
                {dateLabel(nd.month, nd.day)}
                <span className="ml-3 font-mono text-[11px] uppercase tracking-widest text-faded">
                  {nd.distance} {nd.distance === 1 ? "day" : "days"} away
                </span>
              </h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {nd.events.map((e, i) => (
                  <EventCard
                    key={`${e.kind}-${e.year}-${e.title}-${i}`}
                    event={e}
                    onSelect={onSelect}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

/* The compact home band: today's dated entries, or the nearest day
   that has any, with the door into the full calendar. Rendered by
   HomeDaily, so it rides the detail chunk with the rest of the
   day's features. */
export function OnThisDayBand({
  onSelect,
  onOpen,
}: {
  onSelect: (f: Fighter) => void;
  onOpen: () => void;
}) {
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();
  const exact = eventsOn(month, day);
  const shown = exact.length
    ? { label: `On this day, ${dateLabel(month, day)}`, events: exact.slice(0, 2), exact: true }
    : (() => {
        const nd = nearestDays(month, day, 1)[0];
        return nd
          ? {
              label: `Nearest the record gets to today: ${dateLabel(nd.month, nd.day)}`,
              events: nd.events.slice(0, 2),
              exact: false,
            }
          : null;
      })();

  if (!shown) return null;
  return (
    <section className="poster-frame bg-card p-5 md:p-6" aria-label="On this day in boxing">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-crimson">
          On this day
        </h2>
        <button
          onClick={onOpen}
          className="inline-flex min-h-11 items-center font-mono text-[11px] uppercase tracking-widest text-gold transition-colors duration-fast hover:text-goldbright"
        >
          Open the calendar
        </button>
      </div>
      <div className="poster-title mt-1 text-2xl text-bone">{shown.label}</div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {shown.events.map((e, i) => {
          const fighter = e.fighterName ? byName(e.fighterName) : undefined;
          return (
            <div key={`${e.kind}-${e.year}-${e.title}-${i}`} className="border border-line bg-coal p-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-crimson">
                  {KIND_LABEL[e.kind]}
                </span>
                <span className="poster-title text-xl text-gold">{e.year}</span>
              </div>
              <div className="mt-1 font-semibold text-bone">{e.title}</div>
              <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-bone/85">{e.text}</p>
              {fighter && (
                <button
                  onClick={() => onSelect(fighter)}
                  className="mt-2 font-mono text-[11px] uppercase tracking-wider text-gold transition-colors duration-fast hover:text-goldbright"
                >
                  {fighter.name} profile
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
