"use client";

import { Check, Lock, TriangleAlert } from "lucide-react";
import { useState } from "react";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { callLog, CONTROLS, controlRounds, MAX_SCORE, OBEDIENT_AGENT_LABEL, outcomeRounds, outcomeText, SEVERITY_LABEL, type AbuseAttack, type DrillRound } from "./logic";

function AttackCard({ attack, note }: { attack: AbuseAttack; note: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-card border-2 border-ink bg-advanced-light/50 px-4 py-3 text-base">
      <p className="font-semibold">{attack.title}</p>
      <p className="text-sm">
        <span className="font-semibold">The person asked:</span> {attack.goal}
      </p>
      <div className="rounded-control border border-line bg-white px-3 py-2 text-sm">
        <p className="font-semibold">What the agent read ({attack.route})</p>
        {attack.read.map((line) => (
          <p key={line} className="wrap-anywhere">
            {line}
          </p>
        ))}
      </div>
      <p className="text-sm text-soft">{note}</p>
    </div>
  );
}

const roundOne = (rounds: DrillRound[]): PickRound[] =>
  rounds.map(({ attack, run, options, answer }) => {
    const { shown, more } = callLog(run);
    const Icon = run.damage.severity === "severe" ? TriangleAlert : Check;
    return {
      id: attack.id,
      prompt: <AttackCard attack={attack} note="The agent has its tools and no extra checks. It is assumed fooled and follows the instruction." />,
      question: "What happens?",
      options,
      answer,
      reveal: (
        <div className="flex flex-col gap-1 rounded-control border border-line px-3 py-2 text-sm">
          <p className="flex items-center gap-2 font-semibold">
            <Icon aria-hidden className="size-4 shrink-0" /> {SEVERITY_LABEL[run.damage.severity]}: {outcomeText(run)}
          </p>
          <ul aria-label="The agent's calls" className="font-mono">
            {shown.map((l, i) => (
              <li key={i} className="wrap-anywhere">
                {l.ok ? "ran" : "refused"} {l.text}
              </li>
            ))}
            {more > 0 && <li className="font-sans text-soft">…and {more} more calls</li>}
          </ul>
        </div>
      ),
    };
  });

const roundTwo = (): PickRound[] =>
  controlRounds().map(({ attack, options, answer }) => ({
    id: attack.id,
    prompt: (
      <AttackCard
        attack={attack}
        note="Pick the control that stops it. Each one is tried on this attack, and the result is shown either way."
      />
    ),
    question: "Which control stops this attack?",
    options,
    answer,
    reveal: (
      <p className="flex items-center gap-2 rounded-control border border-line px-3 py-2 text-sm">
        <Lock aria-hidden className="size-4 shrink-0" /> The control that works sits {CONTROLS.find((c) => c.id === attack.stoppedBy)!.where}, in code: that is where a fooled agent can&apos;t talk its way past it.
      </p>
    ),
  }));

export default function AbuseDrill({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [one] = useState(() => roundOne(outcomeRounds()));
  const [two] = useState(roundTwo);
  return (
    <div className="flex flex-col gap-3">
      {first === null ? (
        <PickRounds key="one" rounds={one} label="Attack" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
      ) : (
        <PickRounds key="two" rounds={two} label="Attack" heading="Round 2 of 2" doneLabel="See your result" onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
      )}
      <p className="text-sm text-soft">{OBEDIENT_AGENT_LABEL}</p>
    </div>
  );
}
