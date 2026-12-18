"use client";

import { Check, Info, Lock, RefreshCw, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { announce } from "@/lib/announce";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import PickOne from "../kit/PickOne";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import {
  BASELINE_LENGTH,
  candidateRounds,
  CHANGE_LABEL,
  compareGates,
  DECISION_OPTIONS,
  GATE_ITEMS,
  ILLUSTRATIVE_LABEL,
  MAX_SCORE,
  MODE_NAME,
  MODES,
  percent,
  roundOneScore,
  SUITES,
  type CandidateRound,
  type Choices,
} from "./logic";

const MODE_SHORT = {
  hard: "Hard gate",
  soft: "Soft gate",
  report: "Report only",
} as const;
const STATUS_ICON = {
  pass: Check,
  fail: Lock,
  flaky: RefreshCw,
  reported: Info,
} as const;
const STATUS_TEXT = {
  pass: "passes",
  fail: "blocks",
  flaky: "flaky: rerun",
  reported: "reported only",
} as const;
const CHANGE_ICON = {
  fixed: Check,
  broken: X,
  flaky: RefreshCw,
  unchanged: Info,
} as const;

function SetGates({ onDone }: { onDone: (score: number) => void }) {
  const [choices, setChoices] = useState<Choices>({});
  const [applied, setApplied] = useState(false);
  const ready = GATE_ITEMS.every((i) => choices[i.id]);
  const score = roundOneScore(choices);
  const rows = applied ? compareGates(choices) : [];

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 1 of 2 · set the gates</p>
      <p>
        Four things are checked on every release. For each one, choose how it
        gates a release.
      </p>
      <div className="flex flex-col gap-3">
        {GATE_ITEMS.map((item) => (
          <fieldset
            key={item.id}
            className="rounded-card border border-line p-3"
          >
            <legend className="px-1 font-semibold">{item.label}</legend>
            <div className="mt-1 grid gap-2 sm:grid-cols-3">
              {MODES.map((m) => {
                const state = !applied
                  ? choices[item.id] === m
                    ? "selected"
                    : "idle"
                  : m === item.answer
                    ? "correct"
                    : choices[item.id] === m
                      ? "wrong"
                      : "dim";
                return (
                  <GameButton
                    key={m}
                    state={state}
                    aria-pressed={choices[item.id] === m}
                    aria-disabled={applied}
                    className="justify-start text-left"
                    onClick={() =>
                      !applied && setChoices({ ...choices, [item.id]: m })
                    }
                  >
                    {MODE_SHORT[m]}
                  </GameButton>
                );
              })}
            </div>
            {applied && (
              <p className="mt-2 text-sm">
                {choices[item.id] === item.answer
                  ? "Right. "
                  : `The better choice is: ${MODE_SHORT[item.answer].toLowerCase()}. `}
                {item.why}
              </p>
            )}
          </fieldset>
        ))}
      </div>
      {!applied && (
        <Button
          className="self-start"
          disabled={!ready}
          onClick={() => {
            setApplied(true);
            announce(
              `${score} of ${GATE_ITEMS.length} gates set as recommended.`,
            );
          }}
        >
          Apply my gates
        </Button>
      )}
      {applied && (
        <>
          <Feedback
            tone={score === GATE_ITEMS.length ? "good" : "info"}
            title={`${score} of ${GATE_ITEMS.length} points`}
          >
            <p>
              Here is what your gates would decide for the four releases in the
              next round, beside what the recommended gates decide.
            </p>
          </Feedback>
          <div className="overflow-x-auto rounded-control border border-line">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">
                Decisions with your gates and with the recommended ones
              </caption>
              <thead>
                <tr className="border-b border-line">
                  <th className="px-3 py-2">Release</th>
                  <th className="px-3 py-2">Your gates</th>
                  <th className="px-3 py-2">Recommended gates</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.release.id}
                    className="border-b border-line last:border-0"
                  >
                    <td className="px-3 py-2">{r.release.name}</td>
                    <td className="px-3 py-2 font-semibold">
                      {r.yours}{" "}
                      {r.yours !== r.recommended && (
                        <span className="font-normal text-soft">(differs)</span>
                      )}
                    </td>
                    <td className="px-3 py-2 font-semibold">{r.recommended}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Button
            data-focus-next
            className="self-start"
            onClick={() => onDone(score)}
          >
            Start round 2
          </Button>
        </>
      )}
      <p className="text-sm text-soft">{ILLUSTRATIVE_LABEL}</p>
    </div>
  );
}

