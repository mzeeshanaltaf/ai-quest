"use client";

import { motion } from "motion/react";
import { Circle, CircleCheck, CircleX, ArrowDown } from "lucide-react";
import { resultText } from "@/components/agents/describe";
import { ANIMATION_PLAN, OFFER_REFUND, PLAN_GOAL, soldOut } from "@/data/topics/ai-agents/plans";
import { TOOLS } from "@/data/topics/ai-agents/tools";
import { WORLD } from "@/data/topics/ai-agents/world";
import { replan } from "@/lib/agents/plan";
import { executeCall } from "@/lib/agents/tools";
import AnimFrame from "./AnimFrame";

const CHANGED = replan(ANIMATION_PLAN, ["lookup", "stock"], { remove: ["replace"], add: [OFFER_REFUND] });
const STOCK = executeCall(TOOLS, { id: "plan", name: "check_stock", args: { sku: "TR-2" } }, soldOut(WORLD, "TR-2")).result;
/** The four planned notes, and the one replanning adds. */
const NOTES = [...ANIMATION_PLAN, OFFER_REFUND];
const GONE = new Set(CHANGED.removed.map((s) => s.id));

/** The frame from which each note is ticked. */
const DONE_FROM: Record<string, number> = { lookup: 2, stock: 3, draft: 5, refund: 6 };
const REPLAN = 4;
const FRAMES = 7;

export default function PlanBoard() {
  return (
    <AnimFrame
      label={`The goal "${PLAN_GOAL}" splits into four steps: look up the order, check stock, draft a reply, send a replacement. The stock check finds none: ${resultText(STOCK)}. The planner strikes out "send a replacement" and adds "offer a refund (needs approval)".`}
      caption="A plan is data: steps in order, ticked off as they finish, and changed when the facts change."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3500 : f === REPLAN ? 2600 : 1400)}
    >
      {(frame, { isStatic }) => {
        const fade = (shown: boolean) => ({
          initial: false as const,
          animate: { opacity: shown ? 1 : 0 },
          transition: { duration: isStatic ? 0 : 0.3 },
        });
        return (
          <div className="flex flex-col gap-2">
            <p className="mx-auto rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-1.5 text-center font-semibold">{PLAN_GOAL}</p>
            <ArrowDown aria-hidden className="mx-auto size-4 text-soft" />
            <ol className="flex flex-col gap-2">
              {NOTES.map((note) => {
                const struck = frame >= REPLAN && GONE.has(note.id);
                const done = frame >= (DONE_FROM[note.id] ?? Infinity);
                const Icon = struck ? CircleX : done ? CircleCheck : Circle;
                return (
                  <motion.li
                    key={note.id}
                    {...fade(note.id === OFFER_REFUND.id ? frame >= REPLAN : frame >= 1)}
                    className={`flex items-start gap-2 rounded-control border-2 px-3 py-1.5 text-[15px] ${
                      note.id === OFFER_REFUND.id ? "border-ink bg-intermediate-light/40" : "border-line-strong"
                    }`}
                  >
                    <Icon aria-hidden className={`mt-0.5 size-4 shrink-0 ${done && !struck ? "text-brand-ink" : "text-soft"}`} />
                    <span className="min-w-0">
                      <span className={struck ? "text-soft line-through" : "font-semibold"}>{note.text}</span>
                      <span className="block font-mono text-xs text-soft">{note.tool}</span>
                    </span>
                  </motion.li>
                );
              })}
            </ol>
            <motion.p {...fade(frame >= 3)} className="rounded-control border border-[#e0606a] bg-[#ffe9e8] px-3 py-1.5 text-sm">
              <span className="font-semibold">Stock: </span>
              {resultText(STOCK)}. No tent to send, so replan.
            </motion.p>
          </div>
        );
      }}
    </AnimFrame>
  );
}
