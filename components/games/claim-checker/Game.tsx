"use client";

import { Check, CircleHelp, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import PickOne from "../kit/PickOne";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { claimRounds, examples, FAILURE_TEXT, fixFor, FIX_OPTIONS, MAX_SCORE, MEANING, shippable, TARGETS, VERDICTS, versionReports, type ClaimRound } from "./logic";

const VERDICT_ICON = { supported: Check, contradicted: X, "not-in-sources": CircleHelp } as const;

function Prompt({ round }: { round: ClaimRound }) {
  const { answer, sources, lookups, claim } = round;
  return (
    <div className="flex flex-col gap-2 rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-base">
      <p className="text-sm text-soft">Customer: “{answer.question}”</p>
      <p>
        <span className="text-sm font-semibold">Answer, split into claims (Illustrative):</span> {answer.answer.text}
      </p>
      <p className="rounded-control border-2 border-ink bg-white px-3 py-2 font-semibold">Claim: “{claim.text}”</p>
      <div role="group" aria-label="The sources" className="flex flex-col gap-1 text-sm">
        <p className="font-semibold">Sources and records</p>
        {sources.map((s) => (
          <p key={s.id} className="rounded-control border border-line bg-white px-3 py-1.5 wrap-anywhere">
            <span className="text-soft">{s.label}:</span> {s.text}
          </p>
        ))}
        {lookups.map((l) => (
          <p key={l.id} className="rounded-control border border-line bg-white px-3 py-1.5">
            <span className="text-soft">Order system lookup:</span> {l.id} {l.found ? "exists" : "not found"}
          </p>
        ))}
      </div>
    </div>
  );
}

const rounds = (): PickRound[] =>
  claimRounds().map((round) => {
    const answer = VERDICTS.findIndex((v) => v.verdict === round.checked.verdict);
    return {
      id: round.id,
      prompt: <Prompt round={round} />,
      question: "What is this claim?",
      options: VERDICTS.map((v, i) => ({ text: v.label, why: i === answer ? `${MEANING[v.verdict]} ${round.checked.why}` : MEANING[v.verdict] })),
      answer,
      reveal: (
        <p className="flex items-start gap-2 rounded-control border border-line px-3 py-2 text-sm">
          {(() => {
            const Icon = VERDICT_ICON[round.checked.verdict];
            return <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />;
          })()}
          <span>
            Computed: <strong>{VERDICTS[answer].label}</strong>. {round.checked.why}
          </span>
        </p>
      ),
    };
  });

function Ship({ onDone }: { onDone: (score: number) => void }) {
  const [reports] = useState(() => shuffle(versionReports(), seededRandom(freshSeed())));
  const [picked, setPicked] = useState<number | null>(null);
  const [fix, setFix] = useState<boolean | null>(null);
  const [version, setVersion] = useState<boolean | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(picked);
  const answer = shippable(reports);
  const chosen = picked === null ? null : reports[picked];

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <p className="text-sm text-soft">Round 2 of 2 · which version ships?</p>
      <p>
        Two answer prompts ran on a 20-question set: 15 questions the sources answer and 5 they don&apos;t. Targets: at most {TARGETS.maxHallucinations} hallucination, and at most {TARGETS.maxUnnecessaryAbstentions} unnecessary “I don&apos;t know”.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {reports.map(({ version, report, met }) => (
          <div key={version.id} className="flex flex-col gap-1.5 rounded-card border border-line p-3 text-base">
            <p className="font-semibold">{version.label}</p>
            <p>
              Hallucinations: <strong>{report.hallucinations}</strong> of 20 ({report.onUnanswerable} on questions with no answer){" "}
              <span className="text-sm text-soft">{met.honest ? "meets the target" : "misses the target"}</span>
            </p>
            <p>
              Unnecessary “I don&apos;t know”: <strong>{report.unnecessaryAbstentions}</strong> of {report.answerable}{" "}
              <span className="text-sm text-soft">{met.helpful ? "meets the target" : "misses the target"}</span>
            </p>
            {examples(report, 2).map((e) => (
              <p key={e.question} className="text-sm text-soft">
                “{e.question}”: {FAILURE_TEXT[e.failure]}.
              </p>
            ))}
          </div>
        ))}
      </div>
      <PickOne
        label="Which version do you ship?"
        options={reports.map((r) => ({
          text: r.version.label,
          why: r.met.both ? "Both targets are met." : `It misses the ${!r.met.honest ? "hallucination" : "abstention"} target.`,
        }))}
        answer={answer}
        onPick={(correct) => {
          setVersion(correct);
          setPicked(correct ? answer : reports.findIndex((_, i) => i !== answer));
        }}
      />
      {chosen && (
        <>
          <p>
            The version you chose still fails in one way most often: it <strong>{chosen.report.topFailure ? FAILURE_TEXT[chosen.report.topFailure] : "does nothing wrong"}</strong>.
          </p>
          <PickOne
            key="fix"
            label="Which fix is aimed at that?"
            options={FIX_OPTIONS.map((f) => ({ text: f.text, why: f.why }))}
            answer={fixFor(chosen.report)}
            onPick={setFix}
          />
        </>
      )}
      {fix !== null && (
        <Button data-focus-next className="self-start" onClick={() => onDone(Number(version) + Number(fix))}>
          See your result
        </Button>
      )}
      <p className="text-sm text-soft">The answers and their claims are stored. The verdicts, counts and rates are computed from the sources.</p>
    </div>
  );
}

export default function ClaimChecker({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [list] = useState(rounds);
  return first === null ? (
    <PickRounds rounds={list} label="Claim" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
  ) : (
    <Ship onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
  );
}
