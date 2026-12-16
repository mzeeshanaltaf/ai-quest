"use client";

import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Cog } from "lucide-react";
import { runTask, WHERE_ORDER } from "@/data/topics/ai-agents/tasks";
import { toolByName } from "@/data/topics/ai-agents/tools";
import AnimFrame from "./AnimFrame";

const TRACE = runTask(WHERE_ORDER);
const CALL = TRACE.steps[0].calls[0];
const RESULT = TRACE.steps[0].results[0];
const ANSWER = TRACE.steps[1].answer!;
const TOOL = toolByName(CALL.name)!;

const Code = ({ children }: { children: string }) => (
  <span className="mt-1 block rounded bg-mist px-2 py-1 font-mono text-xs leading-relaxed break-words whitespace-pre-wrap">{children}</span>
);

const MESSAGES = [
  {
    from: "app",
    title: "Request 1",
    body: (
      <>
        <span className="block text-[15px]">Messages: “{WHERE_ORDER.goal}”</span>
        <Code>{`tools: ${CALL.name}\n  order_id: ${String(TOOL.parameters.properties!.order_id.type)} (required)`}</Code>
      </>
    ),
  },
  {
    from: "model",
    title: "Response 1: wants a tool",
    body: <Code>{`call id: ${CALL.id}\nname: ${CALL.name}\narguments: ${JSON.stringify(CALL.args)}`}</Code>,
  },
  {
    from: "run",
    title: "Your code checks and runs it",
    body: <Code>{`result for ${CALL.id}:\n${RESULT.content.slice(0, 72)}…`}</Code>,
  },
  {
    from: "app",
    title: "Request 2: everything again, plus the result",
    body: <Code>{`user: ${WHERE_ORDER.goal}\nassistant: ${CALL.name} (${CALL.id})\ntool result (${CALL.id})`}</Code>,
  },
  { from: "model", title: "Response 2: the answer", body: <span className="block text-[15px]">“{ANSWER}”</span> },
] as const;

const FRAMES = MESSAGES.length + 2;

export default function CallRoundTrip() {
  return (
    <AnimFrame
      label={`Request 1 carries the question and the ${CALL.name} tool's schema to the model. The response is a call, ${CALL.id}, with arguments ${JSON.stringify(CALL.args)}. Your code checks and runs it. Request 2 carries the whole history and the result, tagged ${CALL.id}. Response 2 is the answer: ${ANSWER}`}
      caption="Two requests for one answer. The field names differ by provider; the shape doesn't."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3500 : 1500)}
    >
      {(frame, { isStatic }) => (
        <ol className="flex flex-col gap-2">
          {MESSAGES.map((message, i) => (
            <motion.li
              key={message.title}
              initial={false}
              animate={{ opacity: frame >= i + 1 ? 1 : 0 }}
              transition={{ duration: isStatic ? 0 : 0.3 }}
              className={`w-[92%] min-w-0 rounded-control border-2 px-3 py-2 ${
                message.from === "model" ? "self-end border-ink" : message.from === "run" ? "border-dashed border-line-strong" : "border-line-strong"
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs font-semibold text-soft">
                {message.from === "app" && <ArrowRight aria-hidden className="size-3.5" />}
                {message.from === "model" && <ArrowLeft aria-hidden className="size-3.5" />}
                {message.from === "run" && <Cog aria-hidden className="size-3.5" />}
                {message.from === "app" ? "Your app → Model API" : message.from === "model" ? "Model API → Your app" : "In your app"}
              </span>
              <span className="block text-sm font-semibold">{message.title}</span>
              {message.body}
            </motion.li>
          ))}
        </ol>
      )}
    </AnimFrame>
  );
}
