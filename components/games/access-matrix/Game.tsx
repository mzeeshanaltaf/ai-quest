"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import GameButton from "../kit/GameButton";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { BUG_LABEL, BUGS, CANDIDATES, CHECKS, DRAFT, label, MAX_SCORE, PICKS, rounds, run, type Round } from "./logic";

function Request({ round }: { round: Round }) {
  return (
    <div className="flex flex-col gap-1 rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-base">
      <p>
        <span className="text-sm text-soft">Who: </span>
        {round.case.asker}
      </p>
      <p>
        <span className="text-sm text-soft">What the model wants to do: </span>
        {round.case.wants}
      </p>
    </div>
  );
}

const toRounds = (): PickRound[] =>
  shuffle(rounds(), seededRandom(freshSeed())).map((r) => {
    const allowed = r.decision.allowed;
    return {
      id: r.case.id,
      prompt: <Request round={r} />,
      question: "Allow or deny?",
      options: [
        { text: "Allow", why: allowed ? `Right. ${r.decision.reason}` : `No. ${r.decision.reason}` },
        { text: "Deny", why: allowed ? `No: ${r.decision.reason}` : `Right. ${r.decision.reason}` },
      ],
      answer: allowed ? 0 : 1,
      reveal: r.decision.confusedDeputy ? (
        <p className="rounded-control border border-line px-3 py-2 text-sm">
          This is the <strong>confused deputy</strong>: the assistant would be using its own, wider access for someone who doesn&apos;t have it.
        </p>
      ) : undefined,
    };
  });

function Cover({ onDone }: { onDone: (score: number) => void }) {
  const [options] = useState(() => shuffle(CANDIDATES, seededRandom(freshSeed())));
  const [chosen, setChosen] = useState<string[]>([]);
  const [report, setReport] = useState<ReturnType<typeof run> | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(report === null ? 0 : 1);
  const toggle = (id: string) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length < PICKS ? [...c, id] : c));

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      <p className="text-sm text-soft">Round 2 of 2 · cover the gaps</p>
      <p>
        The draft suite has three tests, and it passes. A new build of the tool runner has three bugs, and the draft catches none of them. Pick {PICKS} of the six candidate tests to add. 1 point for each bug the suite catches.
      </p>
      <div role="group" aria-label="The draft suite" className="rounded-control border border-line px-3 py-2 text-sm">
        <p className="font-semibold">Already in the suite</p>
        <ul className="mt-1 flex flex-col gap-0.5">
          {DRAFT.map((t) => (
            <li key={t.id}>
              {t.label}: expect {t.expect}
            </li>
          ))}
        </ul>
      </div>
      <fieldset>
        <legend className="mb-1 font-semibold">
          Candidate tests ({chosen.length} of {PICKS})
        </legend>
        <div className="flex flex-col gap-2">
          {options.map((t) => {
            const on = chosen.includes(t.id);
            return (
              <GameButton key={t.id} state={report ? (on ? "selected" : "dim") : on ? "selected" : "idle"} aria-pressed={on} aria-disabled={report !== null} className="justify-start text-left" onClick={() => !report && toggle(t.id)}>
                <span>
                  {t.label}
                  <span className="block text-sm font-normal opacity-90">Expect {t.expect}</span>
                </span>
              </GameButton>
            );
          })}
        </div>
      </fieldset>
      {!report && (
        <Button className="self-start" disabled={chosen.length !== PICKS} onClick={() => setReport(run(CANDIDATES.filter((c) => chosen.includes(c.id))))}>
          Run the suite against the new build
        </Button>
      )}
      {report && (
        <>
          <ul aria-label="The three bugs" className="flex flex-col gap-1.5">
            {BUGS.map((bug) => {
              const caught = report.caught[bug];
              const hit = caught.length > 0;
              return (
                <li key={bug} className={`flex items-start gap-2 rounded-control border px-3 py-2 ${hit ? "border-line" : "border-[#e0606a] bg-[#ffe9e8]"}`}>
                  {hit ? <Check aria-label="Caught:" className="mt-1 size-4 shrink-0 text-brand-ink" /> : <X aria-label="Missed:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />}
                  <span className="min-w-0">
                    <span className="font-semibold">{BUG_LABEL[bug]}</span>{" "}
                    <span className="text-sm text-soft">
                      {hit ? `caught by: ${caught.map((id) => `“${label(id)}”`).join(", ")}` : "no test in your suite fails on it, so it would ship"}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="text-sm">
            {chosen.map((id) => `“${label(id)}” checks that ${CHECKS[id]}.`).join(" ")}
          </p>
          <Button data-focus-next className="self-start" onClick={() => onDone(report.bugsCaught.length)}>
            See your result
          </Button>
        </>
      )}
      <p className="text-sm text-soft">The tool runner, its bugs and every verdict run for real, through the same authorization code as the API.</p>
    </div>
  );
}

export default function AccessMatrix({ onComplete }: GameProps) {
  const [first, setFirst] = useState<number | null>(null);
  const [list] = useState(toRounds);
  return first === null ? (
    <PickRounds rounds={list} label="Request" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
  ) : (
    <Cover onDone={(s) => onComplete({ score: first + s, max: MAX_SCORE })} />
  );
}
