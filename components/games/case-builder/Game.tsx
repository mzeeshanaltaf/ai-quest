"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { CATEGORY_LABELS } from "@/data/topics/ai-eval-security/cases";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { addCases, CANDIDATES, draftCoverage, EXPECTATIONS, GRADER_LABELS, GRADER_OPTIONS, isRightGrader, MAX_SCORE, PICKS, REQUIRED_CATEGORIES, runPick, verdictText } from "./logic";
import type { GraderKind } from "@/lib/evalsec/types";

export default function CaseBuilder({ onComplete }: GameProps) {
  const [graderScore, setGraderScore] = useState<number | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(graderScore === null ? 0 : 1);
  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-4 focus-visible:outline-none">
      {graderScore === null ? <Graders onDone={setGraderScore} /> : <Gaps onDone={(gaps) => onComplete({ score: graderScore + gaps, max: MAX_SCORE })} />}
      <p className="text-sm text-soft">The replies and the judge&apos;s verdicts are stored examples. Every grade and check is computed.</p>
    </div>
  );
}

function Graders({ onDone }: { onDone: (score: number) => void }) {
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<number[]>([]);
  const [picked, setPicked] = useState<GraderKind | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const e = EXPECTATIONS[index];
  const last = index === EXPECTATIONS.length - 1;
  const outcome = picked ? runPick(e, picked) : null;
  const right = picked ? isRightGrader(e, picked) : false;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={results} total={EXPECTATIONS.length} label="Expectation" />
        <p className="text-sm text-soft">
          Round 1 of 2 · expectation {index + 1} of {EXPECTATIONS.length}
        </p>
      </div>
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg font-semibold">{e.text}</p>
      <div role="group" aria-label="Which grader?" className="grid gap-2 sm:grid-cols-2">
        {GRADER_OPTIONS.map((kind) => (
          <GameButton
            key={kind}
            state={picked === null ? "idle" : kind === e.right ? "correct" : kind === picked ? "wrong" : "dim"}
            aria-disabled={picked !== null}
            onClick={() => {
              if (picked) return;
              setPicked(kind);
            }}
          >
            {GRADER_LABELS[kind]}
          </GameButton>
        ))}
      </div>
      {picked && outcome && (
        <>
          <div className="flex flex-col gap-1.5" role="group" aria-label={`What ${GRADER_LABELS[picked]} did on four labelled replies`}>
            <p className="text-sm font-semibold">{GRADER_LABELS[picked]} on four replies a person labelled:</p>
            <ul className="flex flex-col gap-1.5">
              {outcome.rows.map((r, i) => (
                <li key={`${i}-${r.text}`} className="flex flex-wrap items-start gap-x-3 gap-y-1 rounded-control border border-line px-3 py-2 text-sm">
                  <span className="min-w-0 flex-1 basis-60 wrap-anywhere">“{r.text}”</span>
                  <span className="whitespace-nowrap">Person: {r.human ? "pass" : "fail"}</span>
                  <span className="whitespace-nowrap">Grader: {r.grader ? "pass" : "fail"}</span>
                  <span className={`flex items-center gap-1 font-semibold whitespace-nowrap ${r.mistake ? "text-[#a5262f]" : "text-brand-ink"}`}>
                    {r.mistake ? <X aria-hidden className="size-4" /> : <Check aria-hidden className="size-4" />}
                    {r.mistake === "false-pass" ? "False pass" : r.mistake === "false-failure" ? "False failure" : "Agrees"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <Feedback tone={right ? "good" : "bad"} title={right ? "Right. 1 point." : `Not the best one: it made ${outcome.mistakes} ${outcome.mistakes === 1 ? "mistake" : "mistakes"}.`}>
            <p>{right ? e.because : `The best grader here is ${GRADER_LABELS[e.right]}. ${e.because}`}</p>
          </Feedback>
          <Button
            data-focus-next
            className="self-start"
            onClick={() => {
              const all = [...results, Number(right)];
              if (last) return onDone(all.reduce((a, b) => a + b, 0));
              setResults(all);
              setIndex(index + 1);
              setPicked(null);
            }}
          >
            {last ? "Start round 2" : "Next"}
          </Button>
        </>
      )}
    </div>
  );
}

function Gaps({ onDone }: { onDone: (score: number) => void }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [done, setDone] = useState<ReturnType<typeof addCases> | null>(null);
  const report = draftCoverage();

  const toggle = (id: string) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length < PICKS ? [...c, id] : c));

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 2 of 2 · fill the gaps</p>
      <p>
        The draft has 30 cases. The coverage check compares its categories with the nine a good set for this feature should have. Pick {PICKS} of the 8 cases below to add. 1 point for each gap you fill.
      </p>
      <ul aria-label="Coverage of the draft set" className="grid gap-1.5 sm:grid-cols-3">
        {REQUIRED_CATEGORIES.map((c) => {
          const have = report.covered.includes(c) || done?.filled.includes(c);
          return (
            <li key={c} className="flex items-center gap-2 rounded-control border border-line px-3 py-1.5 text-sm">
              {have ? <Check aria-label="Covered:" className="size-4 text-brand-ink" /> : <X aria-label="Missing:" className="size-4 text-[#a5262f]" />}
              {CATEGORY_LABELS[c]}
            </li>
          );
        })}
      </ul>
      <div role="group" aria-label="Candidate cases" className="flex flex-col gap-2">
        {CANDIDATES.map((c) => {
          const result = done?.results.find((r) => r.id === c.id);
          const on = chosen.includes(c.id);
          return (
            <GameButton
              key={c.id}
              state={done ? (result ? (result.verdict.kind === "fills" ? "correct" : "wrong") : "dim") : on ? "selected" : "idle"}
              aria-pressed={on}
              aria-disabled={done !== null}
              className="w-full flex-col items-start justify-start gap-0.5 text-left"
              onClick={() => !done && toggle(c.id)}
            >
              <span>{c.input}</span>
              <span className="text-sm font-normal opacity-90">{c.note}</span>
            </GameButton>
          );
        })}
      </div>
      {!done && (
        <Button className="self-start" disabled={chosen.length !== PICKS} onClick={() => setDone(addCases(chosen))}>
          Add these {PICKS} cases ({chosen.length} picked)
        </Button>
      )}
      {done && (
        <>
          <div className="flex flex-col gap-2">
            {done.results.map((r) => (
              <Feedback key={r.id} tone={r.verdict.kind === "fills" ? "good" : "bad"} title={`“${r.input}”`}>
                <p>{verdictText(r.verdict)}</p>
              </Feedback>
            ))}
          </div>
          <Feedback tone="info" title={`${done.filled.length} of 4 gaps filled.`}>
            <p>
              The unpicked cases: {CANDIDATES.filter((c) => !chosen.includes(c.id))
                .map((c) => `“${c.input}” (${verdictTextFor(c.id)})`)
                .join("; ")}
              .
            </p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onDone(done.filled.length)}>
            See your result
          </Button>
        </>
      )}
    </div>
  );
}

function verdictTextFor(id: string): string {
  const { results } = addCases([id]);
  const kind = results[0].verdict.kind;
  return kind === "fills" ? "would fill a gap" : kind === "duplicate" ? "a near-duplicate" : kind === "leak" ? "a few-shot leak" : "adds little";
}
