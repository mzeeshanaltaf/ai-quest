"use client";

import { useState } from "react";
import CodeBlock from "@/components/ui/CodeBlock";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import PickRounds, { type PickRound } from "../kit/PickRounds";
import type { GameProps } from "../kit/types";
import { breaks, CHANGES, changesFor, MAX_SCORE, REQUESTS, runRequest, verdictFor, VERDICTS, type ChangeCase, type RequestCase } from "./logic";

const requestRound = (request: RequestCase): PickRound => {
  const { response } = runRequest(request);
  const verdict = verdictFor(request);
  return {
    id: request.id,
    prompt: (
      <CodeBlock
        label="The request"
        code={`POST /v1/replies\n${request.signedIn ? "Authorization: Bearer eyJ…  (a valid token)" : "(no Authorization header)"}\n\n${request.shown}`}
        wrap
      />
    ),
    question: "What does your API answer?",
    options: VERDICTS.map((v) => ({ text: v.label, why: v.id === verdict ? request.why : v.wrong })),
    answer: VERDICTS.findIndex((v) => v.id === verdict),
    reveal: <CodeBlock label={`The pipeline answers ${response.status}`} code={JSON.stringify(response.body, null, 2)} wrap />,
  };
};

const changeRound = (change: ChangeCase): PickRound => {
  const breaking = breaks(change);
  return {
    id: change.id,
    prompt: <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg font-semibold">{change.text}</p>,
    question: "Is this change to /v1 safe?",
    options: [
      { text: "Safe: old clients keep working", why: breaking ? "An app built against the old schema would break." : change.why },
      { text: "Breaking: it needs /v2 or a deprecation period", why: breaking ? change.why : "Nothing an old client does or reads is affected." },
    ],
    answer: breaking ? 1 : 0,
    reveal: (
      <CodeBlock
        label="The detector compares the two schemas"
        code={changesFor(change)
          .map((c) => `${c.breaking ? "BREAKING" : "safe"}  ${c.at}\n  ${c.detail}`)
          .join("\n")}
        wrap
      />
    ),
  };
};

export default function ContractCheck({ onComplete }: GameProps) {
  const [{ requests, changes }] = useState(() => {
    const rng = seededRandom(freshSeed());
    return { requests: shuffle(REQUESTS, rng).map(requestRound), changes: shuffle(CHANGES, rng).map(changeRound) };
  });
  const [first, setFirst] = useState<number | null>(null);

  return (
    <div className="flex flex-col gap-4">
      {first === null ? (
        <PickRounds key="requests" rounds={requests} label="Request" heading="Round 1 of 2" doneLabel="Start round 2" onDone={setFirst} />
      ) : (
        <PickRounds
          key="changes"
          rounds={changes}
          label="Change"
          heading="Round 2 of 2"
          doneLabel="See your result"
          onDone={(score) => onComplete({ score: first + score, max: MAX_SCORE })}
        />
      )}
      <p className="text-sm text-soft">Acme Assist is made up. The pipeline, the schema checks and the detector run for real.</p>
    </div>
  );
}
