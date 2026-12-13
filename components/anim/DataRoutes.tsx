"use client";

import { motion } from "motion/react";
import { Cloud, Cpu, Wrench } from "lucide-react";
import { exampleCost } from "@/data/facts";
import AnimFrame from "./AnimFrame";

/** Tokens in and out for one request, to run the meter. */
const INPUT = 1500;
const OUTPUT = 500;
const REQUESTS = 3;
/** Each request is three frames: leaving, being processed, coming back. */
const FRAMES = REQUESTS * 3 + 1;

export default function DataRoutes() {
  return (
    <AnimFrame
      label="Two ways to run a model. With a hosted API, each request leaves the company, crosses the internet to the provider and back, while a per-token meter counts up. Self-hosted, the request stays inside the company, a GPU processes it and somebody has to maintain it."
      caption="A hosted API sends your data out and bills per token. Running the model yourself keeps data inside, and hands you the hardware and the upkeep."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 2600 : 750)}
    >
      {(frame, { isStatic, playing }) => {
        const step = frame % 3;
        const done = Math.min(REQUESTS, Math.floor((frame + 1) / 3));
        const working = frame < FRAMES - 1 && step === 1;
        const moving = { duration: isStatic ? 0 : 0.7 };
        const packet = "absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-sm border-2 border-ink";
        return (
          <div className="mx-auto grid max-w-lg gap-3 sm:grid-cols-2">
            <div className="rounded-card border border-line p-3">
              <p className="text-sm font-semibold">A · Hosted API</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="rounded-control border-2 border-ink px-2 py-2 text-xs font-semibold">Company</span>
                <span className="relative h-10 flex-1">
                  <span className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-line-strong" />
                  <motion.span
                    className={`${packet} bg-intermediate`}
                    initial={isStatic ? false : undefined}
                    animate={{ left: step === 1 ? "92%" : "8%", opacity: isStatic || frame === FRAMES - 1 ? 0 : 1 }}
                    transition={moving}
                  />
                </span>
                <span className={`grid size-12 place-items-center rounded-full ${working ? "bg-advanced" : "bg-mist"}`}>
                  <Cloud className="size-6" />
                </span>
              </div>
              <p className="mt-1 text-center text-xs text-soft">over the internet</p>
              <dl className="mt-2 rounded-control border border-dashed border-line-strong px-2 py-1 font-mono text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-soft">tokens</dt>
                  <dd>{(done * (INPUT + OUTPUT)).toLocaleString("en-US")}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-soft">bill</dt>
                  <dd>${(done * exampleCost(INPUT, OUTPUT)).toFixed(3)}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-card border-2 border-ink p-3">
              <p className="text-sm font-semibold">B · Self-hosted</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="rounded-control border-2 border-ink px-2 py-2 text-xs font-semibold">App</span>
                <span className="relative h-10 flex-1">
                  <span className="absolute inset-x-0 top-1/2 border-t-2 border-line-strong" />
                  <motion.span
                    className={`${packet} bg-brand`}
                    initial={isStatic ? false : undefined}
                    animate={{ left: step === 1 ? "92%" : "8%", opacity: isStatic || frame === FRAMES - 1 ? 0 : 1 }}
                    transition={moving}
                  />
                </span>
                <span className={`grid size-12 place-items-center rounded-control ${working ? "bg-brand" : "bg-mist"}`}>
                  <Cpu className="size-6" />
                </span>
              </div>
              <p className="mt-1 text-center text-xs text-soft">never leaves the company</p>
              <p className="mt-2 flex items-center justify-center gap-2 rounded-control border border-dashed border-line-strong px-2 py-1 text-xs">
                <Wrench className={`size-4 shrink-0 ${playing ? "animate-pulse" : ""}`} />
                GPU, updates and monitoring are yours
              </p>
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
