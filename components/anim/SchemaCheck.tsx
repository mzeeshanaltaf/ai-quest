"use client";

import { motion } from "motion/react";
import { Check, X } from "lucide-react";
import { TICKET_SCHEMA } from "@/data/topics/prompt-engineering/tickets";
import { validate } from "@/lib/jsonSchema";
import AnimFrame from "./AnimFrame";

const FIELDS = Object.keys(TICKET_SCHEMA.properties!);

const RULES: Record<string, string> = {
  category: "one of 5 values",
  priority: "low, medium or high",
  order_id: "string or null",
  summary: "string",
};

const OBJECTS: Record<string, unknown>[] = [
  { category: "shipping", priority: "high", order_id: "A-10234", summary: "Parcel is late" },
  { priority: "urgent", order_id: null, summary: "Help!" },
];

/** One frame per field of each object, plus a pause after each. */
const PER_OBJECT = FIELDS.length + 2;
const FRAMES = PER_OBJECT * OBJECTS.length;

export default function SchemaCheck() {
  return (
    <AnimFrame
      label="A schema with four fields checks two objects field by field. The first passes. The second has priority urgent, which is not an allowed value, and no category, so both are reported with a message."
      caption="A validator checks each field against its rule and says exactly what is wrong. It reads a subset of JSON Schema."
      frames={FRAMES}
      frameMs={(f) => (f % PER_OBJECT === FIELDS.length + 1 ? 3000 : 800)}
    >
      {(frame, { isStatic }) => {
        const index = Math.floor(frame / PER_OBJECT);
        const checked = frame % PER_OBJECT;
        const object = OBJECTS[index];
        const { errors, valid } = validate(TICKET_SCHEMA, object);
        return (
          <div className="mx-auto max-w-md">
            <p className="text-sm font-semibold text-soft">
              Object {index + 1} of {OBJECTS.length}, against the schema
            </p>
            <ul className="mt-1 flex flex-col gap-1.5">
              {FIELDS.map((field, i) => {
                const shown = i < checked;
                const error = errors.find((e) => e.path === field);
                const value = Object.hasOwn(object, field) ? JSON.stringify(object[field]) : null;
                return (
                  <li
                    key={field}
                    className={`rounded-control border px-3 py-1.5 ${shown && error ? "border-[#e0606a] bg-[#ffe9e8]" : shown ? "border-brand-dark bg-brand-light/30" : "border-line"}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 font-mono text-[13px] break-words">
                        <span className="font-semibold">{field}</span>: {value ?? <span className="text-soft">(missing)</span>}
                      </p>
                      <span className="size-5 shrink-0">
                        {shown && (
                          <motion.span className="block" initial={isStatic ? false : { scale: 0 }} animate={{ scale: 1 }}>
                            {error ? <X aria-hidden className="size-5 text-[#a5262f]" /> : <Check aria-hidden className="size-5 text-brand-ink" />}
                          </motion.span>
                        )}
                      </span>
                    </div>
                    <p className={`text-xs ${shown && error ? "font-semibold text-[#8f2a30]" : "text-soft"}`}>
                      {shown && error ? error.message : `rule: ${RULES[field]}, required`}
                    </p>
                  </li>
                );
              })}
            </ul>
            <p
              className={`mt-2 text-sm font-semibold ${valid ? "text-brand-ink" : "text-[#a5262f]"} ${checked > FIELDS.length - 1 ? "" : "invisible"}`}
            >
              {valid ? "Valid" : `Not valid: ${errors.length} problems`}
            </p>
          </div>
        );
      }}
    </AnimFrame>
  );
}
