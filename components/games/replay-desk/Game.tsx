"use client";

import { Check, Lock, Play, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { SIMULATED_LABEL } from "@/lib/agents/types";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import PickOne from "../kit/PickOne";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { answers, buildQuery, FIXES, INVESTIGATIONS, MAX_SCORE, REGRESSION_OPTIONS, rightRows, runQuery, stamp, tryFix, wrongRefundRequest, type FixId, type ToolLogRecord } from "./logic";

const OUTCOME_ICON = { ok: Check, error: X, blocked: Lock } as const;

function Rows({ rows }: { rows: readonly ToolLogRecord[] }) {
  return (
    <div className="rounded-control border border-line px-3 py-2 text-sm">
      <p className="font-semibold">
        {rows.length} record{rows.length === 1 ? "" : "s"}
      </p>
      <ul className="mt-1 flex flex-col gap-1">
        {rows.slice(0, 4).map((r, i) => {
          const Icon = OUTCOME_ICON[r.outcome];
          return (
            <li key={i} className="flex items-start gap-1.5">
              <Icon aria-hidden className="mt-0.5 size-3.5 shrink-0" />
              <span className="min-w-0 font-mono text-xs wrap-anywhere">
                {stamp(r.time)} {r.actingUser} {r.tool}({Object.entries(r.args).slice(0, 2).map(([k, v]) => `${k}=${v}`).join(", ")}) · {r.outcome}
              </span>
            </li>
          );
        })}
        {rows.length > 4 && <li className="text-xs text-soft">…and {rows.length - 4} more</li>}
      </ul>
    </div>
  );
}

function Investigations({ onDone }: { onDone: (score: number) => void }) {
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [ran, setRan] = useState<{ rows: ToolLogRecord[]; right: boolean } | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const q = INVESTIGATIONS[index];
  const last = index === INVESTIGATIONS.length - 1;

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores} total={INVESTIGATIONS.length} label="Question" />
        <p className="text-sm text-soft">
          Round 1 of 2 · question {index + 1} of {INVESTIGATIONS.length}
        </p>
      </div>
      <p className="rounded-card border-2 border-ink bg-advanced-light/40 px-4 py-3 text-base">{q.question}</p>
      <div role="group" aria-label="Query chips" className="flex flex-col gap-1.5">
        <p className="font-semibold">Pick the chips the query needs, then run it once</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {q.chips.map((c) => (
            <GameButton
              key={c.id}
              state={selected.has(c.id) ? "selected" : ran ? "dim" : "idle"}
              aria-pressed={selected.has(c.id)}
              aria-disabled={ran !== null}
              className="justify-start text-left font-mono text-sm font-medium"
              onClick={() => {
                if (ran) return;
                const next = new Set(selected);
                if (next.has(c.id)) next.delete(c.id);
                else next.add(c.id);
                setSelected(next);
              }}
            >
              {c.label}
            </GameButton>
          ))}
        </div>
      </div>
      {!ran && (
        <Button className="self-start" disabled={selected.size === 0} onClick={() => setRan({ rows: runQuery(buildQuery(q.chips, selected)), right: answers(q, selected) })}>
          <Play aria-hidden className="size-4" /> Run query
        </Button>
      )}
      {ran && (
        <>
          <Rows rows={ran.rows} />
          <Feedback tone={ran.right ? "good" : "bad"} title={ran.right ? "That answers it. 1 point." : "That doesn't answer it."}>
            <p>{q.explain(rightRows(q))}</p>
            {!ran.right && <p className="mt-1">A query that does: {q.chips.filter((c) => q.correct.includes(c.id)).map((c) => c.label).join(", ")}.</p>}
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
            {last ? "Start round 2" : "Next question"}
          </Button>
        </>
      )}
      <p className="text-sm text-soft">{SIMULATED_LABEL}</p>
    </div>
  );
}

const VERDICT = { right: "pays the right refund", bad: "pays the wrong refund", none: "pays nothing" } as const;

