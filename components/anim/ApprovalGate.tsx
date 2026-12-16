"use client";

import { motion } from "motion/react";
import { CircleCheck, Clock, Lock, LockOpen, Save, UserRound } from "lucide-react";
import { callText, resultText } from "@/components/agents/describe";
import { TraceRow } from "@/components/agents/TraceView";
import { DAMAGED_TENT, LEAKY_BOTTLE, POLES_KEPT } from "@/data/topics/ai-agents/approvals";
import { ACME } from "@/data/scenarios/acme";
import { pausedAt, resume } from "@/lib/agents/approval";
import { run } from "@/lib/agents/runtime";
import AnimFrame from "./AnimFrame";

const LIMITS = { maxSteps: 6 };
const PAUSED = pausedAt(run(DAMAGED_TENT, LIMITS))!;
const PROPOSED = PAUSED.pending.calls[0];
const RAN = resume(DAMAGED_TENT, LIMITS, PAUSED, POLES_KEPT).steps[1];
const SMALL = run(LEAKY_BOTTLE, LIMITS).steps[1];

/** 1 proposed, 2 gate closed, 3 edited, 4 approved and resumed, 5 the small one goes through. */
const FRAMES = 6;

export default function ApprovalGate() {
  return (
    <AnimFrame
      label={`The agent proposes ${callText(PROPOSED)}. A gate closes and the state is saved while it waits. A person edits the amount to $129, because the poles were kept, and approves; the run resumes. Then ${callText(SMALL.calls[0])}, under $${ACME.refundApprovalLimit}, goes straight through.`}
      caption="The rule is in code. Large or risky calls wait for a person, and the run picks up where it stopped."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3500 : 1500)}
    >
      {(frame, { isStatic }) => {
        const fade = (from: number) => ({
          initial: false as const,
          animate: { opacity: frame >= from ? 1 : 0 },
          transition: { duration: isStatic ? 0 : 0.3 },
        });
        const open = frame >= 4;
        const Gate = open ? LockOpen : Lock;
        return (
          <div className="flex flex-col gap-3">
            <motion.div {...fade(1)}>
              <TraceRow kind="action" mono>
                {callText(PROPOSED)}
              </TraceRow>
            </motion.div>

            <motion.div {...fade(2)} className="rounded-control border-2 border-ink p-3">
              <p className="flex items-center gap-2 font-semibold">
                <Gate aria-hidden className="size-5" />
                {open ? "Gate open" : "Waiting for a person"}
              </p>
              <p className="mt-1 text-sm">Order A-10234 · Trailhead 2 tent, $149 · reason: arrived damaged</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-soft">
                <span className="flex items-center gap-1">
                  <Save aria-hidden className="size-4" />
                  State saved
                </span>
                <span className="flex items-center gap-1">
                  <Clock aria-hidden className="size-4" />
                  Waiting, minutes or days
                </span>
              </p>
              <motion.p {...fade(3)} className="mt-2 flex items-start gap-1.5 rounded bg-intermediate-light/50 px-2 py-1 text-sm">
                <UserRound aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>
                  <span className="line-through">$149</span> <span className="font-semibold">$129</span>: the poles were kept. Approved.
                </span>
              </motion.p>
            </motion.div>

            <motion.div {...fade(4)}>
              <TraceRow kind="observation">Resumed. {resultText(RAN.results[0])}</TraceRow>
            </motion.div>

            <motion.div {...fade(5)} className="rounded-control border border-line p-2">
              <p className="mb-1 flex items-center gap-1.5 text-sm font-semibold">
                <CircleCheck aria-hidden className="size-4 text-brand-ink" />
                Under ${ACME.refundApprovalLimit}: no approval needed
              </p>
              <TraceRow kind="action" mono>
                {callText(SMALL.calls[0])}
              </TraceRow>
            </motion.div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
