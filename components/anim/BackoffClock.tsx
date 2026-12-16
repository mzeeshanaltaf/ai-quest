"use client";

import { motion } from "motion/react";
import { CircleCheck, Clock, KeyRound, OctagonAlert, TriangleAlert, X } from "lucide-react";
import { LOST_REFUND } from "@/data/topics/ai-agents/failures";
import { TOOLS } from "@/data/topics/ai-agents/tools";
import { WORLD } from "@/data/topics/ai-agents/world";
import { callWithRetries, runOnce } from "@/lib/agents/retry";
import { executeCall } from "@/lib/agents/tools";
import { seededRandom } from "@/lib/random";
import AnimFrame from "./AnimFrame";

const POLICY = { maxAttempts: 4, baseSeconds: 1, capSeconds: 8, jitter: true };
const BUSY = callWithRetries(["503", "503", "503", "ok"], POLICY, seededRandom(11));
const WRONG = callWithRetries(["400"], POLICY, seededRandom(11));

/** The refund's reply is lost, so it is sent again. Returns what the ledger holds afterwards. */
function sendTwice(key: string | undefined) {
  const store = new Map<string, true>();
  let world = WORLD;
  for (let attempt = 0; attempt < 2; attempt++) {
    runOnce(store, key, () => {
      world = executeCall(TOOLS, { id: "refund", ...LOST_REFUND }, world).world;
      return true as const;
    });
  }
  return world.refunds;
}

const LEDGERS = [
  { title: "Retried without a key", Icon: X, refunds: sendTwice(undefined) },
  { title: "Retried with an idempotency key", Icon: KeyRound, refunds: sendTwice("A-10234-pole") },
];
const AMOUNT = (LOST_REFUND.args as { amount: number }).amount;

const seconds = (value: number) => `${value.toFixed(1)} s`;

/** One frame per attempt of the first row, then the bad request, then the two ledgers. */
const FRAMES = BUSY.attempts.length + 3;

export default function BackoffClock() {
  return (
    <AnimFrame
      label={`Row one: a call fails with error 503, waits about one second, fails, waits about two, fails, waits about four, then succeeds. Row two: error 400 stops at once, because it won't fix itself. Row three: a $${AMOUNT} refund times out. Retried without a key, the ledger holds two refunds. With an idempotency key it holds one.`}
      caption="Wait longer each time, don't retry what can't succeed, and make writes safe to repeat."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 4000 : 1300)}
    >
      {(frame, { isStatic }) => {
        const fade = (from: number) => ({
          initial: false as const,
          animate: { opacity: frame >= from ? 1 : 0 },
          transition: { duration: isStatic ? 0 : 0.3 },
        });
        const stopAt = BUSY.attempts.length;
        return (
          <div className="flex flex-col gap-3">
            <div className="rounded-control border border-line p-3">
              <p className="text-sm font-semibold">A busy service</p>
              <ol className="mt-1 flex flex-col gap-1 text-sm">
                {BUSY.attempts.map((attempt, i) => (
                  <motion.li key={i} {...fade(i)} className="flex flex-wrap items-center gap-x-2">
                    <span className="w-12 font-mono text-xs text-soft tabular-nums">{seconds(attempt.at)}</span>
                    {attempt.outcome === "ok" ? (
                      <CircleCheck aria-hidden className="size-4 text-brand-ink" />
                    ) : (
                      <TriangleAlert aria-hidden className="size-4 text-[#a5262f]" />
                    )}
                    <span className="font-semibold">{attempt.outcome === "ok" ? "Success" : `Error ${attempt.outcome}`}</span>
                    {attempt.wait !== undefined && (
                      <span className="flex items-center gap-1 text-soft">
                        <Clock aria-hidden className="size-3.5" />
                        wait {seconds(attempt.wait)}
                      </span>
                    )}
                  </motion.li>
                ))}
              </ol>
            </div>
            <motion.div {...fade(stopAt)} className="rounded-control border border-line p-3">
              <p className="text-sm font-semibold">A bad request</p>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm">
                <OctagonAlert aria-hidden className="size-4 text-[#a5262f]" />
                <span className="font-semibold">Error {WRONG.attempts[0].outcome}: invalid order ID</span>
                <span className="text-soft">Stop at once: it won&apos;t fix itself.</span>
              </p>
            </motion.div>
            <div className="grid gap-2 sm:grid-cols-2">
              {LEDGERS.map(({ title, Icon, refunds }, i) => (
                <motion.div key={title} {...fade(stopAt + 1 + i)} className="rounded-control border-2 border-ink p-2">
                  <p className="flex items-center gap-1.5 text-sm font-semibold">
                    <Icon aria-hidden className="size-4" />
                    {title}
                  </p>
                  <p className="text-xs text-soft">Ledger, after a ${AMOUNT} refund timed out:</p>
                  <ul className="mt-1 flex flex-col gap-1 font-mono text-xs">
                    {refunds.map((r, n) => (
                      <li key={r.id} className={`flex items-center gap-1.5 rounded px-2 py-1 ${n ? "border border-[#e0606a] bg-[#ffe9e8]" : "bg-mist"}`}>
                        {n > 0 && <TriangleAlert aria-label="Paid twice:" className="size-3.5 shrink-0 text-[#a5262f]" />}
                        {r.id} {r.order_id} ${r.amount}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