function Diff({
  round,
  showGates,
}: {
  round: CandidateRound;
  showGates: boolean;
}) {
  const rows = round.decision.diffs.filter((d) => d.change !== "unchanged");
  return (
    <div className="flex flex-col gap-2 rounded-card border-2 border-ink bg-advanced-light/50 px-4 py-3 text-base">
      <p className="font-semibold">{round.release.name}</p>
      <p className="text-sm">{round.release.change}</p>
      <p className="text-sm">
        Average of all runs, all 54 cases:{" "}
        <strong>{percent(round.decision.averageBefore)}</strong> before,{" "}
        <strong>{percent(round.decision.averageAfter)}</strong> after. Average
        reply length: {BASELINE_LENGTH} → {round.release.length} words (reported
        only).
      </p>
      <p className="text-sm">
        {round.counts.fixed} fixed · {round.counts.broken} broken ·{" "}
        {round.counts.flaky} flaky
      </p>
      <div className="overflow-x-auto rounded-control border border-line bg-white">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Cases that changed</caption>
          <thead>
            <tr className="border-b border-line">
              <th className="px-3 py-1.5">Case</th>
              <th className="px-3 py-1.5">Suite</th>
              <th className="px-3 py-1.5">Runs before → after</th>
              <th className="px-3 py-1.5">Change</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((d) => {
              const Icon = CHANGE_ICON[d.change];
              return (
                <tr
                  key={d.def.id}
                  className="border-b border-line last:border-0"
                >
                  <td className="px-3 py-1.5">
                    <span className="font-mono">{d.def.id}</span>{" "}
                    <span className="text-soft">{d.def.label}</span>
                  </td>
                  <td className="px-3 py-1.5">
                    {SUITES.find((s) => s.id === d.def.suite)!.label}
                  </td>
                  <td className="px-3 py-1.5 font-mono">
                    {d.before} → {d.after}
                  </td>
                  <td className="px-3 py-1.5">
                    <span className="flex items-center gap-1 font-semibold">
                      <Icon aria-hidden className="size-4" />{" "}
                      {CHANGE_LABEL[d.change]}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {showGates && (
        <ul aria-label="The gates" className="flex flex-col gap-1 text-sm">
          {round.decision.gates.map((g) => {
            const Icon = STATUS_ICON[g.status];
            return (
              <li key={g.suite} className="flex items-start gap-2">
                <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>
                  {SUITES.find((s) => s.id === g.suite)?.label ?? g.suite} (
                  {MODE_NAME[g.mode].split(":")[0].toLowerCase()}):{" "}
                  <strong>{STATUS_TEXT[g.status]}</strong>
                  {g.reasons.length > 0 &&
                    ` — ${g.reasons.map((r) => r.text).join("; ")}`}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Candidates({ onDone }: { onDone: (score: number) => void }) {
  const [rounds] = useState(candidateRounds);
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const [cause, setCause] = useState<boolean | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(index);
  const round = rounds[index];
  const last = index === rounds.length - 1;
  const answerIndex = DECISION_OPTIONS.findIndex(
    (o) => o.id === round.decision.decision,
  );
  const causeIndex = round.deciding.options.findIndex(
    (o) => o.key === round.deciding.answerKey,
  );

  return (
    <div
      ref={top}
      tabIndex={-1}
      className="flex flex-col gap-3 focus-visible:outline-none"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <ProgressDots
          results={scores.map((s) => s / 2)}
          total={rounds.length}
          label="Release"
        />
        <p className="text-sm text-soft">
          Round 2 of 2 · release {index + 1} of {rounds.length}
        </p>
      </div>
      <Diff round={round} showGates={verdict !== null} />
      <PickOne
        key={`${round.release.id}-decision`}
        label="What do you do with this release?"
        options={DECISION_OPTIONS.map((o, i) => ({
          text: o.text,
          why:
            i === answerIndex
              ? `${o.meaning} ${round.deciding.why}`
              : o.meaning,
        }))}
        answer={answerIndex}
        onPick={setVerdict}
      />
      {verdict !== null && (
        <PickOne
          key={`${round.release.id}-cause`}
          label="What decided it?"
          options={round.deciding.options.map((o, i) => ({
            text: o.label,
            why:
              i === causeIndex
                ? "This is the case or category the gates point to."
                : "The gates don't point here.",
          }))}
          answer={causeIndex}
          onPick={setCause}
        />
      )}
      {cause !== null && (
        <>
          {round.averageOnly && round.decision.decision === "block" && (
            <p className="rounded-control border border-line px-3 py-2 text-sm">
              Judged by the average alone, this release would have shipped:{" "}
              {percent(round.decision.averageBefore)} →{" "}
              {percent(round.decision.averageAfter)}.
            </p>
          )}
          <Button
            data-focus-next
            className="self-start"
            onClick={() => {
              const all = [...scores, Number(verdict) + Number(cause)];
              if (last) return onDone(all.reduce((a, b) => a + b, 0));
              setScores(all);
              setIndex(index + 1);
              setVerdict(null);
              setCause(null);
            }}
          >
            {last ? "See your result" : "Next release"}
          </Button>
        </>
      )}
      <p className="text-sm text-soft">{ILLUSTRATIVE_LABEL}</p>
    </div>
  );
}

export default function ReleaseGate({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  return first === null ? (
    <SetGates onDone={setFirst} />
  ) : (
    <Candidates
      onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })}
    />
  );
}
