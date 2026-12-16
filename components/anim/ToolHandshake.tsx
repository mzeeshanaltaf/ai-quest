"use client";

import { motion } from "motion/react";
import { Bot, Table, Wrench } from "lucide-react";
import { TraceRow } from "@/components/agents/TraceView";
import { callText, resultText } from "@/components/agents/describe";
import { formatDay, runTask, WHERE_ORDER } from "@/data/topics/ai-agents/tasks";
import type { OrderData } from "@/data/topics/ai-agents/tools";
import AnimFrame from "./AnimFrame";

const TRACE = runTask(WHERE_ORDER);
const CALL = TRACE.steps[0].calls[0];
const RESULT = TRACE.steps[0].results[0];
const ORDER = RESULT.data as OrderData;
const ANSWER = TRACE.steps[1].answer!;
const CARDS = ["get_order", "check_stock", "send_email"];

const FRAMES = 8;

export default function ToolHandshake() {
  return (
    <AnimFrame
      label={`A staff question, "${WHERE_ORDER.goal}". Without tools the model can only say it can't check orders, or guess. With three tools, it asks your code to call ${callText(CALL)}. Your code reads the orders table and sends the result back: delivered on ${formatDay(ORDER.delivered_at!)}. The model then answers: ${ANSWER}`}
      caption="The model asks. Your code does the work and hands back the result."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3500 : 1300)}
    >
      {(frame, { isStatic }) => {
        // Everything is laid out from the first frame and faded in, so nothing below moves.
        const show = (from: number) => ({
          initial: false as const,
          animate: { opacity: frame >= from ? 1 : 0 },
          transition: { duration: isStatic ? 0 : 0.3 },
        });
        return (
          <div className="flex flex-col gap-3">
            <p className="mx-auto rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-1.5 text-center font-semibold">
              “{WHERE_ORDER.goal}”
            </p>

            <motion.div {...show(1)} className="rounded-control border-2 border-dashed border-line-strong p-3">
              <p className="text-sm font-semibold">Without tools</p>
              <p className="mt-1 text-[15px]">“I can&apos;t check orders.”</p>
              <p className="text-[15px] text-soft">
                Or worse, a guess: <span className="line-through">“It should arrive in a few days.”</span>
              </p>
            </motion.div>

            <div className="rounded-control border-2 border-ink p-3">
              <p className="text-sm font-semibold">With tools</p>
              <motion.ul {...show(2)} className="mt-2 flex flex-wrap gap-2">
                {CARDS.map((name) => (
                  <li
                    key={name}
                    className={`flex items-center gap-1.5 rounded border px-2 py-1 font-mono text-xs ${
                      name === CALL.name && frame >= 3 ? "border-2 border-ink bg-intermediate-light" : "border-line-strong"
                    }`}
                  >
                    <Wrench aria-hidden className="size-3.5" />
                    {name}
                  </li>
                ))}
              </motion.ul>

              <motion.div {...show(3)} className="mt-3">
                <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-soft">
                  <Bot aria-hidden className="size-3.5" />
                  Model asks
                </p>
                <TraceRow kind="action" mono>
                  {callText(CALL)}
                </TraceRow>
              </motion.div>

              <motion.div {...show(4)} className="mt-2 rounded-control bg-mist px-3 py-2">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-soft">
                  <Table aria-hidden className="size-3.5" />
                  Your code reads the orders table
                </p>
                <p className="mt-1 font-mono text-xs">
                  {ORDER.order_id} · {ORDER.items[0].name} · ${ORDER.total} · {ORDER.delivered_at}
                </p>
              </motion.div>

              <motion.div {...show(5)} className="mt-2">
                <TraceRow kind="observation">{resultText(RESULT)}</TraceRow>
              </motion.div>

              <motion.div {...show(6)} className="mt-2">
                <TraceRow kind="answer">{ANSWER}</TraceRow>
              </motion.div>
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
