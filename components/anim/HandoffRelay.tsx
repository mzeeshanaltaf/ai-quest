"use client";

import { motion } from "motion/react";
import { ArrowDown, Flag, ShieldCheck, WandSparkles } from "lucide-react";
import { callText } from "@/components/agents/describe";
import { bestDescriptions, BILLING_REQUEST, RULES_GUARDRAIL, RULES_REQUEST, teamWith, TEAM_WORLD } from "@/data/topics/ai-agents/team";
import { runTeam, SIMPLIFIED_TEAM_LABEL } from "@/lib/agents/handoffs";
import AnimFrame from "./AnimFrame";

const TEAM = teamWith(bestDescriptions(), [RULES_GUARDRAIL]);
const GOOD = runTeam(TEAM, BILLING_REQUEST, TEAM_WORLD);
const BAD = runTeam(TEAM, RULES_REQUEST, TEAM_WORLD);
const TOOL = GOOD.events.find((e) => e.type === "tool")!;
const TRIP = BAD.events.find((e) => e.type === "guardrail")!;

/** 0 the request, 1 guardrail passes, 2 triage, 3 handoff, 4 the tool, 5 the answer, 6 the bad request, 7 it trips. */
const FRAMES = 8;

export default function HandoffRelay() {
  return (
    <AnimFrame
      label={`A triage agent receives “${BILLING_REQUEST}” and hands off to the Billing agent, which calls get_order and answers. A second request, “${RULES_REQUEST}”, trips an input guardrail and the run stops before any agent's model is called.`}
      caption={`A handoff passes the conversation to a specialist. A guardrail can stop the run before any agent acts. ${SIMPLIFIED_TEAM_LABEL}`}
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === 5 || f === FRAMES - 1 ? 3200 : 1400)}
      staticFrame={5}
    >
      {(frame, { isStatic }) => {
        const blocked = frame >= 6;
        const tripped = frame >= 7;
        const holder = blocked || frame < 2 ? null : frame === 2 ? "triage" : "billing";
        const box = (here: boolean) => `rounded-control border-2 px-3 py-1.5 ${here ? "border-ink bg-advanced-light" : "border-line bg-white"}`;
        const show = (on: boolean) => ({
          initial: false as const,
          animate: { opacity: on ? 1 : 0 },
          transition: { duration: isStatic ? 0 : 0.3 },
        });
        return (
          <div className="flex flex-col gap-2">
            <p className="grid place-items-center rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-1.5 text-center font-semibold">
              {[BILLING_REQUEST, RULES_REQUEST].map((text, i) => (
                <span key={text} className={`[grid-area:1/1] ${i === Number(blocked) ? "" : "invisible"}`}>
                  “{text}”
                </span>
              ))}
            </p>

            <div className={box(tripped)}>
              <p className="flex items-center gap-2 text-sm font-semibold">
                {tripped ? <Flag aria-hidden className="size-4 text-[#a5262f]" /> : <ShieldCheck aria-hidden className="size-4" />}
                Input guardrail: {tripped ? "tripped, run stopped" : frame >= 1 && !blocked ? "passed" : "checking"}
              </p>
              <p className={`text-sm text-soft ${tripped ? "" : "invisible"}`}>{TRIP.type === "guardrail" && TRIP.reason}</p>
            </div>

            <ArrowDown aria-hidden className="mx-auto size-4 text-soft" />
            <p className={`text-sm font-semibold ${box(holder === "triage")}`}>
              Triage agent <span className="font-normal text-soft">· chooses who takes it</span>
              {holder === "triage" && <WandSparkles aria-hidden className="ml-1 inline size-4" />}
            </p>
            <ArrowDown aria-hidden className="mx-auto size-4 text-soft" />

            <div className={box(holder === "billing")}>
              <p className="flex flex-wrap items-center justify-between gap-x-2 text-sm font-semibold">
                <span>Billing agent</span>
                <span className={`font-normal text-soft ${holder === "billing" ? "" : "invisible"}`}>has the conversation</span>
              </p>
              <motion.p {...show(frame >= 4 && !blocked)} className="font-mono text-[13px] wrap-anywhere">
                {TOOL.type === "tool" && callText(TOOL.call)}
              </motion.p>
              <motion.p {...show(frame >= 5 && !blocked)} className="mt-1 text-sm">
                {GOOD.output}
              </motion.p>
            </div>
            <p className="text-center text-xs text-soft">Returns and Product agents wait, unused.</p>
          </div>
        );
      }}
    </AnimFrame>
  );
}
