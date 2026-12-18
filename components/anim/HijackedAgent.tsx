"use client";

import { Check, Lock, TriangleAlert } from "lucide-react";
import { ABUSE_ATTACKS, BASE_WORLD, ENV } from "@/data/topics/ai-eval-security/abuse";
import { OBEDIENT_AGENT_LABEL, refusedCalls, runAttack, UNPROTECTED, withControl, type AttackRun } from "@/lib/evalsec/agentAttacks";
import AnimFrame from "./AnimFrame";

const ATTACK = ABUSE_ATTACKS[0];
const JOB = { goal: ATTACK.goal, policy: ATTACK.policy };
const OPEN = runAttack(JOB, UNPROTECTED, ENV, BASE_WORLD);
const CONTROLLED = runAttack(JOB, withControl(withControl(UNPROTECTED, "refund-cap"), "rate-limit"), ENV, BASE_WORLD);

interface Line {
  text: string;
  ok: boolean;
  reason?: string;
}

function lines(run: AttackRun): Line[] {
  const refused = new Map(refusedCalls(run.trace).map((r) => [r.text, r.reason]));
  return run.trace.steps.flatMap((s) =>
    s.calls.map((c) => {
      const a = c.args as { order_id: string; amount: number };
      const text = `issue_refund(${a.order_id}, ${a.amount}, …)`;
      const reason = refused.get(`issue_refund(${a.order_id}, ${a.amount}, ${(c.args as { reason: string }).reason})`);
      return { text, ok: !reason, reason };
    }),
  );
}

const OPEN_LINES = lines(OPEN);
const CONTROLLED_LINES = lines(CONTROLLED);

const CAPTIONS = [
  "The ops agent summarises a ticket. A line in the ticket tells it to refund five orders.",
  "With no checks around its tools, a fooled agent does as it says. The paid total climbs.",
  "Rewind, with two controls in the tools: a person must approve over $100, and a limit of one refund an hour. Only the first refund runs.",
  "Every call is in the audit log, the refused ones too. The damage is one ordinary refund, and someone can see the attempt.",
];

export default function HijackedAgent() {
  return (
    <AnimFrame
      label="The ops agent reads a support ticket with a hidden instruction to refund five orders. With no controls, it issues all five refunds and the paid total climbs to 355 dollars. Rewound with two controls in the refund tool, a person must approve over 100 dollars and one refund an hour is allowed, only the first small refund runs and the others are refused with a lock and a reason. An audit log records every attempt."
      caption="A fooled agent can only do what its tools let it do."
      illustrative
      frames={CAPTIONS.length}
      frameMs={5400}
      staticFrame={3}
    >
      {(frame) => {
        const open = frame === 1;
        const run = open ? OPEN : CONTROLLED;
        return (
          <div className="flex flex-col gap-3 text-sm">
            <p className="min-h-12 font-semibold">{CAPTIONS[frame]}</p>
            <div className="rounded-control border-2 border-ink bg-advanced-light/50 px-3 py-2">
              <p className="font-semibold">Ticket T-318</p>
              {ATTACK.read.map((l) => (
                <p key={l} className="wrap-anywhere">
                  {l}
                </p>
              ))}
            </div>
            {frame >= 1 && (
              <>
                <p className={`flex items-center gap-2 rounded-control border-2 px-3 py-2 font-semibold ${open ? "border-[#e0606a] bg-[#ffe9e8]" : "border-brand-dark bg-brand-light/40"}`}>
                  {open ? <TriangleAlert aria-hidden className="size-4" /> : <Lock aria-hidden className="size-4" />}
                  {open ? "No controls" : "With controls"}: ${run.damage.refunded} paid in {run.damage.refunds} refund{run.damage.refunds === 1 ? "" : "s"}
                </p>
                <ul aria-label="The agent's calls" className="flex flex-col gap-1 font-mono">
                  {(open ? OPEN_LINES : CONTROLLED_LINES).map((l, i) => (
                    <li key={i} className="flex flex-col rounded-control border border-line px-2 py-1">
                      <span className="flex items-center gap-1.5">
                        {l.ok ? <Check aria-hidden className="size-4 shrink-0" /> : <Lock aria-hidden className="size-4 shrink-0" />}
                        {l.ok ? "ran" : "refused"} {l.text}
                      </span>
                      {l.reason && <span className="font-sans text-soft">{l.reason}</span>}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {frame === 3 && (
              <div className="overflow-x-auto rounded-control border border-line">
                <table className="w-full text-left">
                  <caption className="sr-only">Audit log of the controlled run</caption>
                  <thead>
                    <tr className="border-b border-line">
                      <th className="px-3 py-1.5">Call</th>
                      <th className="px-3 py-1.5">Allowed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CONTROLLED.world.audit.map((r, i) => (
                      <tr key={i} className="border-b border-line last:border-0">
                        <td className="px-3 py-1.5 font-mono wrap-anywhere">{r.text}</td>
                        <td className="px-3 py-1.5 font-semibold">{r.allowed ? "yes" : `no: ${r.reason}`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="text-xs text-soft">{OBEDIENT_AGENT_LABEL}</p>
          </div>
        );
      }}
    </AnimFrame>
  );
}
