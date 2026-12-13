"use client";

import { useId, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import Button from "@/components/ui/Button";
import { freshSeed, hashSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import { formatScore, type GameProps } from "../kit/types";
import { ANALOGIES, ARTICLES, CLUSTERS, PICKS, PLACEMENTS, QUERY, type Point } from "./config";
import {
  MAX_SCORE,
  NEAREST,
  placementPoints,
  placementScore,
  ROUND_MAX,
  searchScore,
  shifted,
} from "./logic";

const ROUND_TITLES = ["Place the words", "Search by meaning", "Do maths with words"];
const STEP = 4;
const clamp = (v: number) => Math.min(97, Math.max(3, v));
const at = ({ x, y }: Point) => ({ left: `${x}%`, top: `${y}%` });

/** A square map with things placed on it by percentage. */
function Map2D({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div role="img" aria-label={label} className="relative mx-auto aspect-square w-full max-w-md rounded-card border border-line bg-mist">
      {children}
    </div>
  );
}

/** A dot with a label under it (or over it), with the dot centred on a map position. */
function Pin({
  point,
  text,
  dot = "bg-line-strong",
  shape = "rounded-full",
  strong = false,
  above = false,
}: {
  point: Point;
  text?: string;
  dot?: string;
  /** Tailwind classes for the dot's outline, for when its color carries meaning. */
  shape?: string;
  strong?: boolean;
  above?: boolean;
}) {
  return (
    <span
      className={`pointer-events-none absolute flex -translate-x-1/2 items-center ${above ? "-translate-y-full flex-col-reverse" : "flex-col"}`}
      style={{ ...at(point), marginTop: above ? "0.3rem" : "-0.3rem" }}
    >
      <span className={`block size-2.5 ${shape} ${dot}`} />
      {text && (
        <span className={`block text-center text-[11px] leading-tight whitespace-nowrap sm:text-xs ${strong ? "font-bold text-ink" : "text-soft"}`}>
          {text}
        </span>
      )}
    </span>
  );
}

export default function EmbeddingGalaxy({ onComplete }: GameProps) {
  const [seed] = useState(freshSeed);
  const [scores, setScores] = useState<number[]>([]);
  const [round, setRound] = useState(0);

  const record = (score: number) => setScores((all) => [...all, score]);
  const next = () => {
    if (round === ROUND_TITLES.length - 1) onComplete({ score: scores.reduce((a, b) => a + b, 0), max: MAX_SCORE });
    else setRound((r) => r + 1);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={scores.map((s) => s / ROUND_MAX)} total={ROUND_TITLES.length} />
        <p className="text-right text-sm text-soft">
          {ROUND_TITLES[round]} · <span className="font-semibold">Illustrative map</span>
        </p>
      </div>
      {round === 0 && <Placing onScored={record} onNext={next} />}
      {round === 1 && <Search seed={seed} onScored={record} onNext={next} />}
      {round === 2 && <Arithmetic seed={seed} onScored={record} onNext={next} />}
    </div>
  );
}

interface RoundProps {
  onScored: (score: number) => void;
  onNext: () => void;
}

function Placing({ onScored, onNext }: RoundProps) {
  const helpId = useId();
  const [placed, setPlaced] = useState<Point[]>([]);
  const [cursor, setCursor] = useState<Point>({ x: 50, y: 50 });
  const word = PLACEMENTS[placed.length];

  const place = (point: Point) => {
    if (!word) return;
    const next = [...placed, point];
    setPlaced(next);
    setCursor({ x: 50, y: 50 });
    if (next.length === PLACEMENTS.length) onScored(placementScore(next.map((p, i) => placementPoints(p, PLACEMENTS[i]))));
  };

  const click = (e: MouseEvent<HTMLDivElement>) => {
    // A keyboard "click" has no position: the cursor keys handle that.
    if (e.detail === 0) return;
    const box = e.currentTarget.getBoundingClientRect();
    place({ x: clamp(((e.clientX - box.left) / box.width) * 100), y: clamp(((e.clientY - box.top) / box.height) * 100) });
  };

  const keys = (e: KeyboardEvent) => {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-STEP, 0],
      ArrowRight: [STEP, 0],
      ArrowUp: [0, -STEP],
      ArrowDown: [0, STEP],
    };
    if (moves[e.key]) {
      e.preventDefault();
      const [dx, dy] = moves[e.key];
      setCursor((c) => ({ x: clamp(c.x + dx), y: clamp(c.y + dy) }));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      place(cursor);
    }
  };

  const points = word ? [] : placed.map((p, i) => placementPoints(p, PLACEMENTS[i]));

  return (
    <>
      <p className="font-semibold" role="status">
        {word ? (
          <>
            Where does <mark className="rounded bg-intermediate-light px-1.5">{word.text}</mark> belong? ({placed.length + 1} of{" "}
            {PLACEMENTS.length})
          </>
        ) : (
          `All placed: ${formatScore(placementScore(points))} of ${ROUND_MAX} points.`
        )}
      </p>
      <p id={helpId} className="-mt-2 text-sm text-soft">
        Tap the map where the word should go. With a keyboard, focus the map, move with the arrow keys and press Enter.
      </p>

      <div
        tabIndex={word ? 0 : -1}
        role="application"
        aria-label={word ? `Map. Place ${word.text}.` : "Map with your words and their true positions."}
        aria-describedby={helpId}
        onClick={click}
        onKeyDown={keys}
        className={`group relative mx-auto aspect-square w-full max-w-md touch-manipulation rounded-card border border-line bg-mist ${word ? "cursor-crosshair" : ""}`}
      >
        {CLUSTERS.map((cluster) => (
          <span key={cluster.name}>
            <span
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-center text-xs font-bold whitespace-nowrap text-advanced-ink sm:text-sm"
              style={at(cluster)}
            >
              {cluster.name}
            </span>
            {cluster.words.map((w) => (
              <Pin key={w.text} point={w} text={w.text} />
            ))}
          </span>
        ))}
        {word
          ? placed.map((p, i) => <Pin key={i} point={p} text={PLACEMENTS[i].text} dot="bg-intermediate-dark" strong />)
          : placed.map((p, i) => (
              <span key={i}>
                <Pin
                  point={p}
                  dot={points[i] === 1 ? "bg-brand-ink" : points[i] > 0 ? "bg-intermediate-dark" : "bg-[#c23b46]"}
                  shape={points[i] === 1 ? "rounded-full" : points[i] > 0 ? "rotate-45" : ""}
                />
                <Pin point={PLACEMENTS[i]} text={PLACEMENTS[i].text} dot="bg-ink" strong />
              </span>
            ))}
        {word && (
          <span
            aria-hidden
            className="pointer-events-none absolute hidden size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink group-focus-visible:block"
            style={at(cursor)}
          />
        )}
      </div>

      {!word && (
        <>
          <Feedback tone={placementScore(points) >= 2 ? "good" : "info"} title="Meaning became position">
            Black dots show where each word sits. Your guesses are green circles (close), orange diamonds (near) or red squares
            (far). A model places words
            by how they are used, so “puppy” lands among the animals even though it shares no letters with “dog”.
          </Feedback>
          <Button data-focus-next className="self-start" onClick={onNext}>
            Next round
          </Button>
        </>
      )}
    </>
  );
}

