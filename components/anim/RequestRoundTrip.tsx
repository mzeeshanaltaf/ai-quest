"use client";

import { motion } from "motion/react";
import { ArrowDown, Cpu } from "lucide-react";
import { exampleCost } from "@/data/facts";
import AnimFrame from "./AnimFrame";

const REQUEST: [string, string][] = [
  ["model", "a-model-id"],
  ["system", "Be concise."],
  ["messages", "Why is the sky blue?"],
  ["max_tokens", "100"],
  ["temperature", "0.7"],
];

const REPLY = ["Air", " scatters", " blue", " light", " more", " than", " red", "."];
const INPUT_TOKENS = 14;

/** Request ready, sent, then the reply one token at a time, then the receipt. */
const FRAMES = 2 + REPLY.length + 2;

export default function RequestRoundTrip() {
  return (
    <AnimFrame
      label="A request with a model, system instruction, message, token limit and temperature is sent to a model. The reply streams back a token at a time, followed by a receipt with input and output tokens, the finish reason and the cost."
      caption="One request out, one reply back, plus a receipt: how many tokens went each way, why it stopped, and so what it cost."
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3200 : f === 0 ? 1600 : f === 1 ? 900 : 350)}
    >
      {(frame, { isStatic }) => {
        const sent = frame >= 1;
        const received = Math.max(0, Math.min(REPLY.length, frame - 1));
        const receipt = frame >= FRAMES - 2;
        return (
          <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
            <motion.dl
              className="w-full rounded-control border-2 border-advanced bg-white px-3 py-2 font-mono text-sm"
              animate={{ y: frame === 1 ? 8 : 0, opacity: frame === 1 ? 0.6 : 1 }}
              transition={{ duration: isStatic ? 0 : 0.6 }}
            >
              {REQUEST.map(([key, value]) => (
                <div key={key} className="flex gap-2">
                  <dt className="w-24 shrink-0 text-soft">{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </motion.dl>
            <ArrowDown className={`size-5 ${sent ? "text-ink" : "text-line-strong"}`} />
            <p className={`flex items-center gap-2 rounded-control px-4 py-2 font-semibold ${sent ? "bg-ink text-white" : "bg-mist"}`}>
              <Cpu className="size-4" /> Model
            </p>
            <ArrowDown className={`size-5 ${received ? "text-ink" : "text-line-strong"}`} />
            <p className="min-h-14 w-full rounded-control bg-brand-light/40 px-3 py-2 font-mono text-[15px] whitespace-pre-wrap">
              {REPLY.slice(0, received).join("")}
            </p>
            <motion.dl
              className={`w-full rounded-control border border-dashed border-line-strong px-3 py-2 font-mono text-sm ${receipt ? "" : "invisible"}`}
              animate={{ y: receipt ? 0 : -8 }}
              transition={{ duration: isStatic ? 0 : 0.4 }}
            >
              {[
                ["input tokens", String(INPUT_TOKENS)],
                ["output tokens", String(REPLY.length)],
                ["finish reason", "finished"],
                ["cost", `$${exampleCost(INPUT_TOKENS, REPLY.length).toFixed(6)}`],
              ].map(([key, value]) => (
                <div key={key} className="flex justify-between gap-2">
                  <dt className="text-soft">{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </motion.dl>
          </div>
        );
      }}
    </AnimFrame>
  );
}
