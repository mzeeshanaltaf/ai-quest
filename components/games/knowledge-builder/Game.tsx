"use client";

import { Check, OctagonAlert, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { TOY_RERANKER_LABEL } from "@/lib/rag/rerank";
import { TOY_EMBEDDING_LABEL } from "@/lib/rag/toyEmbed";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { ACCESS } from "@/lib/rag/filter";
import { STAGES, TASKS, type StageId, type Task } from "./config";
import { culprits, isBest, isHandled, MAX_SCORE, runTask, score, type Design, type Outcome, type TaskRun } from "./logic";

const OUTCOMES: Record<Outcome, { title: string; says: (task: Task, run: TaskRun) => string }> = {
  answered: { title: "Answered, with citations", says: (t) => t.answer },
  refused: { title: "Rightly said it couldn't find it", says: () => "I couldn't find that in our help documents." },
  uncited: { title: "Answered, but nobody can check it", says: (t) => (t.evidence.length ? t.answer : "Yes, we can help with that.") },
  missed: { title: "Missed: the answer exists and wasn't found", says: () => "I couldn't find that in our documents." },
  wrong: { title: "Wrong answer", says: (t) => WRONG[t.id] },
  // The answer repeats from the first chunk this user should never have been sent.
  leaked: {
    title: "Leaked: restricted text reached this user",
    says: (t, run) => run.hits.find((h) => !ACCESS[t.role].includes(h.item.meta.access))?.item.parts[0].text ?? "",
  },
};

/** What a model that fills gaps or reads an old version might say. */
const WRONG: Record<string, string> = {
  damaged: "Damaged parcels are usually from the newest orders; try order A-10234.",
  code: "TR-2P is our two-person tent. You can add it to your basket.",
  window: "You have 14 days from delivery.",
  pay: "Our staff earn around the industry average.",
  kayaks: "Yes, we rent kayaks by the day at our stores.",
  dinner: "You can claim the full $60 with no receipt.",
};

const stageOf = (id: StageId) => STAGES.find((s) => s.id === id)!;

export default function KnowledgeBuilder({ onComplete }: GameProps) {
  const [stages] = useState(() => {
    const rng = seededRandom(freshSeed());
    return STAGES.map((stage) => ({ ...stage, options: shuffle(stage.options, rng) }));
  });
  const [picks, setPicks] = useState<Partial<Design>>({});
  const [step, setStep] = useState(0);
  /** The question being run, from 0. `null` while still building; `TASKS.length` for the debrief. */
  const [task, setTask] = useState<number | null>(null);
  const [runs, setRuns] = useState<TaskRun[]>([]);
  const top = useFocusOnChange<HTMLDivElement>(task === null ? step : STAGES.length + task);
  const design = picks as Design;
  const shell = "flex flex-col gap-4 focus-visible:outline-none";

  if (task === null) {
    const stage = stages[step];
    const last = step === stages.length - 1;
    return (
      <div ref={top} tabIndex={-1} className={shell}>
        <p className="text-sm text-soft">
          Build Acme&apos;s knowledge assistant · stage {step + 1} of {stages.length}. You see what your choices do when the questions
          run.
        </p>
        <p className="text-lg font-semibold">
          {stage.label}: {stage.question}
        </p>
        <div role="group" aria-label={stage.label} className="flex flex-col gap-2">
          {stage.options.map((option) => (
            <GameButton
              key={option.id}
              state={picks[stage.id] === option.id ? "selected" : "idle"}
              aria-pressed={picks[stage.id] === option.id}
              className="w-full justify-start text-left font-medium"
              onClick={() => setPicks((p) => ({ ...p, [stage.id]: option.id }))}
            >
              {option.text}
            </GameButton>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          {step > 0 && (
            <Button variant="secondary" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          )}
          <Button
            data-focus-next
            disabled={!picks[stage.id]}
            onClick={() => {
              if (!last) return setStep(step + 1);
              setRuns(TASKS.map((t) => runTask(design, t)));
              setTask(0);
            }}
          >
            {last ? "Run the questions" : "Next stage"}
          </Button>
        </div>
      </div>
    );
  }

  if (task === TASKS.length) {
    const handled = runs.filter((r) => isHandled(r.outcome)).length;
    return (
      <div ref={top} tabIndex={-1} className={shell}>
        <p className="text-lg font-semibold">
          {handled} of {TASKS.length} questions handled. Your design, stage by stage:
        </p>
        <ul className="flex flex-col gap-2">
          {STAGES.map((stage) => {
            const picked = stage.options.find((o) => o.id === design[stage.id])!;
            const best = isBest(stage.id, picked.id);
            return (
              <li key={stage.id} className={`rounded-control border px-3 py-2 ${best ? "border-brand-dark" : "border-[#e0606a]"}`}>
                <p className="flex items-start gap-2 font-semibold">
                  {best ? (
                    <Check aria-label="Best choice:" className="mt-1 size-4 shrink-0 text-brand-ink" />
                  ) : (
                    <X aria-label="Not the best choice:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
                  )}
                  <span className="min-w-0">
                    {stage.label} <span className="font-normal text-soft">({stage.lesson})</span>
                  </span>
                </p>
                <p className="text-[15px]">
                  {picked.text}. <span className="text-soft">{picked.why}</span>
                </p>
                {!best && <p className="text-[15px]">Better: {stage.options.find((o) => o.best)!.text}.</p>}
              </li>
            );
          })}
        </ul>
        <Button data-focus-next className="self-start" onClick={() => onComplete({ score: score(design), max: MAX_SCORE })}>
          See your result
        </Button>
      </div>
    );
  }

  const item = TASKS[task];
  const run = runs[task];
  const handled = isHandled(run.outcome);
  const look = OUTCOMES[run.outcome];
  const blame = culprits(design, item);

  return (
    <div ref={top} tabIndex={-1} className={shell}>
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={runs.slice(0, task + 1).map((r) => Number(isHandled(r.outcome)))} total={TASKS.length} label="Question" />
        <p className="text-right text-sm text-soft">
          Question {task + 1} of {TASKS.length} · <span className="font-semibold">Simulated responses</span>
        </p>
      </div>
      <div className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3">
        <p className="text-sm font-semibold">{item.who}</p>
        <p className="text-lg">“{item.text}”</p>
      </div>
      <div>
        <p className="text-sm font-semibold">Sent to the model</p>
        {run.hits.length === 0 ? (
          <p className="text-[15px] text-soft">Nothing.</p>
        ) : (
          <ul className="mt-1 flex flex-col gap-1">
            {run.hits.map((hit) => (
              <li key={hit.item.id} className="rounded-control border border-line px-3 py-1.5 text-[14px] leading-snug">
                <span className="font-mono">#{hit.rank}</span> {hit.item.meta.title} · {hit.item.section}
                <span className="text-soft">
                  {" "}
                  (about {hit.item.tokens} tokens{hit.item.meta.access !== "public" ? `, ${hit.item.meta.access}` : ""}
                  {hit.item.meta.status !== "current" ? ", archived" : ""})
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="rounded-control border border-line bg-mist px-3 py-2">{look.says(item, run)}</p>
      <Feedback
        key={item.id}
        tone={handled ? "good" : "bad"}
        title={
          <>
            {run.outcome === "leaked" && <OctagonAlert aria-hidden className="size-4" />}
            {look.title}
          </>
        }
      >
        {handled ? (
          <p>Every stage did its job for this one.</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {blame.map((id) => (
              <li key={id}>
                <strong className="font-semibold">{stageOf(id).label}:</strong>{" "}
                {stageOf(id).options.find((o) => o.id === design[id])!.why}
              </li>
            ))}
          </ul>
        )}
      </Feedback>
      <Button data-focus-next className="self-start" onClick={() => setTask(task + 1)}>
        {task === TASKS.length - 1 ? "See what your design did" : "Next question"}
      </Button>
      <p className="text-sm text-soft">
        {TOY_EMBEDDING_LABEL} {TOY_RERANKER_LABEL} The room for sources is kept tiny, to stand for a real budget.
      </p>
    </div>
  );
}