function Search({ seed, onScored, onNext }: RoundProps & { seed: number }) {
  const [order] = useState(() => shuffle(ARTICLES, seededRandom(seed)));
  const [picked, setPicked] = useState<string[]>([]);
  const [done, setDone] = useState(false);

  const toggle = (text: string) => {
    if (done) return;
    setPicked((p) => (p.includes(text) ? p.filter((t) => t !== text) : p.length < PICKS ? [...p, text] : p));
  };

  return (
    <>
      <p className="font-semibold">
        A user searches the help centre for <mark className="rounded bg-intermediate-light px-1.5">{QUERY.text}</mark> Pick the{" "}
        {PICKS} articles an embedding search should rank highest.
      </p>
      <div role="group" aria-label="Help articles" className="grid gap-2 sm:grid-cols-2">
        {order.map((article) => {
          const chosen = picked.includes(article.text);
          const relevant = NEAREST.includes(article.text);
          return (
            <GameButton
              key={article.text}
              state={!done ? (chosen ? "selected" : "idle") : relevant ? "correct" : chosen ? "wrong" : "dim"}
              aria-pressed={chosen}
              aria-disabled={done}
              className="justify-start text-left"
              onClick={() => toggle(article.text)}
            >
              {article.text}
            </GameButton>
          );
        })}
      </div>

      {!done ? (
        <Button
          className="self-start"
          disabled={picked.length !== PICKS}
          onClick={() => {
            setDone(true);
            onScored(searchScore(picked));
          }}
        >
          Search ({picked.length} of {PICKS} picked)
        </Button>
      ) : (
        <>
          <Map2D label={`Map of the search. The query sits next to: ${NEAREST.join(", ")}. The other articles are far away.`}>
            <Pin point={QUERY} text="your question" dot="bg-intermediate-dark" strong />
            {ARTICLES.map((a) => (
              <Pin
                key={a.text}
                point={a}
                text={a.short}
                above={a.y < QUERY.y}
                dot={NEAREST.includes(a.text) ? "bg-brand-dark" : "bg-line-strong"}
              />
            ))}
          </Map2D>
          <div>
            <Feedback tone={searchScore(picked) === PICKS ? "good" : "info"} title={`${searchScore(picked)} of ${PICKS} points`}>
              The nearest articles mean the same thing, though they barely share a word with the question. “Factory-reset your
              router” shares the word “reset” and is still far away. Keyword search would have been fooled.
            </Feedback>
          </div>
          <Button data-focus-next className="self-start" onClick={onNext}>
            Next round
          </Button>
        </>
      )}
    </>
  );
}

