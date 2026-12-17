"use client";

import { Check, Minus, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { TOY_EMBEDDING_LABEL } from "@/lib/rag/toyEmbed";
import { announce } from "@/lib/announce";
import { shown, type Judged, type Row } from "@/lib/appeng/semanticCache";
import type { StoredEntry } from "@/data/topics/ai-app-engineering/cacheQuestions";
import Feedback from "../kit/Feedback";
import PickRounds from "../kit/PickRounds";
import Slider from "../kit/Slider";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { HIT_RATE_TARGET, INCOMING, MAX_SCORE, PAIRS, pairScore, ROUTE_LABELS, ROUTE_OPTIONS, ROUTES, routeFor, runThreshold, THRESHOLD, thresholdPoints } from "./logic";

const percent = (share: number) => `${Math.round(share * 100)}%`;
const score = (n: number) => n.toFixed(2);

const pairRounds = PAIRS.map((pair) => ({
  id: pair.id,
  prompt: (
    <div className="grid gap-2 sm:grid-cols-2">
      {[pair.a, pair.b].map((q, i) => (
        <p key={i} className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">
          <span className="block text-xs font-semibold text-soft">Question {i === 0 ? "A" : "B"}</span>
          {q.text}
        </p>
      ))}
    </div>
  ),
  question: "Should these two share one stored answer?",
  options: [
    { text: "Yes: same answer", why: pair.same ? pair.why : "These have different answers, so sharing one would serve a wrong reply." },
    { text: "No: different answers", why: pair.same ? "They ask the same thing, so one stored answer fits both." : pair.why },
  ],
  answer: pair.same ? 0 : 1,
  reveal: (
    <p className="text-sm text-soft">
      Toy cosine for this pair: <strong className="text-ink">{score(pairScore(pair))}</strong>. {TOY_EMBEDDING_LABEL}
    </p>
  ),
}));

const routeRounds = ROUTES.map((route) => {
  const info = routeFor(route);
  return {
    id: route.id,
    prompt: (
      <p className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3 text-lg">
        <span className="block text-xs font-semibold text-soft">
          From tenant <span className="font-mono">{route.tenant}</span>
        </span>
        {route.text}
      </p>
    ),
    question: "What should the cache do?",
    options: ROUTE_OPTIONS.map((o) => ({ text: ROUTE_LABELS[o], why: o === route.answer ? route.why : "Not for this question." })),
    answer: ROUTE_OPTIONS.indexOf(route.answer),
    reveal: info.everyone ? (
      <p className="text-sm text-soft">
        Closest stored question in any tenant: &ldquo;{info.everyone.entry.text}&rdquo; (<span className="font-mono">{info.everyone.entry.tenant}</span>, {score(shown(info.everyone.score))}). In{" "}
        <span className="font-mono">{route.tenant}</span> alone: &ldquo;{info.scoped?.entry.text}&rdquo; ({score(shown(info.scoped?.score ?? 0))}).
      </p>
    ) : undefined,
  };
});

export default function CloseEnough({ onComplete }: GameProps) {
  const [stage, setStage] = useState<{ n: 1 | 2 | 3; points: number }>({ n: 1, points: 0 });
  const top = useFocusOnChange<HTMLDivElement>(stage.n);

  return (
    <div ref={top} tabIndex={-1} className="flex flex-col gap-3 focus-visible:outline-none">
      {stage.n === 1 && <PickRounds heading="Round 1 of 3" label="Pair" doneLabel="Start round 2" rounds={pairRounds} onDone={(s) => setStage({ n: 2, points: s })} />}
      {stage.n === 2 && <Threshold onDone={(s) => setStage({ n: 3, points: stage.points + s })} />}
      {stage.n === 3 && (
        <PickRounds heading="Round 3 of 3" label="Question" doneLabel="See your result" rounds={routeRounds} onDone={(s) => onComplete({ score: stage.points + s, max: MAX_SCORE })} />
      )}
      <p className="text-sm text-soft">{TOY_EMBEDDING_LABEL}</p>
    </div>
  );
}

const VERDICTS: Record<Row["verdict"], { Icon: typeof Check; label: string; tone: string }> = {
  "correct-hit": { Icon: Check, label: "right answer reused", tone: "text-brand-ink" },
  "wrong-answer": { Icon: X, label: "wrong answer served", tone: "text-[#a5262f]" },
  "missed-chance": { Icon: Minus, label: "missed: a stored answer fit", tone: "text-intermediate-ink" },
  miss: { Icon: Minus, label: "miss: the model answers", tone: "text-soft" },
};

function Rows({ result }: { result: Judged<StoredEntry> }) {
  return (
    <ul aria-label="The 20 questions" className="flex flex-col gap-1 text-sm">
      {result.rows.map((row) => {
        const { Icon, label, tone } = VERDICTS[row.verdict];
        return (
          <li key={row.incoming.id} className="rounded-control border border-line px-3 py-1.5">
            <p className="flex items-start gap-2">
              <Icon aria-hidden className={`mt-0.5 size-4 shrink-0 ${tone}`} />
              <span className="min-w-0 flex-1">
                {row.incoming.text} <span className={`font-semibold ${tone}`}>{label}</span>
              </span>
              <span className="shrink-0 tabular-nums text-soft">{row.nearest ? score(shown(row.nearest.score)) : "–"}</span>
            </p>
            {row.verdict === "wrong-answer" && row.hit && (
              <p className="mt-0.5 ml-6 text-soft">
                Served the answer to &ldquo;{row.hit.text}&rdquo;: <span className="line-through decoration-2">{row.hit.reply}</span>
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Threshold({ onDone }: { onDone: (score: number) => void }) {
  const [threshold, setThreshold] = useState<number>(THRESHOLD.start);
  const result = runThreshold(threshold);
  const points = thresholdPoints(result);
  const [locked, setLocked] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-soft">Round 2 of 3 · simulated questions, scored by the toy embedding</p>
      <p>
        Acme&apos;s cache holds 8 answers. {INCOMING.length} new questions arrive. Move the threshold: a question reuses the nearest stored answer when its score reaches it. Full marks need no wrong answer and
        at least {percent(HIT_RATE_TARGET)} of questions answered from the cache.
      </p>
      <div className="flex flex-col gap-3 rounded-card border border-line p-3 sm:p-4">
        <Slider
          label="Similarity threshold"
          value={threshold}
          min={THRESHOLD.min}
          max={THRESHOLD.max}
          step={THRESHOLD.step}
          display={score(threshold)}
          onChange={(v) => {
            setThreshold(Math.round(v * 100) / 100);
            setLocked(false);
          }}
        />
        <p className="text-sm tabular-nums" aria-live="off">
          <strong>{result.hits}</strong> reused · <strong className={result.wrong > 0 ? "text-[#a5262f]" : ""}>{result.wrong}</strong> wrong · hit rate <strong>{percent(result.hitRate)}</strong> · target{" "}
          {percent(HIT_RATE_TARGET)}
        </p>
        {!locked && (
          <Button
            className="self-start"
            onClick={() => {
              setLocked(true);
              announce(`${points} of 2 points. ${result.wrong} wrong answers, hit rate ${percent(result.hitRate)}.`);
            }}
          >
            Lock in {score(threshold)}
          </Button>
        )}
      </div>
      <Rows result={result} />
      {locked && (
        <>
          <Feedback tone={points === 2 ? "good" : points === 1 ? "info" : "bad"} title={`${points} of 2 points`}>
            {points === 0 && <p>At least one question got another question&apos;s answer. A wrong answer served at speed is worse than a miss.</p>}
            {points === 1 && <p>No wrong answers, but too few reused: the threshold is strict enough to lose real paraphrases.</p>}
            {points === 2 && <p>Nothing wrong, and enough questions reuse a stored answer. A threshold in this window works for this cache.</p>}
          </Feedback>
          <Button data-focus-next className="self-start" onClick={() => onDone(points)}>
            Start round 3
          </Button>
        </>
      )}
    </div>
  );
}
