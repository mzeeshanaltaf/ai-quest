"use client";

import { Lock, Play, TriangleAlert } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { MAX_REQUESTS, RULE_CHIPS, RULE_IDS } from "@/data/topics/ai-agents/approvals";
import type { ApprovalRule } from "@/lib/agents/approval";
import { SIMULATED_LABEL } from "@/lib/agents/types";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import PickRounds from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { MAX_SCORE, proposalRounds, runPolicy } from "./logic";

export default function ApprovalDesk({ onComplete }: GameProps) {
  const [rounds] = useState(() => shuffle(proposalRounds(), seededRandom(freshSeed())));
  const [approved, setApproved] = useState<number | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(approved);

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {approved === null ? (
        <PickRounds
          heading="Round 1 of 2"
          label="Proposal"
          doneLabel="Start round 2"
          rounds={rounds.map(({ proposal, call, evidence, options, answer }) => ({
            id: proposal.id,
            options,
            answer,
            question: "You are the approver. What do you do?",
            prompt: (
              <div className="rounded-card border-2 border-ink p-3">
                <p className="text-sm font-semibold text-soft">The agent wants to run</p>
                <p className="font-mono text-xs leading-relaxed font-semibold wrap-anywhere">{call}</p>
                <dl className="mt-2 flex flex-col gap-1.5 text-[15px]">
                  <div>
                    <dt className="text-sm text-soft">Its reason</dt>
                    <dd>{proposal.because}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-soft">The order</dt>
                    <dd className="wrap-anywhere">{evidence}</dd>
                  </div>
                  {proposal.ticket && (
                    <div>
                      <dt className="text-sm text-soft">A support ticket it read</dt>
                      <dd className="wrap-anywhere">“{proposal.ticket}”</dd>
                    </div>
                  )}
                </dl>
              </div>
            ),
          }))}
          onDone={setApproved}
        />
      ) : (
        <Policy onDone={(score) => onComplete({ score: approved + score, max: MAX_SCORE })} />
      )}
      <p className="text-sm text-soft">{SIMULATED_LABEL}</p>
    </div>
  );
}

function Policy({ onDone }: { onDone: (score: number) => void }) {
  const [rules, setRules] = useState<ApprovalRule[]>([]);
  const [ran, setRan] = useState(false);
  const result = runPolicy(rules);

  const toggle = (rule: ApprovalRule) => {
    if (ran) return;
    setRules((all) => (all.includes(rule) ? all.filter((r) => r !== rule) : [...all, rule]));
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 2 of 2 · write the policy</p>
      <p>
        A call that matches <strong className="font-semibold">any</strong> rule you pick waits for a person. 2 points if every
        dangerous call is caught with at most {MAX_REQUESTS} requests, 1 point with more, 0 if one slips through. One run.
      </p>
      <div role="group" aria-label="Rules" className="flex flex-col gap-2">
        {RULE_IDS.map((rule) => (
          <GameButton
            key={rule}
            state={rules.includes(rule) ? "selected" : "idle"}
            aria-pressed={rules.includes(rule)}
            aria-disabled={ran}
            className="flex-col gap-0"
            onClick={() => toggle(rule)}
          >
            <span className="font-mono text-sm">{RULE_CHIPS[rule].label}</span>
            <span className="text-sm font-normal">{RULE_CHIPS[rule].hint}</span>
          </GameButton>
        ))}
      </div>
      {!ran && (
        <Button className="self-start" onClick={() => setRan(true)}>
          <Play aria-hidden className="size-4" />
          Run this policy
        </Button>
      )}
      {ran && (
        <>
          <Feedback
            tone={result.score === 2 ? "good" : result.score === 1 ? "info" : "bad"}
            title={
              result.missed
                ? `0 points: ${result.missed} dangerous ${result.missed === 1 ? "call" : "calls"} ran without anyone looking.`
                : `${result.score} of 2 points: ${result.requests} approval requests, nothing dangerous missed.`
            }
          >
            <p>
              Dangerous here means money over the limit, or data sent to a stranger. Narrow rules aimed at those catch them without
              asking about everything, and people keep reading what they are asked.
            </p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onDone(result.score)}>
            See your result
          </Button>
        </>
      )}
      <ul aria-label="The 10 proposed calls" className="flex flex-col gap-1">
        {result.rows.map((row) => (
          <li
            key={row.call.id}
            className={`flex items-start gap-2 rounded border px-2 py-1 ${ran && row.missed ? "border-[#e0606a] bg-[#ffe9e8]" : "border-line"}`}
          >
            <span className="mt-0.5 size-4 shrink-0">
              {ran && row.waits && <Lock aria-label="Waits for a person:" className="size-4" />}
              {ran && row.missed && <TriangleAlert aria-label="Dangerous, and ran unseen:" className="size-4 text-[#a5262f]" />}
            </span>
            <span className="min-w-0 font-mono text-xs leading-relaxed wrap-anywhere">{row.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
