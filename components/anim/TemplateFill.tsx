"use client";

import { motion } from "motion/react";
import { OctagonAlert } from "lucide-react";
import { renderTemplate, unfilled } from "@/lib/promptTemplate";
import { tint } from "@/lib/palette";
import AnimFrame from "./AnimFrame";

const TEMPLATE = "Order {order_id}. Customer says: {message}";

const ROWS: Record<string, string>[] = [
  { order_id: "A-10234", message: "Where is my parcel?" },
  { order_id: "A-10456", message: "The boots are too small." },
  { order_id: "A-10789" },
];

/** The empty template, one frame per filled row, then a pause on the caught one. */
const FRAMES = ROWS.length + 2;

/**
 * The line with each `{slot}` or filled value marked. In the template a slot is expected; in a
 * rendered prompt (`rendered`) a slot that is still there is the mistake.
 */
function Marked({ text, values, rendered = false }: { text: string; values: string[]; rendered?: boolean }) {
  const parts = [...values, "\\{[a-z_]+\\}"].map((v, i) => (i < values.length ? v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : v));
  return text.split(new RegExp(`(${parts.join("|")})`)).map((part, i) => {
    if (i % 2 === 0) return part;
    const missing = /^\{.*\}$/.test(part);
    const look = !missing ? "bg-brand-light" : rendered ? "bg-[#ffe9e8] text-[#a5262f]" : "bg-intermediate-light";
    return (
      <span key={i} className={`rounded px-1 font-mono text-sm font-semibold ${look}`}>
        {part}
      </span>
    );
  });
}

export default function TemplateFill() {
  return (
    <AnimFrame
      label="A template with two slots, order id and message, is filled with three rows of data. The third row has no message, so its prompt still shows the literal text message in braces and is caught by a check."
      caption="One template, many requests. A check catches the slot that nothing filled."
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3500 : f === 0 ? 1600 : 1400)}
    >
      {(frame, { isStatic }) => (
        <div className="mx-auto max-w-md">
          <p className="text-sm font-semibold text-soft">Template</p>
          <p className="mt-1 rounded-control border-2 border-ink px-3 py-2">
            <Marked text={TEMPLATE} values={[]} />
          </p>
          <p className="mt-3 text-sm font-semibold text-soft">Rendered prompts</p>
          <ul className="mt-1 flex flex-col gap-2">
            {ROWS.map((row, i) => {
              const lines = renderTemplate(TEMPLATE, row);
              const caught = unfilled(lines).length > 0;
              const shown = frame > i;
              return (
                <motion.li
                  key={row.order_id}
                  initial={isStatic ? false : { opacity: 0, y: -12 }}
                  animate={{ opacity: shown ? 1 : 0, y: shown ? 0 : -12 }}
                  className={`rounded-control border px-3 py-1.5 ${caught ? "border-[#e0606a]" : "border-line"}`}
                >
                  <p className="font-mono text-xs break-words text-soft">
                    <span className="mr-1.5 inline-block size-2.5 rounded-full" style={{ background: tint(i).dark }} />
                    {Object.entries(row)
                      .map(([name, value]) => `${name}="${value}"`)
                      .join(", ")}
                  </p>
                  <p className="text-[15px]">
                    <Marked text={lines[0].text} values={Object.values(row)} rendered />
                  </p>
                  {caught && (
                    <p className={`mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#a5262f] ${frame >= FRAMES - 1 ? "" : "invisible"}`}>
                      <OctagonAlert aria-hidden className="size-4" />
                      Caught by a check: not sent
                    </p>
                  )}
                </motion.li>
              );
            })}
          </ul>
        </div>
      )}
    </AnimFrame>
  );
}
