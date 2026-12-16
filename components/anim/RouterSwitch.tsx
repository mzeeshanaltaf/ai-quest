"use client";

import { motion } from "motion/react";
import { CircleHelp, Split, UserRound } from "lucide-react";
import { ANIMATION_REQUESTS, ANIMATION_THRESHOLD, LANE_IDS, LANES } from "@/data/topics/ai-agents/routes";
import { route } from "@/lib/agents/router";
import AnimFrame from "./AnimFrame";

const ROUTED = ANIMATION_REQUESTS.map((request) => ({ request, to: route(request.text, request, { threshold: ANIMATION_THRESHOLD }) }));
const QUESTION = "“Would you like your money back, or a new one?”";

export default function RouterSwitch() {
  return (
    <AnimFrame
      label={`Requests drop into a router and slide onto labelled tracks: billing, product, small talk and a person. One request could mean two things. The classifier's confidence is below ${ANIMATION_THRESHOLD}, so it comes out as unsure and gets a clarifying question.`}
      caption="A router picks the path. When it isn't sure, it asks instead of guessing."
      illustrative
      frames={ROUTED.length}
      frameMs={(f) => (f === ROUTED.length - 1 ? 3500 : 1600)}
    >
      {(frame, { isStatic }) => {
        const { request, to } = ROUTED[frame];
        const unsure = ROUTED.some((r, i) => i <= frame && r.to.lane === null);
        return (
          <div className="flex flex-col gap-2">
            {/* Every request sits in the same cell, so the box is as tall as the longest from the start. */}
            <p className="grid place-items-center rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-1.5 text-center font-semibold">
              {ROUTED.map((r, i) => (
                <span key={r.request.id} className={`[grid-area:1/1] ${i === frame ? "" : "invisible"}`}>
                  “{r.request.text}”
                </span>
              ))}
            </p>
            <p className="flex items-center justify-center gap-2 text-sm font-semibold">
              <Split aria-hidden className="size-4" />
              Router: {LANES[request.label].label.toLowerCase()}, confidence {request.confidence.toFixed(2)}
            </p>
            <ul className="flex flex-col gap-1.5">
              {LANE_IDS.map((lane) => {
                const here = to.lane === lane;
                return (
                  <li key={lane} className={`rounded-control border-2 px-3 py-1 ${here ? "border-ink" : "border-line"}`}>
                    <p className="flex flex-wrap items-center justify-between gap-x-2 text-sm">
                      <span className="flex items-center gap-1.5 font-semibold">
                        {lane === "person" && <UserRound aria-hidden className="size-4" />}
                        {LANES[lane].label}
                      </span>
                      <span className="text-xs text-soft">{LANES[lane].gets}</span>
                    </p>
                    <p className="min-h-5 text-sm">
                      {ROUTED.map((r, i) =>
                        r.to.lane === lane ? (
                          <motion.span
                            key={r.request.id}
                            className="block"
                            initial={false}
                            animate={i <= frame ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
                            transition={{ duration: isStatic ? 0 : 0.3 }}
                          >
                            {r.request.text}
                          </motion.span>
                        ) : null,
                      )}
                    </p>
                  </li>
                );
              })}
              <li className={`rounded-control border-2 border-dashed px-3 py-1 ${to.lane === null ? "border-ink" : "border-line-strong"}`}>
                <p className="flex items-center gap-1.5 text-sm font-semibold">
                  <CircleHelp aria-hidden className="size-4" />
                  Unsure (below {ANIMATION_THRESHOLD})
                </p>
                <p className={`text-sm ${unsure ? "" : "invisible"}`}>Ask: {QUESTION}</p>
              </li>
            </ul>
          </div>
        );
      }}
    </AnimFrame>
  );
}
