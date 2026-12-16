"use client";

import { useRef, useState } from "react";
import QuestionCard from "@/components/check/QuestionCard";
import Button from "@/components/ui/Button";
import CodeBlock from "@/components/ui/CodeBlock";
import { SIMPLIFIED_MCP_LABEL } from "@/lib/agents/mcp";
import { freshSeed, seededRandom } from "@/lib/random";
import PickRounds from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { LOG_CONTEXT, logRounds, MAX_SCORE, orderQuestion, orderScore, SETUPS, TRANSPORTS, type Transport } from "./logic";

const TRANSPORT_IDS = Object.keys(TRANSPORTS) as Transport[];

export default function McpConnect({ onComplete }: GameProps) {
  const [question] = useState(orderQuestion);
  const [log] = useState(() => logRounds(seededRandom(freshSeed())));
  const [round, setRound] = useState(1);
  const [ordered, setOrdered] = useState<number | null>(null);
  const [checked, setChecked] = useState(0);
  const missed = useRef(false);
  const top = useFocusOnChange<HTMLDivElement>(round);

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {round === 1 && (
        <>
          <p className="text-sm text-soft">Round 1 of 3</p>
          <QuestionCard
            question={question}
            mode="lesson"
            onFirstAnswer={(correct) => (missed.current = !correct)}
            onSolved={(how) => setOrdered(orderScore(missed.current, how === "shown"))}
          />
          {ordered !== null && (
            <>
              <p className="font-semibold">{ordered} of 2 points for the order.</p>
              <Button data-focus-next className="self-start" onClick={() => setRound(2)}>
                Start round 2
              </Button>
            </>
          )}
        </>
      )}

      {round === 2 && (
        <PickRounds
          key="log"
          heading="Round 2 of 3"
          label="Message"
          doneLabel="Start round 3"
          rounds={log.map(({ id, message, options, answer }) => ({
            id,
            options,
            answer,
            question: "Is this message all right?",
            prompt: (
              <div className="flex flex-col gap-2">
                <p className="text-[15px]">{LOG_CONTEXT}</p>
                <CodeBlock label="From the session log (_meta left out)" code={JSON.stringify(message, null, 2)} />
              </div>
            ),
          }))}
          onDone={(score) => {
            setChecked(score);
            setRound(3);
          }}
        />
      )}

      {round === 3 && (
        <PickRounds
          key="setups"
          heading="Round 3 of 3"
          label="Setup"
          doneLabel="See your result"
          rounds={SETUPS.map((setup) => ({
            id: setup.id,
            question: "Which transport fits?",
            options: TRANSPORT_IDS.map((id) => ({
              text: TRANSPORTS[id],
              why: id === setup.answer ? setup.why : `${TRANSPORTS[setup.answer]} fits this one better.`,
            })),
            answer: TRANSPORT_IDS.indexOf(setup.answer),
            prompt: <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">{setup.text}</p>,
          }))}
          onDone={(score) => onComplete({ score: (ordered ?? 0) + checked + score, max: MAX_SCORE })}
        />
      )}

      <p className="text-sm text-soft">{SIMPLIFIED_MCP_LABEL}</p>
    </div>
  );
}
