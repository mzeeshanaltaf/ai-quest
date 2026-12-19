"use client";

import { Play } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { clock, toJson, type QueryResult } from "@/lib/obs/logs";
import { SIMULATED_TRAFFIC_LABEL } from "@/lib/obs/types";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { buildQuery, LINE_PROBLEM_LABEL, LINE_WHY, LINES, MAX_SCORE, problemOf, PROBLEMS, QUESTIONS, runOnDay } from "./logic";

const roundOne = (): PickRound[] =>
  LINES.map(({ id, line }) => {
    const problem = problemOf(line);
    return {
      id,
      prompt: (
        <pre className="overflow-x-auto rounded-control bg-ink px-3 py-2 font-mono text-xs whitespace-pre-wrap text-white wrap-anywhere">
          {line.kind === "text" ? line.text : toJson(line.record)}
        </pre>
      ),
      question: "What's wrong with this log line?",
      options: PROBLEMS.map((p) => ({ text: LINE_PROBLEM_LABEL[p], why: p === problem ? LINE_WHY[p] : "Not this one." })),
      answer: PROBLEMS.indexOf(problem),
    };
  });

function Result({ result }: { result: QueryResult }) {
  return (
    <div className="rounded-control border border-line px-3 py-2 text-sm">
      <p className="font-semibold">
        {result.count} row{result.count === 1 ? "" : "s"}
      </p>
      {result.groups.length > 0 ? (
        <ol className="mt-1 flex flex-col gap-0.5">
          {result.groups.slice(0, 3).map((g) => (
            <li key={g.key} className="wrap-anywhere">
              <span className="font-semibold">{g.count} ×</span> <span className="font-mono text-xs">{g.key}</span>
            </li>
          ))}
        </ol>
      ) : (
        <ul className="mt-1 flex flex-col gap-0.5">
          {result.rows.slice(0, 3).map((r, i) => (
            <li key={i} className="font-mono text-xs wrap-anywhere">
              {clock(r.time)} {r.level} {r.fields.tenant} {r.fields.route} status={String(r.fields.status ?? "")} error_type={String(r.fields.error_type ?? "")}
            </li>
          ))}
          {result.count > 3 && <li className="text-xs text-soft">…and {result.count - 3} more</li>}
        </ul>
      )}
    </div>
  );
}

function Queries({ onDone }: { onDone: (score: number) => void }) {
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [ran, setRan] = useState<{ result: QueryResult; right: boolean } | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const q = QUESTIONS[index];
  const last = index === QUESTIONS.length - 1;
  const correct = runOnDay(buildQuery(q.chips, new Set(q.correct)));

  const toggle = (id: string) => {
    if (ran) return;
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores} total={QUESTIONS.length} label="Query" />
        <p className="text-sm text-soft">
          Round 2 of 2 · query {index + 1} of {QUESTIONS.length}
        </p>
      </div>
      <p className="rounded-card border-2 border-ink bg-beginner-light/40 px-4 py-3 text-base">{q.question}</p>
      <div role="group" aria-label="Query chips" className="flex flex-col gap-1.5">
        <p className="font-semibold">Build the query: pick the chips it needs, then run it once</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {q.chips.map((c) => (
            <GameButton
              key={c.id}
              state={selected.has(c.id) ? "selected" : ran ? "dim" : "idle"}
              aria-pressed={selected.has(c.id)}
              aria-disabled={ran !== null}
              className="justify-start font-mono text-sm font-medium"
              onClick={() => toggle(c.id)}
            >
              {c.label}
            </GameButton>
          ))}
        </div>
      </div>
      {!ran && (
        <Button
          className="self-start"
          disabled={selected.size === 0}
          onClick={() => {
            const query = buildQuery(q.chips, selected);
            const result = runOnDay(query);
            setRan({ result, right: q.answers(result, query) });
          }}
        >
          <Play aria-hidden className="size-4" /> Run query
        </Button>
      )}
      {ran && (
        <>
          <Result result={ran.result} />
          <Feedback tone={ran.right ? "good" : "bad"} title={ran.right ? "That answers it. 1 point." : "That doesn't answer it."}>
            <p>{q.explain(correct)}</p>
            {!ran.right && <p className="mt-1">A query that does: {q.chips.filter((c) => q.correct.includes(c.id)).map((c) => c.label).join(", ")} ({correct.count} rows).</p>}
          </Feedback>
          <Button
            data-focus-next
            className="self-start"
            onClick={() => {
              const all = [...scores, Number(ran.right)];
              if (last) return onDone(all.reduce((a, b) => a + b, 0));
              setScores(all);
              setIndex(index + 1);
              setSelected(new Set());
              setRan(null);
            }}
          >
            {last ? "See your result" : "Next query"}
          </Button>
        </>
      )}
      <p className="text-sm text-soft">{SIMULATED_TRAFFIC_LABEL}</p>
    </div>
  );
}

export default function LogSleuth({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [one] = useState(roundOne);
  return first === null ? (
    <PickRounds key="one" rounds={one} label="Line" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
  ) : (
    <Queries onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
  );
}
