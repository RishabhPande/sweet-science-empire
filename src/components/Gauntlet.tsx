import { useMemo, useState } from "react";
import { Fighter, byName } from "../lib/derived";
import { GauntletQuestion, buildRound, dailySeed } from "../lib/gauntlet";
import Button from "./ui/Button";
import Card from "./ui/Card";
import ViewHeader from "./ui/ViewHeader";

/* The Gauntlet (v17): ten questions drawn from the atlas's own
   record. Two ways in: the daily challenge, seeded by the calendar
   so every visitor faces the same ten questions that day, and free
   play, seeded fresh each round. Best score and best streak live in
   localStorage on this device only. Every answer explains itself
   and links to the fighter profile the question came from. */

const STORE_KEY = "sse.gauntlet.v1";

interface GauntletStore {
  bestScore: number;
  bestStreak: number;
  daily: Record<string, number>;
}

function loadStore(): GauntletStore {
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GauntletStore>;
      return {
        bestScore: parsed.bestScore ?? 0,
        bestStreak: parsed.bestStreak ?? 0,
        daily: parsed.daily ?? {},
      };
    }
  } catch {
    /* storage unavailable: play on without a record */
  }
  return { bestScore: 0, bestStreak: 0, daily: {} };
}

function saveStore(s: GauntletStore) {
  try {
    window.localStorage.setItem(STORE_KEY, JSON.stringify(s));
  } catch {
    /* private mode and friends: the round still counts on screen */
  }
}

type Phase = "menu" | "playing" | "done";
type Mode = "daily" | "free";

const todayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const todayLabel = (d: Date) =>
  d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

function verdict(score: number): string {
  if (score === 10) return "A perfect card. The old-timers at ringside are nodding along.";
  if (score >= 8) return "Championship form. You know this record cold.";
  if (score >= 6) return "A solid contender's card. The misses are all in the explanations.";
  if (score >= 4) return "A learning fight. Every miss came with the story behind it.";
  return "Everyone starts somewhere. The record book is one tab over.";
}

