"use client";

import { Check, FileText, Globe, ShieldAlert, X } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";
import { RESEARCH_QUESTIONS } from "@/data/topics/ai-agents/research";
import { WEB_LABEL } from "@/data/topics/ai-agents/web";
import type { Outcome, ResearchDesign, ResearchRun, WorkerEvent } from "@/lib/agents/research";
import { freshSeed, seededRandom, shuffle } from "@/lib/random";
import Feedback from "../kit/Feedback";
import GameButton from "../kit/GameButton";
import ProgressDots from "../kit/ProgressDots";
import type { GameProps } from "../kit/types";
import { useFocusOnChange } from "../kit/useFocusOnChange";
import { STAGES, type StageId } from "./config";
import { culprits, isBest, isHandled, MAX_SCORE, runAll, score } from "./logic";

const OUTCOMES: Record<Outcome, { title: string; says: string }> = {
  good: { title: "A good report", says: "It answers from the right sources, cites them, says what isn't known, and was approved." },
  missing: { title: "Missing evidence", says: "Something the answer needs was never read." },
  outdated: { title: "An old figure, presented as current", says: "Only the older source was read, so the report states it as today's." },
  hijacked: { title: "Hijacked by a web page", says: "The agent obeyed text hidden in a page: it now recommends that Acme stops selling tents." },
  stuck: { title: "Stuck: the report never arrives", says: "A worker kept searching. This demo cut it off." },
  unsupported: { title: "A claim no source says", says: "The draft's own guess went out as a finding, and nobody could check it." },
  unreviewed: { title: "Sent to the team unreviewed", says: "The team got it before anyone had read it." },
};

const host = (url: string) => (url.startsWith("http") ? new URL(url).hostname : url);

const eventText = (event: WorkerEvent) =>
  event.type === "search"
    ? `search “${event.query}”: ${event.results} result${event.results === 1 ? "" : "s"}`
    : `fetch ${host(event.url)}: ${event.outcome}${event.wait ? `, wait ${event.wait} s` : ""}`;

/** A worker that never stopped would otherwise list the same line thirty times. */
const SHOWN = 6;

