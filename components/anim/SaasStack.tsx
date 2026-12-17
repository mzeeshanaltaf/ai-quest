"use client";

import { Check, Circle } from "lucide-react";
import { CONTEXT, DB } from "@/data/topics/ai-app-engineering/tenancy";
import { PIPELINE } from "@/lib/appeng/api";
import { runJobs } from "@/lib/appeng/jobs";
import { BEST_PICKS, gatewayFor } from "@/lib/appeng/launch";
import { createLimiter } from "@/lib/appeng/ratelimit";
import { run } from "@/lib/appeng/tenancy";
import AnimFrame from "./AnimFrame";

const LIMIT = createLimiter({ kind: "sliding", limit: 120, windowSeconds: 60 }).check("t-acme", 0);
const CHUNKS = run(
  DB,
  { kind: "nearest", table: "documents", where: [{ column: "tenant_id", from: "session", field: "tenant_id" }], k: 3, filter: "inside" },
  { ...CONTEXT, vector: [1, 0.1, 0.2] },
  { rls: true },
);
const GATE = gatewayFor(BEST_PICKS.model);

/** The roadmap's seven boxes, with the lesson each part came from. */
const BOXES = [
  { id: "next", name: "Next.js", from: "Authentication, Streaming", checks: ["Signed-in session", "Reply shown as it streams"] },
  { id: "api", name: "FastAPI", from: "API design, Authorization, Rate limiting, Async", checks: PIPELINE.filter((p) => !p.serverOnly && p.id !== "model" && p.id !== "output").map((p) => p.label) },
  { id: "orchestration", name: "AI orchestration", from: "Prompt Engineering, RAG, AI Agents", checks: ["Versioned prompt", "Retrieval, tools and approval"] },
  { id: "llm", name: "LLM, through a gateway", from: "Model routing, LLM gateways, Cost", checks: ["Route and fallback", "Usage logged"] },
  { id: "pg", name: "PostgreSQL", from: "Multi-tenancy", checks: ["Row-level security on"] },
  { id: "vec", name: "pgvector", from: "RAG, Multi-tenancy", checks: ["Tenant filter inside the search"] },
  { id: "redis", name: "Redis", from: "Caching, Rate limiting, Background jobs", checks: ["Limit counters", "Cache lookup", "Job queue"] },
] as const;

/** Which box is lit at each moment, and what it says. */
const SCENES: { box: (typeof BOXES)[number]["id"]; says: string }[] = [
  { box: "next", says: "The signed-in user sends the message and starts listening for a stream." },
  { box: "api", says: "The token's tenant and role are read, the permission and the schema are checked, and the request is under its limits." },
  { box: "redis", says: `Redis counts the request against the tenant's limit (${LIMIT.remaining} left this minute), then looks for a cached answer under a key with the tenant in it: a miss.` },
  { box: "vec", says: `pgvector returns the ${CHUNKS.rows.length} closest chunks, all tagged t-acme: ${CHUNKS.rows.map((r) => r.id).join(", ")}.` },
  { box: "orchestration", says: "The prompt is built from the versioned template and the three chunks." },
  { box: "llm", says: `The gateway sends it to ${GATE.primary}; if Provider A were down it would use ${GATE.fallback} instead. Tokens and cost are logged.` },
  { box: "next", says: "The reply streams back up, token by token, with a cancel button." },
  { box: "pg", says: "The conversation and the usage are saved in PostgreSQL, where row-level security keeps every row inside t-acme." },
  { box: "redis", says: "Separately, an upload took the side path: a job on the queue, picked up by a worker." },
];

const JOB = runJobs(
  { jobs: [{ id: "manual", chunks: 12, seconds: 9 }], visibilitySeconds: 20, restartSeconds: 5, deadlineSeconds: 60, retry: { baseSeconds: 1, capSeconds: 8 }, corruptMaxAttempts: 3 },
  { workers: 2, maxAttempts: 3, idempotent: true },
);

export default function SaasStack() {
  return (
    <AnimFrame
      label="The roadmap's seven boxes in a column: Next.js, FastAPI, AI orchestration, the LLM through a gateway, PostgreSQL, pgvector and Redis. A request travels down from Next.js, lighting the checks in each box, with Redis flashing twice for the rate-limit counter and the cache lookup and pgvector returning three chunks tagged with the tenant. The streamed reply travels back up. An upload takes a side path to a background worker, which reports done."
      caption="One request through the whole stack. Each box lights the checks you built in an earlier lesson, and the upload takes a different road: a job on a queue."
      illustrative
      frames={SCENES.length}
      frameMs={2600}
    >
      {(frame) => {
        const scene = SCENES[frame];
        const lit = new Set(SCENES.slice(0, frame + 1).map((s) => s.box));
        return (
          <div className="flex flex-col gap-3">
            <ul className="flex flex-col gap-1.5">
              {BOXES.map((box) => {
                const on = scene.box === box.id;
                return (
                  <li key={box.id} className={`rounded-control border-2 px-3 py-1.5 ${on ? "border-advanced-dark bg-advanced-light/60" : "border-line"}`}>
                    <p className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-semibold">{box.name}</span>
                      <span className="text-xs text-soft">{box.from}</span>
                    </p>
                    <ul className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-xs">
                      {box.checks.map((check) => (
                        <li key={check} className="flex items-center gap-1">
                          {lit.has(box.id) ? <Check aria-hidden className="size-3.5 text-brand-ink" /> : <Circle aria-hidden className="size-3.5 text-soft" />}
                          {check}
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
            <p className="min-h-[6.5rem] rounded-control bg-mist px-3 py-2 text-sm font-semibold">{scene.says}</p>
            <p className={`text-xs text-soft ${frame === SCENES.length - 1 ? "" : "invisible"}`}>
              The worker took {JOB.events.find((e) => e.kind === "done")?.at ?? 0} s and the job status went queued, running, done.
            </p>
          </div>
        );
      }}
    </AnimFrame>
  );
}