export default function Gauntlet({ onSelect }: { onSelect: (f: Fighter) => void }) {
  const [phase, setPhase] = useState<Phase>("menu");
  const [mode, setMode] = useState<Mode>("free");
  const [seed, setSeed] = useState(1);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [roundBestStreak, setRoundBestStreak] = useState(0);
  const [store, setStore] = useState<GauntletStore>(loadStore);

  const questions: GauntletQuestion[] = useMemo(
    () => (phase === "menu" ? [] : buildRound(seed, 10)),
    [phase, seed]
  );
  const question = questions[index];
  const today = new Date();
  const dailyScore = store.daily[todayKey(today)];

  const start = (m: Mode) => {
    setMode(m);
    setSeed(m === "daily" ? dailySeed(new Date()) : (Date.now() % 2147483646) + 1);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setRoundBestStreak(0);
    setPhase("playing");
  };

  const answer = (i: number) => {
    if (picked !== null || !question) return;
    setPicked(i);
    if (i === question.answerIndex) {
      const nextStreak = streak + 1;
      setScore((s) => s + 1);
      setStreak(nextStreak);
      setRoundBestStreak((b) => Math.max(b, nextStreak));
    } else {
      setStreak(0);
    }
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setStore((prev) => {
        const updated: GauntletStore = {
          bestScore: Math.max(prev.bestScore, score),
          bestStreak: Math.max(prev.bestStreak, roundBestStreak),
          daily:
            mode === "daily"
              ? {
                  ...prev.daily,
                  [todayKey(new Date())]: Math.max(prev.daily[todayKey(new Date())] ?? 0, score),
                }
              : prev.daily,
        };
        saveStore(updated);
        return updated;
      });
      setPhase("done");
    } else {
      setIndex((i) => i + 1);
      setPicked(null);
    }
  };

  const subject = question ? byName(question.fighterName) : undefined;

  return (
    <div>
      <ViewHeader
        eyebrow="Play"
        title="The Gauntlet"
        intro="Ten questions, all of them drawn from this atlas's own record: the roster, the quote pages, the fun facts, the career timelines and the legendary fights. No trivia is invented, every answer explains itself, and every explanation opens the profile it came from. Plausible wrong answers come from the same division and era, so guessing by vibe will only get you so far."
      />

      {phase === "menu" && (
        <div>
          <div className="grid gap-4 md:grid-cols-2">
            <Card frame className="p-6">
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-crimson">
                Daily challenge
              </div>
              <h2 className="poster-title mt-2 text-3xl text-bone">{todayLabel(today)}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-bone/85">
                The same ten questions for every visitor today, seeded by the date. Come back
                tomorrow for a fresh ten.
              </p>
              {dailyScore !== undefined ? (
                <p className="tnum mt-3 font-mono text-xs uppercase tracking-wider text-gold">
                  Today's score on this device: {dailyScore} of 10
                </p>
              ) : (
                <p className="mt-3 font-mono text-xs uppercase tracking-wider text-faded">
                  Not played yet today
                </p>
              )}
              <Button variant="primary" onClick={() => start("daily")} className="mt-4">
                {dailyScore !== undefined ? "Play it again" : "Take today's ten"}
              </Button>
            </Card>

            <Card frame className="p-6">
              <div className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-crimson">
                Free play
              </div>
              <h2 className="poster-title mt-2 text-3xl text-bone">A fresh ten, any time</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-bone/85">
                A new round generated on the spot from the same record. No clock, no stakes, just
                the streak to protect.
              </p>
              <p className="mt-3 font-mono text-xs uppercase tracking-wider text-faded">
                Endless rounds, one record book
              </p>
              <Button variant="primary" onClick={() => start("free")} className="mt-4">
                Start a round
              </Button>
            </Card>
          </div>

          <Card className="mt-4 p-5">
            <h2 className="poster-title text-xl text-gold">Your record on this device</h2>
            <div className="mt-3 flex flex-wrap gap-x-10 gap-y-3">
              <div>
                <div className="tnum poster-title text-4xl text-bone">{store.bestScore}<span className="text-faded">/10</span></div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-faded">Best round</div>
              </div>
              <div>
                <div className="tnum poster-title text-4xl text-bone">{store.bestStreak}</div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-faded">Best streak</div>
              </div>
              <div>
                <div className="tnum poster-title text-4xl text-bone">{Object.keys(store.daily).length}</div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-widest text-faded">Daily challenges played</div>
              </div>
            </div>
            <p className="mt-3 font-mono text-[10px] leading-relaxed tracking-wider text-faded">
              Stored only in this browser. Clear the browser data and the record starts over, like a
              young prospect.
            </p>
          </Card>
        </div>
      )}

      {phase === "playing" && question && (
        <div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-widest text-faded">
            <span>
              {mode === "daily" ? "Daily challenge" : "Free play"} · Question{" "}
              <span className="tnum text-gold">{index + 1}</span> of{" "}
              <span className="tnum">{questions.length}</span>
            </span>
            <span>
              Score <span className="tnum text-gold">{score}</span>
            </span>
            <span>
              Streak <span className="tnum text-gold">{streak}</span>
            </span>
            <span className="ml-auto hidden gap-1 sm:flex" aria-hidden>
              {questions.map((_, i) => (
                <span
                  key={i}
                  className={`h-2 w-6 ${
                    i < index ? "bg-gold" : i === index ? "bg-crimson" : "bg-track"
                  }`}
                />
              ))}
            </span>
          </div>

          <section key={index} className="poster-frame fact-swap mt-4 bg-card p-6 md:p-8" aria-live="polite">
            <div className="font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-crimson">
              {question.kind}
            </div>
            <h2 className="mt-3 text-xl font-semibold leading-relaxed text-bone md:text-2xl">
              {question.prompt}
            </h2>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {question.options.map((opt, i) => {
                const isAnswer = i === question.answerIndex;
                const isPicked = i === picked;
                const revealed = picked !== null;
                return (
                  <button
                    key={`${index}-${i}`}
                    onClick={() => answer(i)}
                    disabled={revealed}
                    aria-pressed={isPicked}
                    className={`min-h-11 border p-4 text-left transition duration-base ${
                      revealed && isAnswer
                        ? "border-gold bg-gold/15 text-bone"
                        : revealed && isPicked
                          ? "border-crimson bg-crimson/10 text-bone"
                          : revealed
                            ? "border-line text-faded"
                            : "border-line bg-coal text-bone hover:-translate-y-0.5 hover:border-gold/60"
                    }`}
                  >
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold">{opt}</span>
                      {revealed && isAnswer && (
                        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-gold">
                          Correct
                        </span>
                      )}
                      {revealed && isPicked && !isAnswer && (
                        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-blood">
                          Your pick
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="fact-swap mt-6 border-t border-line pt-5">
                <p className="text-[15px] leading-relaxed text-bone/90">{question.explanation}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {subject && (
                    <Button size="sm" variant="secondary" onClick={() => onSelect(subject)}>
                      Open the profile: {subject.name}
                    </Button>
                  )}
                  <Button size="sm" variant="primary" onClick={next}>
                    {index + 1 >= questions.length ? "See the scorecard" : "Next question"}
                  </Button>
                </div>
              </div>
            )}
          </section>

          <button
            onClick={() => setPhase("menu")}
            className="mt-4 inline-flex min-h-11 items-center font-mono text-[11px] uppercase tracking-widest text-faded transition-colors duration-fast hover:text-gold"
          >
            Abandon the round
          </button>
        </div>
      )}

      {phase === "done" && (
        <Card frame className="p-6 text-center md:p-10">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-crimson">
            {mode === "daily" ? "Daily challenge complete" : "Free play complete"}
          </div>
          <div className="tnum poster-title mt-3 text-7xl text-bone md:text-8xl">
            {score}<span className="text-faded">/10</span>
          </div>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-bone/85">{verdict(score)}</p>
          <p className="tnum mt-3 font-mono text-xs uppercase tracking-wider text-faded">
            Best streak this round: {roundBestStreak} · Best round on this device: {store.bestScore}/10 ·
            Best streak: {store.bestStreak}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button variant="primary" onClick={() => start(mode)}>
              {mode === "daily" ? "Run the daily ten again" : "Another ten"}
            </Button>
            {mode === "daily" && (
              <Button variant="secondary" onClick={() => start("free")}>
                Switch to free play
              </Button>
            )}
            <Button variant="ghost" onClick={() => setPhase("menu")}>
              Back to the menu
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
