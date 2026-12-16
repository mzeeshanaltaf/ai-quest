"use client";

import { motion } from "motion/react";
import { Check, Lock, Minus, X } from "lucide-react";
import { ENDPOINT_REQUESTS } from "@/data/topics/ai-app-engineering/demos";
import { PIPELINE, type PipelineRun, type StageId } from "@/lib/appeng/api";
import AnimFrame from "./AnimFrame";

const [GOOD, BAD] = ENDPOINT_REQUESTS.map((r) => ({ ...r, run: r.run() }));
const STOP = PIPELINE.findIndex((s) => s.id === BAD.run.stoppedAt);

/** 0 nothing; then the good request's stations and reply; then the bad one's and its error. */
const REPLY_AT = PIPELINE.length + 1;
const FRAMES = REPLY_AT + STOP + 3;

function Mark({ run, stage, shown }: { run: PipelineRun; stage: StageId; shown: boolean }) {
  const failed = run.stoppedAt === stage;
  const passed = run.passed.includes(stage);
  const Icon = failed ? X : passed ? Check : Minus;
  return (
    <span className="flex justify-center">
      <motion.span initial={false} animate={{ opacity: shown ? 1 : 0 }}>
        <Icon className={`size-5 ${failed ? "text-[#a5262f]" : passed ? "text-brand-ink" : "text-soft"}`} />
      </motion.span>
    </span>
  );
}

export default function EndpointBlueprint() {
  return (
    <AnimFrame
      label={`A request to POST /v1/replies passes through the API's stations in order: ${PIPELINE.map((s) => s.label).join(", ")}. It leaves as a reply with status ${GOOD.run.response.status}. A second request that also sends a system_prompt field is stopped at the schema check with status ${BAD.run.response.status}, and the error names the field.`}
      caption="Every request takes the same path. The first station that says no decides the status, and nothing after it runs."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === REPLY_AT || f === FRAMES - 1 ? 2800 : 650)}
    >
      {(frame) => {
        const good = (i: number) => frame > i;
        const bad = (i: number) => frame > REPLY_AT + i;
        return (
          <div className="flex flex-col gap-2 text-sm">
            <div className="grid gap-1.5 sm:grid-cols-2">
              {[GOOD, BAD].map((request, i) => (
                <p key={request.id} className="min-w-0 rounded-control border-2 border-ink bg-intermediate-light/50 px-2.5 py-1.5">
                  <span className="font-semibold">Request {i + 1}</span>
                  <span className="block font-mono text-xs wrap-anywhere">{request.shown}</span>
                </p>
              ))}
            </div>

            <ul className="rounded-card border border-line">
              <li className="grid grid-cols-[1fr_2rem_2rem] items-center border-b border-line px-3 py-1 text-xs font-semibold text-soft">
                <span>Station</span>
                <span className="text-center">1</span>
                <span className="text-center">2</span>
              </li>
              {PIPELINE.map((station, i) => (
                <li key={station.id} className="grid grid-cols-[1fr_2rem_2rem] items-center px-3 py-0.5">
                  <span className="flex items-center gap-1.5">
                    {station.serverOnly && <Lock className="size-3.5" />}
                    {station.label}
                    {station.serverOnly && <span className="text-xs text-soft">server only</span>}
                  </span>
                  <Mark run={GOOD.run} stage={station.id} shown={good(i)} />
                  {/* Stations after the one that said no are never reached. */}
                  <Mark run={BAD.run} stage={station.id} shown={bad(Math.min(i, STOP))} />
                </li>
              ))}
            </ul>

            <div className="grid gap-1.5 sm:grid-cols-2">
              {[
                { run: GOOD.run, shown: frame >= REPLY_AT },
                { run: BAD.run, shown: frame >= FRAMES - 1 },
              ].map(({ run, shown }, i) => (
                <motion.div
                  key={i}
                  initial={false}
                  animate={{ opacity: shown ? 1 : 0 }}
                  className={`min-w-0 rounded-control border-2 px-2.5 py-1.5 ${run.stoppedAt ? "border-[#e0606a]" : "border-brand-dark"}`}
                >
                  <p className="flex items-center gap-1 font-semibold">
                    {run.stoppedAt ? <X className="size-4 text-[#a5262f]" /> : <Check className="size-4 text-brand-ink" />}
                    {run.response.status} {run.stoppedAt ? "rejected, no model call" : "reply"}
                  </p>
                  <pre className="mt-0.5 font-mono text-[11px] leading-snug break-words whitespace-pre-wrap">
                    {JSON.stringify(run.response.body, null, 1)}
                  </pre>
                </motion.div>
              ))}
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
