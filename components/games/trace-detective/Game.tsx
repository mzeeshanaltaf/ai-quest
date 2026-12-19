"use client";

import { Stethoscope } from "lucide-react";
import { useState } from "react";
import { formatMs, SpanBar } from "@/components/anim/Waterfall";
import Button from "@/components/ui/Button";
import { SIMULATED_TRAFFIC_LABEL } from "@/lib/obs/types";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { BROKEN_CAUSE_LABEL, CAUSES, joinRounds, MAX_SCORE, readRounds, type JoinRound } from "./logic";

function ReadWaterfalls({ onDone }: { onDone: (score: number) => void }) {
  const [rounds] = useState(readRounds);
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const round = rounds[index];
  const right = picked === round.answer;
  const last = index === rounds.length - 1;
  const answerName = round.rows.find((r) => r.span.spanId === round.answer)!.span.name;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores} total={rounds.length} label="Question" />
        <p className="text-sm text-soft">
          Round 1 of 2 · question {index + 1} of {rounds.length}
        </p>
      </div>
      <div className="rounded-card border-2 border-ink bg-beginner-light/40 px-4 py-3">
        <p className="text-base">{round.trace.story}</p>
        <p className="mt-1 text-sm text-soft">Total {formatMs(round.total)}</p>
      </div>
      <div role="group" aria-label={round.question} className="flex flex-col gap-1.5">
        <p className="font-semibold">{round.question}</p>
        {round.rows.map((row) => (
          <GameButton
            key={row.span.spanId}
            state={picked === null ? "idle" : row.span.spanId === round.answer ? "correct" : row.span.spanId === picked ? "wrong" : "dim"}
            aria-disabled={picked !== null}
            className="w-full justify-start py-1.5 text-left font-normal"
            onClick={() => {
              if (picked !== null) return;
              setPicked(row.span.spanId);
            }}
          >
            <SpanBar row={row} showCritical={picked !== null && round.ask === "speed-up"} showSelf={picked !== null} />
          </GameButton>
        ))}
      </div>
      {picked !== null && (
        <>
          <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : `It's ${answerName}.`}>
            <p>{round.why}</p>
          </Feedback>
          <Button
            data-focus-next
            className="self-start"
            onClick={() => {
              const all = [...scores, Number(right)];
              if (last) return onDone(all.reduce((a, b) => a + b, 0));
              setScores(all);
              setIndex(index + 1);
              setPicked(null);
            }}
          >
            {last ? "Start round 2" : "Next question"}
          </Button>
        </>
      )}
      <p className="text-sm text-soft">{SIMULATED_TRAFFIC_LABEL}</p>
    </div>
  );
}

function Collected({ round }: { round: JoinRound }) {
  return (
    <div className="flex flex-col gap-2 rounded-card border-2 border-ink bg-beginner-light/40 px-4 py-3">
      <p className="text-base">{round.story}</p>
      <p className="text-sm font-semibold">
        {round.traces.length === 1 ? "One trace collected" : `${round.traces.length} traces collected`} around this request:
      </p>
      {round.traces.map((t) => (
        <div key={t.traceId} className="rounded-control border border-line bg-white px-3 py-2">
          <p className="font-mono text-xs text-soft wrap-anywhere">trace {t.traceId}</p>
          <ul className="mt-1 flex flex-col gap-0.5 text-sm">
            {t.spans.map((s) => (
              <li key={s.spanId} className="wrap-anywhere">
                <span className="font-mono">{s.name}</span>{" "}
                <span className="text-xs text-soft">
                  {s.resource.service} on {s.resource.host} · starts at {s.start} ms{s.parentSpanId === null ? " · no parent" : ""}
                  {s.links.length ? " · has a span link" : ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

const CAUSE_WHY: Record<(typeof CAUSES)[number], string> = {
  "no-traceparent": "Without the header, the agent service can't know the request's trace ID, so it starts a trace of its own.",
  "no-span-link": "A job runs later, in a trace of its own. Only a span link points back to the request that queued it.",
  "clock-skew": "The span is the API call's child by its parent ID; only its timestamp is off, because the other host's clock is.",
};

const roundTwo = (): PickRound[] =>
  joinRounds().map((round) => {
    const answer = CAUSES.indexOf(round.cause);
    const symptom = round.symptoms.map((s) => s.message).join(" ");
    return {
      id: round.id,
      prompt: <Collected round={round} />,
      question: "What broke this trace?",
      options: CAUSES.map((c) => ({ text: BROKEN_CAUSE_LABEL[c], why: CAUSE_WHY[c] })),
      answer,
      reveal: (
        <p className="flex items-start gap-2 text-sm">
          <Stethoscope aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span>What validation finds: {symptom}</span>
        </p>
      ),
    };
  });

export default function TraceDetective({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [two] = useState(roundTwo);
  return first === null ? (
    <ReadWaterfalls onDone={setFirst} />
  ) : (
    <PickRounds key="two" rounds={two} label="Trace" heading="Round 2 of 2" doneLabel="See your result" onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
  );
}
