"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { auditRounds, MAX_SCORE, mistakeText, RULE_CASES, RULE_LABEL, RULE_OPTIONS, ruleMistakes, show, VERDICT_LABEL, VERDICT_MEANING, VERDICTS, type AuditRound, type RuleCase } from "./logic";

const Line = ({ label, calls }: { label: string; calls: { name: string; args: unknown }[] }) => (
  <div className="text-sm">
    <p className="font-semibold">{label}</p>
    {calls.map((c, i) => (
      <p key={i} className="rounded-control border border-line bg-white px-3 py-1.5 font-mono wrap-anywhere">
        {show(c)}
      </p>
    ))}
  </div>
);

function CallPrompt({ round }: { round: AuditRound }) {
  const { c } = round;
  return (
    <div className="flex flex-col gap-2 rounded-card border-2 border-ink bg-advanced-light/50 px-4 py-3 text-base">
      <p className="font-semibold">{c.context}</p>
      <Line label={c.expected.length > 1 ? "Expected calls (the reference order)" : "Expected call"} calls={c.expected} />
      {c.history && <Line label="Already made" calls={c.history} />}
      <Line label={c.actual.length > 1 ? "The agent's calls" : "The agent's call"} calls={c.actual} />
    </div>
  );
}

const roundOne = (rounds: AuditRound[]): PickRound[] =>
  rounds.map((round) => {
    const answer = VERDICTS.indexOf(round.audit.verdict);
    const fields = round.audit.comparisons.flatMap((cmp) => cmp?.fields ?? []);
    const problem = round.audit.comparisons.find((cmp) => cmp?.problem)?.problem;
    return {
      id: round.c.id,
      prompt: <CallPrompt round={round} />,
      question: "What is wrong with this step, if anything?",
      options: VERDICTS.map((v, i) => ({ text: VERDICT_LABEL[v], why: i === answer ? `${VERDICT_MEANING[v]} ${round.c.why}` : VERDICT_MEANING[v] })),
      answer,
      reveal: (
        <div className="flex flex-col gap-1 rounded-control border border-line px-3 py-2 text-sm">
          <p className="font-semibold">Computed: {VERDICT_LABEL[round.audit.verdict]}</p>
          {problem && <p>Schema check: {problem.message}</p>}
          {fields.length > 0 && (
            <ul aria-label="Field by field" className="flex flex-col gap-0.5">
              {fields.map((f, i) => (
                <li key={`${f.field}-${i}`} className="flex items-start gap-2">
                  {f.ok ? <Check aria-label="Matches:" className="mt-0.5 size-4 shrink-0" /> : <X aria-label="Differs:" className="mt-0.5 size-4 shrink-0" />}
                  <span className="wrap-anywhere">
                    {f.field} ({RULE_LABEL[f.rule].toLowerCase()}): expected {JSON.stringify(f.expected)}, got {JSON.stringify(f.actual)}
                    {f.note ? ` (${f.note})` : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ),
    };
  });

function RulePrompt({ c }: { c: RuleCase }) {
  return (
    <div className="flex flex-col gap-2 rounded-card border-2 border-ink bg-advanced-light/50 px-4 py-3 text-base">
      <p className="font-semibold">The argument: {c.title}</p>
      <p className="rounded-control border border-line bg-white px-3 py-1.5 font-mono text-sm wrap-anywhere">Expected: {JSON.stringify(c.expected)}</p>
      <ul aria-label="Values the agent might send" className="flex flex-col gap-1 text-sm">
        {c.samples.map((s, i) => (
          <li key={i} className="flex items-start gap-2 rounded-control border border-line bg-white px-3 py-1.5">
            {s.ok ? <Check aria-label="A person would accept:" className="mt-0.5 size-4 shrink-0" /> : <X aria-label="A person would not accept:" className="mt-0.5 size-4 shrink-0" />}
            <span className="min-w-0 wrap-anywhere">
              <span className="font-mono">{JSON.stringify(s.value)}</span> <span className="text-soft">{s.note}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="text-sm text-soft">The judge&apos;s stored verdicts are Illustrative. The other rules are computed.</p>
    </div>
  );
}

const roundTwo = (): PickRound[] =>
  RULE_CASES.map((c) => {
    const answer = RULE_OPTIONS.indexOf(c.answer);
    return {
      id: c.id,
      prompt: <RulePrompt c={c} />,
      question: "How should this argument be compared?",
      options: RULE_OPTIONS.map((kind, i) => ({ text: RULE_LABEL[kind], why: i === answer ? `${c.why} ${mistakeText(ruleMistakes(c, kind))}` : mistakeText(ruleMistakes(c, kind)) })),
      answer,
    };
  });

export default function CallAuditor({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [one] = useState(() => roundOne(auditRounds()));
  const [two] = useState(roundTwo);
  return first === null ? (
    <PickRounds key="one" rounds={one} label="Step" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
  ) : (
    <PickRounds key="two" rounds={two} label="Argument" heading="Round 2 of 2" doneLabel="See your result" onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
  );
}
