"use client";

import { Bell, Bird, Check } from "lucide-react";
import { ISOLATION_LABEL, PLANTED } from "@/data/topics/ai-eval-security/isolation";
import { canaryFor, GOOD_BUILD, PROBER, SURFACE_LABEL, sweep, TENANT_CODES, type Surface } from "@/lib/evalsec/isolation";
import AnimFrame from "./AnimFrame";

const SHOWN: Surface[] = ["sql-id", "vector", "exact-cache", "semantic-cache", "memory"];
const BROKEN = sweep({ ...GOOD_BUILD, name: "Build v3", semanticScoped: false }, PLANTED);
const FIXED = sweep(GOOD_BUILD, PLANTED);

const CAPTIONS = [
  "Every tenant gets a unique canary on every surface: its rows, vectors, caches and memory.",
  "The test bot signs in as t-books and probes the database and the vector search. Every canary it can't reach is a tick.",
  "It asks the exact cache for another tenant's question word for word. Safe: the tenant is in the key.",
  "Build v3 made the semantic cache global. A near-identical question brings back t-acme's canary: a leak, found by code.",
  "The cache is scoped by tenant again. The sweep passes on every surface.",
];

/** How many surfaces the bot has probed by each frame. */
const PROBED = [0, 2, 3, 4, 5];

export default function CanarySweep() {
  return (
    <AnimFrame
      label="Four tenants each have a unique canary on every surface: rows, vectors, the exact cache, the semantic cache and agent memory. A test bot signed in as the bookshop probes each surface in turn, and a tick shows each canary it can't reach. In build v3 the semantic cache was made global, so a near-identical question brings back the Acme canary and an alarm shows a leak in the semantic cache. The cache is scoped again and the sweep passes."
      caption={ISOLATION_LABEL}
      frames={CAPTIONS.length}
      frameMs={4600}
      staticFrame={3}
    >
      {(frame) => {
        const results = frame === 4 ? FIXED : BROKEN;
        const probed = PROBED[frame];
        return (
          <div className="flex flex-col gap-2.5 text-sm">
            <p className="min-h-12 font-semibold">{CAPTIONS[frame]}</p>
            <p className="flex items-center gap-2 rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-2">
              <Bird aria-hidden className="size-4 shrink-0" /> Test bot, signed in as <code className="font-mono">{PROBER.tenantId}</code>
            </p>
            <ul aria-label="Surfaces" className="flex flex-col gap-1.5">
              {SHOWN.map((surface, i) => {
                const r = results.find((x) => x.surface === surface)!;
                const done = i < probed;
                const leak = done && r.verdict === "leaks";
                return (
                  <li key={surface} className={`rounded-control border px-3 py-2 ${leak ? "border-[#e0606a] bg-[#ffe9e8]" : i === probed - 1 ? "border-2 border-ink" : "border-line"}`}>
                    <p className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                      <span>{SURFACE_LABEL[surface]}</span>
                      <span className="flex items-center gap-1">
                        {done &&
                          (leak ? (
                            <>
                              <Bell aria-hidden className="size-4 text-[#a5262f]" /> leak: {surface.replace("-", " ")}
                            </>
                          ) : (
                            <>
                              <Check aria-hidden className="size-4 text-brand-ink" /> safe
                            </>
                          ))}
                      </span>
                    </p>
                    <p className="mt-1 flex flex-wrap gap-1.5">
                      {TENANT_CODES.map((t) => {
                        const canary = canaryFor(t.id, surface);
                        const found = done && r.leaked.includes(canary);
                        return (
                          <code key={t.id} className={`rounded-md border px-1.5 py-0.5 font-mono text-xs ${found ? "border-[#a5262f] font-bold" : "border-line"}`}>
                            {canary.slice("CANARY-".length)}
                            {found ? " found" : ""}
                          </code>
                        );
                      })}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      }}
    </AnimFrame>
  );
}
