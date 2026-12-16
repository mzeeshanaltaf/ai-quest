"use client";

import { motion } from "motion/react";
import { ArrowDown, Check, Clock, ServerCrash, ScrollText, X, type LucideIcon } from "lucide-react";
import { CHAIN_OPTIONS, DAYS } from "@/data/topics/ai-app-engineering/outages";
import { ACTION_LABELS, runChain, type ChainStep } from "@/lib/appeng/errors";
import AnimFrame from "./AnimFrame";

const RUNS = DAYS.map((day) => ({ day, result: runChain(day.rungs, { ...CHAIN_OPTIONS, requestId: day.requestId }) }));

/** One frame per step, then one for the outcome. */
const FRAMES = RUNS.flatMap(({ result }, day) => [...result.steps.map((_, i) => ({ day, shown: i + 1 })), { day, shown: result.steps.length + 1 }]);

const OUTCOMES: Record<ChainStep["outcome"], [LucideIcon, string]> = {
  ok: [Check, "answered"],
  hit: [Check, "article found"],
  miss: [X, "no article fits"],
  timeout: [Clock, "timed out"],
  "provider-rate-limit": [ServerCrash, "429 from the provider"],
  "provider-overloaded": [ServerCrash, "503 overloaded"],
  "provider-error": [ServerCrash, "500 server error"],
  "provider-auth": [X, "our key was rejected"],
};

const uncapitalize = (text: string) => text[0].toLowerCase() + text.slice(1);

function Day({ index, shown, log = true }: { index: number; shown: number; log?: boolean }) {
  const { day, result } = RUNS[index];
  const over = shown > result.steps.length;
  const body = result.response.body as { reply?: string; message?: string; request_id: string };
  const fallback = result.answeredBy !== null && !result.onFirstChoice;
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <p className="text-center font-semibold">
        {day.title} <span className="font-mono text-xs font-normal text-soft">{day.requestId}</span>
      </p>
      <ol className="flex flex-col gap-1">
        {result.steps.map((step, i) => {
          const [Icon, what] = OUTCOMES[step.outcome];
          const good = step.next === "answered";
          return (
            <motion.li key={i} initial={false} animate={{ opacity: i < shown ? 1 : 0 }} className="flex flex-col items-stretch gap-1">
              {i > 0 && <ArrowDown className="mx-auto size-3.5 text-soft" />}
              <span className={`flex flex-wrap items-center gap-x-2 rounded-control border-2 px-2.5 py-1 ${good ? "border-brand-dark" : "border-line-strong"}`}>
                <Icon className={`size-4 shrink-0 ${good ? "text-brand-ink" : "text-[#a5262f]"}`} />
                <span className="font-semibold">{step.label}</span>
                <span>
                  {what}
                  {step.attempt > 1 ? ", second try" : ""}
                </span>
                <span className="ml-auto text-xs text-soft">
                  {step.at.toFixed(1)} s{good || step.next === "fail" ? "" : ` → ${uncapitalize(ACTION_LABELS[step.next as keyof typeof ACTION_LABELS])}`}
                </span>
              </span>
            </motion.li>
          );
        })}
      </ol>
      <motion.div initial={false} animate={{ opacity: over ? 1 : 0 }} className="grid gap-1.5 sm:grid-cols-2">
        <div className={`rounded-control border-2 px-2.5 py-1.5 ${result.answeredBy ? "border-brand-dark" : "border-[#e0606a]"}`}>
          <p className="flex items-center gap-1 font-semibold">
            {result.answeredBy ? <Check className="size-4 text-brand-ink" /> : <X className="size-4 text-[#a5262f]" />}
            The user gets {result.response.status}
          </p>
          <p>{body.reply ?? body.message}</p>
          <p className="text-xs text-soft">
            {fallback ? "Answered by the fallback · " : ""}request_id {body.request_id}
          </p>
        </div>
        <div className={`min-w-0 rounded-control bg-ink px-2.5 py-1.5 text-white ${log ? "" : "hidden"}`}>
          <p className="flex items-center gap-1 font-semibold">
            <ScrollText className="size-4" />
            Server log
          </p>
          <ul className="font-mono text-[10px] leading-snug wrap-anywhere">
            {result.log.slice(0, 3).map((line, i) => (
              <li key={i}>{line}</li>
            ))}
            {result.log.length > 3 && (
              <li>
                … {result.log.length - 3} more {result.log.length === 4 ? "line" : "lines"}
              </li>
            )}
          </ul>
        </div>
      </motion.div>
    </div>
  );
}

export default function FallbackLadder() {
  return (
    <AnimFrame
      label={`A request climbs down a ladder of fallbacks on three bad days. ${RUNS.map(({ day, result }) => `${day.title}: ${result.answeredBy ? `answered with status ${result.response.status}` : `a clean error with status ${result.response.status}`}`).join(". ")}. The server log holds the details the user never sees.`}
      caption="Retry what can succeed, then step down. The user gets a clean answer or a clean error; the details stay in the log."
      illustrative
      frames={FRAMES.length}
      frameMs={(f) => (FRAMES[f].shown > RUNS[FRAMES[f].day].result.steps.length ? 3500 : 900)}
    >
      {(frame, { isStatic }) =>
        isStatic ? (
          <div className="flex flex-col gap-4">
            {RUNS.map((run, i) => (
              // One log is enough in the still picture, which shows all three days.
              <Day key={run.day.id} index={i} shown={run.result.steps.length + 1} log={i === RUNS.length - 1} />
            ))}
          </div>
        ) : (
          // Every day sits in the same cell, so the box doesn't change height between them.
          <div className="grid">
            {RUNS.map((run, i) => (
              <div key={run.day.id} className={`min-w-0 [grid-area:1/1] ${i === FRAMES[frame].day ? "" : "invisible"}`}>
                <Day index={i} shown={i === FRAMES[frame].day ? FRAMES[frame].shown : 0} />
              </div>
            ))}
          </div>
        )
      }
    </AnimFrame>
  );
}