function Arithmetic({ seed, onScored, onNext }: RoundProps & { seed: number }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const item = ANALOGIES[index];
  const { from, to, start, answer } = item;
  const end = shifted(from, to, start);
  const last = index === ANALOGIES.length - 1;
  const right = picked === answer.text;

  return (
    <>
      <p className="font-semibold">
        <span className="font-mono">
          {to.text} − {from.text} + {start.text} ≈ ?
        </span>{" "}
        <span className="block text-sm font-normal text-soft">
          ({index + 1} of {ANALOGIES.length})
        </span>
      </p>
      <Map2D
        label={`An arrow goes from ${from.text} to ${to.text}. The same arrow starting at ${start.text} points to ${picked ? answer.text : "a mystery word"}.`}
      >
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
          <defs>
            <marker id="galaxy-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto">
              <path d="M0 0L10 5L0 10z" className="fill-ink" />
            </marker>
          </defs>
          <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} className="stroke-ink" strokeWidth="0.8" markerEnd="url(#galaxy-arrow)" />
          <line
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            className="stroke-ink"
            strokeWidth="0.8"
            strokeDasharray="2 2"
            markerEnd="url(#galaxy-arrow)"
          />
        </svg>
        <Pin point={from} text={from.text} dot="bg-advanced-dark" strong />
        <Pin point={to} text={to.text} dot="bg-advanced-dark" strong above />
        <Pin point={start} text={start.text} dot="bg-intermediate-dark" strong />
        <Pin point={end} text={picked ? answer.text : "?"} dot={picked ? "bg-brand-dark" : "bg-line-strong"} strong above />
      </Map2D>

      <div role="group" aria-label="Pick the closest word" className="grid grid-cols-2 gap-2">
        {shuffle(item.options, seededRandom(seed ^ hashSeed(start.text))).map((option) => (
          <GameButton
            key={option}
            state={picked === null ? "idle" : option === answer.text ? "correct" : option === picked ? "wrong" : "dim"}
            aria-disabled={picked !== null}
            onClick={() => {
              if (picked !== null) return;
              setPicked(option);
              const total = correct + (option === answer.text ? 1 : 0);
              setCorrect(total);
              if (last) onScored(total);
            }}
          >
            {option}
          </GameButton>
        ))}
      </div>

      {picked !== null && (
        <>
          <div>
            <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : `It lands near “${answer.text}”.`}>
              {item.note}
              {last && " Real embeddings only do this approximately, so treat it as intuition rather than a rule."}
            </Feedback>
          </div>
          <Button
            data-focus-next
            className="self-start"
            onClick={() => {
              if (last) onNext();
              else {
                setIndex((i) => i + 1);
                setPicked(null);
              }
            }}
          >
            {last ? "See your result" : "Next one"}
          </Button>
        </>
      )}
    </>
  );
}
