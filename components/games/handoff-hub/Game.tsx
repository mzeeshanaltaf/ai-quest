"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { DESCRIPTIONS, REQUESTS, SPECIALIST_NAMES, SPECIALISTS, type Specialist } from "@/data/topics/ai-agents/team";
import { SIMPLIFIED_TEAM_LABEL, TRIAGE_LABEL } from "@/lib/agents/handoffs";
import { announce } from "@/lib/announce";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import PickRounds from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { MAX_SCORE, routeAll, routeScore, scenarioRounds, type Picks } from "./logic";

export default function HandoffHub({ onComplete }: GameProps) {
  const [options] = useState(() => {
    const rng = seededRandom(freshSeed());
    return Object.fromEntries(SPECIALISTS.map((id) => [id, shuffle(DESCRIPTIONS[id], rng)])) as unknown as typeof DESCRIPTIONS;
  });
  const [rounds] = useState(scenarioRounds);
  const [picks, setPicks] = useState<Partial<Picks>>({});
  const [ran, setRan] = useState(false);
  const [second, setSecond] = useState(false);
  const top = useFocusOnChange<HTMLDivElement>(second);
  const complete = SPECIALISTS.every((id) => picks[id]);

  if (second) {
    return (
      <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
        <PickRounds
          heading="Round 2 of 2"
          label="Scenario"
          doneLabel="See your result"
          rounds={rounds.map(({ scenario, options: choices, answer }) => ({
            id: scenario.id,
            options: choices,
            answer,
            question: "Which piece does this need?",
            prompt: <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{scenario.text}</p>,
          }))}
          onDone={(score) => onComplete({ score: routeScore(picks as Picks) + score, max: MAX_SCORE })}
        />
        <p className="text-sm text-soft">{SIMPLIFIED_TEAM_LABEL}</p>
      </div>
    );
  }

  const results = ran ? routeAll(picks as Picks) : null;
  const score = results?.filter((r) => r.right).length ?? 0;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-[15px]">
        <span className="text-sm text-soft">Round 1 of 2.</span> A triage agent hands each request to Billing, Returns or Product. It reads
        only their handoff descriptions. Pick one for each.
      </p>
      {SPECIALISTS.map((id: Specialist) => (
        <fieldset key={id} className="flex min-w-0 flex-col gap-1.5">
          <legend className="mb-1 font-semibold">{SPECIALIST_NAMES[id]} agent</legend>
          {options[id].map((option) => {
            const on = picks[id] === option.id;
            return (
              <GameButton
                key={option.id}
                state={on ? "selected" : "idle"}
                aria-pressed={on}
                aria-disabled={ran}
                className="w-full justify-start text-left font-medium"
                onClick={() => {
                  if (!ran) setPicks((p) => ({ ...p, [id]: option.id }));
                }}
              >
                {option.text}
              </GameButton>
            );
          })}
          {ran && <p className="text-[15px] text-soft">{DESCRIPTIONS[id].find((o) => o.id === picks[id])!.why}</p>}
        </fieldset>
      ))}

      {!results ? (
        <Button
          data-focus-next
          className="self-start"
          disabled={!complete}
          onClick={() => {
            setRan(true);
            announce(`${routeScore(picks as Picks)} of ${REQUESTS.length} requests went to the right agent.`);
          }}
        >
          Send the six requests
        </Button>
      ) : (
        <>
          <ul className="flex flex-col gap-1.5" aria-label="Where each request went">
            {results.map(({ request, took, right }) => (
              <li key={request.id} className="flex items-start gap-2 rounded-control border border-line px-3 py-1.5 text-[15px]">
                {right ? (
                  <Check aria-label="Right:" className="mt-1 size-4 shrink-0 text-brand-ink" />
                ) : (
                  <X aria-label="Wrong:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
                )}
                <span className="min-w-0">
                  “{request.text}” <span className="text-soft">→</span> <strong className="font-semibold">{took}</strong>
                  {!right && <span className="text-soft"> (it belongs with {SPECIALIST_NAMES[request.truth]})</span>}
                </span>
              </li>
            ))}
          </ul>
          <Feedback
            tone={score === REQUESTS.length ? "good" : "info"}
            title={`${score} of ${REQUESTS.length} routed right: ${score} point${score === 1 ? "" : "s"}.`}
          >
            <p>A description is what the choosing model reads, so write it in the words the requests will use.</p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => setSecond(true)}>
            Start round 2
          </Button>
        </>
      )}
      <p className="text-sm text-soft">
        {TRIAGE_LABEL} {SIMPLIFIED_TEAM_LABEL}
      </p>
    </div>
  );
}
