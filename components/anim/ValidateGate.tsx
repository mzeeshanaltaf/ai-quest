"use client";

import { motion } from "motion/react";
import { ArrowDown, Check, X } from "lucide-react";
import { errorPath, pyValue, validateModel, type PyModel } from "@/lib/pydanticSim";
import AnimFrame from "./AnimFrame";

const MODEL: PyModel = {
  name: "Ticket",
  fields: [
    { name: "category", type: { literal: ["billing", "shipping", "returns"] } },
    { name: "priority_score", type: "int" },
    { name: "summary", type: "str" },
  ],
};

const PAYLOADS = [
  '{"category": "shipping", "priority_score": 2, "summary": "Late parcel"}',
  '{"category": "billing", "priority_score": "3", "summary": "Charged twice"}',
  '{"category": "delivery", "priority_score": "soon", "summary": "Where is it?"}',
];

/** Each payload arrives, then gets its verdict. */
const FRAMES = PAYLOADS.length * 2;

export default function ValidateGate() {
  return (
    <AnimFrame
      label="Three JSON payloads arrive at a gate labelled class Ticket, a Pydantic model. The first becomes a typed object. The second passes with the string 3 converted to the number 3. The third is stopped with two errors: an invalid category and a number that cannot be read."
      caption="Good data comes out as a typed object. Bad data is stopped, with every problem listed. Simulated in your browser: Pydantic runs in Python."
      frames={FRAMES}
      frameMs={(f) => (f % 2 ? 3200 : 1200)}
    >
      {(frame, { isStatic }) => {
        const index = Math.floor(frame / 2);
        const judged = frame % 2 === 1;
        const result = validateModel(MODEL, PAYLOADS[index]);
        return (
          <div className="mx-auto flex max-w-md flex-col items-center gap-2">
            <motion.p
              key={index}
              initial={isStatic ? false : { opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              className="w-full rounded-control border border-line bg-white px-3 py-2 font-mono text-[13px] break-words"
            >
              {PAYLOADS[index]}
            </motion.p>
            <ArrowDown aria-hidden className="size-5 shrink-0 text-soft" />
            <p className="rounded-control border-2 border-ink bg-intermediate-light/50 px-4 py-2 font-mono text-sm font-semibold">
              class {MODEL.name}(BaseModel)
            </p>
            <ArrowDown aria-hidden className="size-5 shrink-0 text-soft" />
            <div className="min-h-36 w-full">
              {judged && (
                <motion.div
                  initial={isStatic ? false : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-control border-2 px-3 py-2 ${result.ok ? "border-brand-dark bg-brand-light/30" : "border-[#e0606a] bg-[#ffe9e8]"}`}
                >
                  <p className={`flex items-center gap-1.5 text-sm font-semibold ${result.ok ? "text-brand-ink" : "text-[#a5262f]"}`}>
                    {result.ok ? <Check aria-hidden className="size-4" /> : <X aria-hidden className="size-4" />}
                    {result.ok ? "A Ticket object" : `ValidationError: ${result.errors.length} problems`}
                  </p>
                  {result.ok ? (
                    <ul className="mt-1 flex flex-col gap-1">
                      {MODEL.fields.map((field) => {
                        const converted = result.conversions.find((c) => c.field === field.name);
                        return (
                          <li key={field.name} className="font-mono text-[13px] break-words">
                            {field.name}={pyValue(result.value[field.name], field.type)}
                            {converted && (
                              <span className="ml-2 rounded-full bg-intermediate-light px-2 py-0.5 font-sans text-xs font-semibold">
                                converted to {converted.to}
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <ul className="mt-1 flex flex-col gap-1">
                      {result.errors.map((error) => (
                        <li key={errorPath(error)} className="text-sm leading-snug">
                          <span className="font-mono font-semibold">{errorPath(error)}</span>: {error.message}
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              )}
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