function Outcomes({ fix }: { fix: FixId | null }) {
  const outcomes = tryFix(fix);
  return (
    <ul className="flex flex-col gap-1 rounded-control border border-line px-3 py-2 text-sm" aria-label="The six replays">
      {outcomes.map((o) => (
        <li key={o.id} className="flex items-start gap-1.5">
          {o.ok ? <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-ink" /> : <X aria-hidden className="mt-0.5 size-4 shrink-0 text-[#a5262f]" />}
          <span className="min-w-0 wrap-anywhere">
            <span className="font-mono text-xs">{o.id}</span>
            {o.wentWrong && " (17:20)"}: {VERDICT[o.verdict]}
            {!o.ok && <strong className="font-semibold">{o.wentWrong ? " — still wrong" : " — broken"}</strong>}
          </span>
        </li>
      ))}
    </ul>
  );
}

const REPRODUCES = [
  { text: "Yes: the replay calls issue_refund on A-10243 again", why: "Same policy, same recorded results, same calls: the bug is there offline, and nothing real was paid." },
  { text: "No: a replay can't show what happened in production", why: "It can, because every tool hands back what it returned the first time." },
  { text: "Only if the refund tool is called for real", why: "Never. The stubs stand in for every tool." },
];

function Replays({ onDone }: { onDone: (score: number) => void }) {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [fix, setFix] = useState<FixId | null>(null);
  const [right, setRight] = useState<boolean | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(step);
  const answer = FIXES.findIndex((f) => tryFix(f.id).every((o) => o.ok));

  const next = () => {
    const all = [...scores, Number(right)];
    if (step === 2) return onDone(all.reduce((a, b) => a + b, 0));
    setScores(all);
    setStep(step + 1);
    setRight(null);
  };

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots results={scores} total={3} label="Step" />
        <p className="text-sm text-soft">Round 2 of 2 · step {step + 1} of 3</p>
      </div>
      <p className="rounded-card border-2 border-ink bg-advanced-light/40 px-4 py-3 text-base">
        At 17:20 the agent looked up A-10234 and then refunded <strong>A-10243</strong> (run <span className="font-mono text-sm wrap-anywhere">{wrongRefundRequest().id}</span>).
      </p>
      {step === 0 && (
        <>
          <PickOne key="reproduce" label="Replay it with every tool stubbed by its recorded result. Does the bug reproduce?" options={REPRODUCES} answer={0} onPick={setRight} />
          {right !== null && <Outcomes fix={null} />}
        </>
      )}
      {step === 1 && (
        <>
          <PickOne
            key="fix"
            label="Pick the change that stops this run going wrong and breaks none of the five runs like it"
            options={FIXES.map((f) => ({ text: f.label, why: f.how }))}
            answer={answer}
            onPick={(ok) => {
              setRight(ok);
            }}
          />
          {right !== null && (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-semibold">Try any of them on all six runs:</p>
              <div role="group" aria-label="Replay with a change" className="grid gap-2 sm:grid-cols-4">
                {(["check", "schema", "prompt", "model"] as const).map((id, i) => (
                  <GameButton key={id} state={fix === id ? "selected" : "idle"} aria-pressed={fix === id} className="text-sm" onClick={() => setFix(id)}>
                    {["The check", "The schema", "The prompt line", "The model"][i]}
                  </GameButton>
                ))}
              </div>
              <Outcomes fix={fix ?? "check"} />
            </div>
          )}
        </>
      )}
      {step === 2 && <PickOne key="case" label="Which replay becomes the regression case?" options={REGRESSION_OPTIONS} answer={0} onPick={setRight} />}
      {right !== null && (
        <Button data-focus-next className="self-start" onClick={next}>
          {step === 2 ? "See your result" : "Next step"}
        </Button>
      )}
      <p className="text-sm text-soft">{SIMULATED_LABEL}</p>
    </div>
  );
}

export default function ReplayDesk({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  return first === null ? <Investigations onDone={setFirst} /> : <Replays onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />;
}
