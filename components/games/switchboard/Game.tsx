"use client";

import { Check, CircleHelp, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { LANES, TARGETS, THRESHOLD } from "@/data/topics/ai-agents/routes";
import Feedback from "../kit/Feedback";
import PickRounds from "../kit/PickRounds";
import Slider from "../kit/Slider";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { handRounds, MAX_SCORE, tryThreshold } from "./logic";

export default function Switchboard({ onComplete }: GameProps) {
  const [rounds] = useState(handRounds);
  const [routed, setRouted] = useState<number | null>(null);
  const top = useFocusOnChange<HTMLDivElement>(routed);

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {routed === null ? (
        <PickRounds
          heading="Round 1 of 2"
          label="Request"
          doneLabel="Start round 2"
          rounds={rounds.map(({ request, options, answer }) => ({
            id: request.id,
            options,
            answer,
            question: "Which lane?",
            prompt: <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">“{request.text}”</p>,
          }))}
          onDone={setRouted}
        />
      ) : (
        <Threshold onDone={(score) => onComplete({ score: routed + score, max: MAX_SCORE })} />
      )}
    </div>
  );
}

function Count({ label, value, target, met }: { label: string; value: number; target: number; met: boolean }) {
  return (
    <p className="flex items-center gap-1.5">
      {met ? <Check aria-label="Target met:" className="size-4 text-brand-ink" /> : <X aria-label="Target missed:" className="size-4 text-[#a5262f]" />}
      <span className="font-semibold tabular-nums">
        {value} {label}
      </span>
      <span className="text-sm text-soft">(at most {target})</span>
    </p>
  );
}

function Threshold({ onDone }: { onDone: (score: number) => void }) {
  const [threshold, setThreshold] = useState(THRESHOLD.start);
  const [locked, setLocked] = useState(false);
  const result = tryThreshold(threshold);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 2 of 2 · set the confidence threshold · simulated classifier</p>
      <p>
        Below the threshold, a request goes to the fallback: the agent asks a question. Meet both targets for 2 points, or one for 1.
      </p>
      <Slider
        label="Confidence threshold"
        value={threshold}
        min={THRESHOLD.min}
        max={THRESHOLD.max}
        step={THRESHOLD.step}
        display={threshold.toFixed(2)}
        disabled={locked}
        onChange={(value) => setThreshold(Math.round(value * 100) / 100)}
      />
      <div role="status" className="rounded-control bg-mist px-3 py-2">
        <Count label={result.misroutes === 1 ? "misroute" : "misroutes"} value={result.misroutes} target={TARGETS.misroutes} met={result.met.misroutes} />
        <Count label={result.fallbacks === 1 ? "fallback" : "fallbacks"} value={result.fallbacks} target={TARGETS.fallbacks} met={result.met.fallbacks} />
      </div>
      {!locked && (
        <Button className="self-start" onClick={() => setLocked(true)}>
          Use this threshold
        </Button>
      )}
      {locked && (
        <>
          <Feedback tone={result.points === 2 ? "good" : result.points === 1 ? "info" : "bad"} title={`${result.points} of 2 points.`}>
            <p>
              A low threshold trusts shaky guesses; a high one asks about almost everything. And one confident mistake here sends an
              angry customer to the returns bot, which no threshold in range catches without asking far too often.
            </p>
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onDone(result.points)}>
            See your result
          </Button>
        </>
      )}
      <ul aria-label="The 12 requests" className="flex flex-col gap-1">
        {result.rows.map(({ request, routed, outcome }) => {
          const Icon = outcome === "right" ? Check : outcome === "misroute" ? X : CircleHelp;
          return (
            <li key={request.id} className="flex items-start gap-2 rounded border border-line px-2 py-1 text-sm">
              <Icon
                aria-label={outcome === "right" ? "Right:" : outcome === "misroute" ? "Misrouted:" : "Fallback:"}
                className={`mt-0.5 size-4 shrink-0 ${outcome === "right" ? "text-brand-ink" : outcome === "misroute" ? "text-[#a5262f]" : "text-soft"}`}
              />
              <span className="min-w-0">
                {request.text}
                <span className="block text-xs text-soft">
                  {LANES[request.label].label} at {request.confidence.toFixed(2)} ·{" "}
                  {routed.lane === null ? "asks first" : outcome === "right" ? "goes there" : `should be ${LANES[request.truth].label}`}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
