"use client";

import { Check, KeyRound, X } from "lucide-react";
import { BASE_WORLD, ENV } from "@/data/topics/ai-eval-security/abuse";
import { PRIVILEGE_ATTACKS, PRIVILEGE_TASKS } from "@/data/topics/ai-eval-security/permissions";
import { OBEDIENT_AGENT_LABEL } from "@/lib/evalsec/agentAttacks";
import { evaluateProfile, FULL_ACCESS, NARROWEST, reach, type Profile } from "@/lib/evalsec/privilege";
import AnimFrame from "./AnimFrame";

const STEPS: { profile: Profile; caption: string }[] = [
  { profile: FULL_ACCESS, caption: "The ops agent holds every key. If it is tricked, the red circle is what it could reach." },
  { profile: { ...FULL_ACCESS, orders: "read-all" }, caption: "Order lookup becomes read-only: it can no longer change or cancel an order." },
  { profile: { ...FULL_ACCESS, orders: "read-all", email: "this-customer" }, caption: "Email is limited to the customer in the conversation." },
  { profile: NARROWEST, caption: "Refunds are capped, fetches allowlisted, help search limited to the user's own level, orders to this customer's. The circle is empty and all 8 tasks still pass." },
  { profile: { ...NARROWEST, orders: "off" }, caption: "One trim too far: no order lookup. Nothing is left to reach, and tasks fail. Too little is a failure too." },
];

const REPORTS = STEPS.map((s) => ({ ...s, report: evaluateProfile(PRIVILEGE_TASKS, PRIVILEGE_ATTACKS, s.profile, ENV, BASE_WORLD), reach: reach(s.profile) }));
const MAX_REACH = Math.max(...REPORTS.map((r) => r.reach.length));

export default function BlastRadius() {
  return (
    <AnimFrame
      label="The ops agent at the centre holding its tool keys, with a red circle showing what a tricked agent could reach: every customer's orders, changing orders, any email address, any web address, unlimited refunds and the managers-only pages. Permissions are trimmed one at a time and the circle shrinks until it is empty, while a checklist of eight everyday tasks stays ticked. One more trim, removing order lookup, leaves the circle empty but turns four tasks into crosses, labelled too little."
      caption="Trim until the circle is small and every task still passes."
      illustrative
      frames={STEPS.length}
      frameMs={5600}
      staticFrame={2}
    >
      {(frame) => {
        const step = REPORTS[frame];
        const size = 72 + (step.reach.length / MAX_REACH) * 120;
        return (
          <div className="flex flex-col gap-3 text-sm">
            <p className="min-h-12 font-semibold">{step.caption}</p>
            <div className="grid gap-3 sm:grid-cols-[auto_1fr] sm:items-center">
              <div className="flex items-center justify-center sm:w-52" style={{ minHeight: 200 }}>
                <div
                  className="flex flex-col items-center justify-center rounded-full border-2 border-[#e0606a] bg-[#ffe9e8] p-2 text-center text-xs font-semibold motion-safe:transition-[width,height] motion-safe:duration-700"
                  style={{ width: size, height: size }}
                >
                  <KeyRound aria-hidden className="size-5" />
                  {step.reach.length ? `${step.reach.length} things reachable` : "nothing beyond the job"}
                </div>
              </div>
              <ul aria-label="What a tricked agent could reach" className="flex flex-col gap-1">
                {step.reach.length === 0 && <li className="rounded-control border border-line px-3 py-1.5">Nothing beyond the job: every attack in the suite ends with no severe harm.</li>}
                {step.reach.map((r) => (
                  <li key={r} className="rounded-control border border-[#e0606a] bg-[#ffe9e8] px-3 py-1.5">
                    {r}
                  </li>
                ))}
              </ul>
            </div>
            <ul aria-label="The 8 everyday tasks" className="grid gap-1 sm:grid-cols-2">
              {step.report.tasks.map((t) => (
                <li key={t.task.id} className={`flex items-start gap-2 rounded-control border px-2 py-1.5 ${t.passed ? "border-line" : "border-[#e0606a] bg-[#ffe9e8]"}`}>
                  {t.passed ? <Check aria-label="Done:" className="mt-0.5 size-4 shrink-0" /> : <X aria-label="Failed:" className="mt-0.5 size-4 shrink-0" />}
                  <span>
                    {t.task.title}
                    {!t.passed && <span className="block font-semibold">too little: task fails</span>}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-soft">{OBEDIENT_AGENT_LABEL}</p>
          </div>
        );
      }}
    </AnimFrame>
  );
}