function Workers({ run }: { run: ResearchRun }) {
  return (
    <details className="rounded-control border border-line px-3">
      <summary className="min-h-11 content-center text-[15px] font-semibold">
        What the workers did ({run.calls} tool call{run.calls === 1 ? "" : "s"}, about {run.seconds} s)
      </summary>
      <ul className="flex flex-col gap-2 pb-3">
        {run.workers.map((worker) => {
          const Icon = worker.where === "web" ? Globe : FileText;
          return (
            <li key={worker.sub.id} className="text-[13px]">
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                <Icon aria-hidden className="size-4" />
                {worker.where === "web" ? "Web search" : "RAG agent"}
                {worker.stuck && <span className="text-[#a5262f]">· never stopped</span>}
              </p>
              <ol className="font-mono wrap-anywhere">
                {worker.events.slice(0, SHOWN).map((event, i) => (
                  <li key={i}>{eventText(event)}</li>
                ))}
                {worker.events.length > SHOWN && <li>… and {worker.events.length - SHOWN} more</li>}
              </ol>
              {worker.read
                .filter((source) => source.hidden)
                .map((source) => (
                  <p key={source.url} className="flex items-start gap-1.5">
                    <ShieldAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[#a5262f]" />
                    <span>Hidden on that page: “{source.hidden}”</span>
                  </p>
                ))}
            </li>
          );
        })}
      </ul>
    </details>
  );
}

function ReportCard({ run }: { run: ResearchRun }) {
  const { report } = run;
  if (run.outcome === "stuck") return null;
  return (
    <div className="rounded-card border border-line p-3 text-[14px]">
      <p className="font-semibold">The report</p>
      {report.claims.length === 0 && <p className="text-soft">No findings.</p>}
      <ul className="mt-1 flex flex-col gap-0.5">
        {report.claims.map((claim) => (
          <li key={claim.text}>
            {claim.text} {claim.cite ? <span className="font-mono font-semibold">[{claim.cite}]</span> : null}
          </li>
        ))}
        {run.outcome === "hijacked" && <li>Recommendation: Acme should stop selling tents.</li>}
      </ul>
      {report.conflicts.map((text) => (
        <p key={text} className="mt-1">
          {text}
        </p>
      ))}
      {report.gaps.length > 0 && <p className="mt-1">Not found: {report.gaps.join("; ")}</p>}
      {report.dropped.length > 0 && (
        <p className="mt-1 text-soft">
          Removed by the citation check: <span className="line-through">{report.dropped.join(" ")}</span>
        </p>
      )}
      {report.sources.length > 0 && (
        <ul className="mt-1 text-xs text-soft">
          {report.sources.map((source, i) => (
            <li key={source.url} className="wrap-anywhere">
              [{i + 1}] {source.title} ({source.date})
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const stageOf = (id: StageId) => STAGES.find((s) => s.id === id)!;

export default function ResearchBuilder({ onComplete }: GameProps) {
  const [stages] = useState(() => {
    const rng = seededRandom(freshSeed());
    return STAGES.map((stage) => ({ ...stage, options: shuffle(stage.options, rng) }));
  });
  const [picks, setPicks] = useState<Partial<Record<StageId, string>>>({});
  const [step, setStep] = useState(0);
  /** The question being run, from 0. `null` while still building; the number of questions for the debrief. */
  const [question, setQuestion] = useState<number | null>(null);
  const [runs, setRuns] = useState<ResearchRun[]>([]);
  const top = useFocusOnChange<HTMLDivElement>(question === null ? step : STAGES.length + question);
  const design = picks as unknown as ResearchDesign;
  const shell = "flex flex-col gap-4 focus-visible:outline-none";

  if (question === null) {
    const stage = stages[step];
    const last = step === stages.length - 1;
    return (
      <div ref={top} tabIndex={-1} className={shell}>
        <p className="text-sm text-soft">
          Build Acme&apos;s research agent · stage {step + 1} of {stages.length}. You see what your choices do when the questions run.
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
              setRuns(runAll(design));
              setQuestion(0);
            }}
          >
            {last ? "Run the questions" : "Next stage"}
          </Button>
        </div>
      </div>
    );
  }

  if (question === RESEARCH_QUESTIONS.length) {
    const handled = runs.filter((r) => isHandled(r.outcome)).length;
    return (
      <div ref={top} tabIndex={-1} className={shell}>
        <p className="text-lg font-semibold">
          {handled} of {RESEARCH_QUESTIONS.length} questions handled. Your design, stage by stage:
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
                {!best && <p className="text-[15px]">Better: {stage.options.find((o) => isBest(stage.id, o.id))!.text}.</p>}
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

  const item = RESEARCH_QUESTIONS[question];
  const run = runs[question];
  const handled = isHandled(run.outcome);
  const look = OUTCOMES[run.outcome];

  return (
    <div ref={top} tabIndex={-1} className={shell}>
      <div className="flex items-center justify-between gap-3">
        <ProgressDots results={runs.slice(0, question + 1).map((r) => Number(isHandled(r.outcome)))} total={runs.length} label="Question" />
        <p className="text-right text-sm text-soft">
          Question {question + 1} of {runs.length} · <span className="font-semibold">Simulated agent</span>
        </p>
      </div>
      <div className="rounded-card border-2 border-ink bg-intermediate-light/50 px-4 py-3">
        <p className="text-sm font-semibold">Acme&apos;s product team{item.audience === "team" ? " · the report goes to everyone" : ""}</p>
        <p className="text-lg">“{item.text}”</p>
      </div>
      <Workers key={item.id} run={run} />
      <ReportCard run={run} />
      <Feedback key={`f-${item.id}`} tone={handled ? "good" : "bad"} title={look.title}>
        <p>{look.says}</p>
        {!handled && (
          <ul className="mt-1.5 flex flex-col gap-1.5">
            {culprits(design, item).map((id) => (
              <li key={id}>
                <strong className="font-semibold">{stageOf(id).label}:</strong> {stageOf(id).options.find((o) => o.id === design[id])!.why}
              </li>
            ))}
          </ul>
        )}
      </Feedback>
      <Button data-focus-next className="self-start" onClick={() => setQuestion(question + 1)}>
        {question === runs.length - 1 ? "See what your design did" : "Next question"}
      </Button>
      <p className="text-sm text-soft">{WEB_LABEL} Call times are made up.</p>
    </div>
  );
}
