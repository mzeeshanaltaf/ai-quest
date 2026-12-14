"use client";

import { motion } from "motion/react";
import { BellRing, Radio, TriangleAlert, Undo2 } from "lucide-react";
import AnimFrame from "./AnimFrame";

const CASES = 20;

const VERSIONS = [
  { id: "v1", passed: 18, diff: ["  Reply in under 80 words."] },
  { id: "v2", passed: 19, diff: ["+ Ask for the order ID if it is missing."] },
  { id: "v3", passed: 15, diff: ["- Never promise a delivery date.", "+ Always reassure the customer."] },
];

/** Frame by frame: how many versions exist, which is live and what is happening. */
const FRAMES: { versions: number; live: number; note?: "alert" | "rollback" }[] = [
  { versions: 1, live: 0 },
  { versions: 2, live: 0 },
  { versions: 2, live: 1 },
  { versions: 3, live: 1 },
  { versions: 3, live: 2 },
  { versions: 3, live: 2, note: "alert" },
  { versions: 3, live: 1, note: "rollback" },
];

export default function VersionTimeline() {
  return (
    <AnimFrame
      label="Three prompt versions on a timeline. Version 1 passes 18 of 20 test cases, version 2 passes 19, version 3 only 15. Version 3 goes live anyway, an alert fires, and the live pointer rolls back to version 2."
      caption="Each version has a diff and a test score. When v3 causes trouble, going back is one step."
      illustrative
      frames={FRAMES.length}
      frameMs={(f) => (f === FRAMES.length - 1 ? 3500 : 1800)}
    >
      {(frame, { isStatic }) => {
        const { versions, live, note } = FRAMES[frame];
        return (
          <div className="mx-auto max-w-md">
            <ol className="flex flex-col gap-2">
              {VERSIONS.map((version, i) => {
                const exists = i < versions;
                const worse = i > 0 && version.passed < VERSIONS[i - 1].passed;
                return (
                  <li
                    key={version.id}
                    className={`min-h-22 rounded-control border-2 px-3 py-1.5 ${
                      !exists ? "border-dashed border-line-strong" : i === live ? "border-ink bg-brand-light/40" : "border-line"
                    }`}
                  >
                    <p className="flex items-center justify-between gap-2 text-sm font-semibold">
                      <span>{version.id}</span>
                      {exists && i === live && (
                        <motion.span layoutId={isStatic ? undefined : "live"} className="flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-xs text-white">
                          <Radio aria-hidden className="size-3" />
                          live
                        </motion.span>
                      )}
                    </p>
                    {exists && (
                      <motion.div initial={isStatic ? false : { opacity: 0 }} animate={{ opacity: 1 }}>
                        {version.diff.map((line) => (
                          <p key={line} className="font-mono text-xs break-words">
                            {line}
                          </p>
                        ))}
                        <div className="mt-1 flex items-center gap-2 text-sm tabular-nums">
                          <span className="h-2 flex-1 overflow-hidden rounded-full bg-mist">
                            <span
                              className={`block h-full rounded-full ${worse ? "bg-[#e0606a]" : "bg-brand-dark"}`}
                              style={{ width: `${(version.passed / CASES) * 100}%` }}
                            />
                          </span>
                          <span className={`flex items-center gap-1 ${worse ? "font-semibold text-[#a5262f]" : ""}`}>
                            {worse && <TriangleAlert aria-hidden className="size-4" />}
                            {version.passed}/{CASES}
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </li>
                );
              })}
            </ol>
            <p className="mt-2 flex min-h-6 items-center justify-center gap-2 text-sm font-semibold">
              {note === "alert" && (
                <span className="flex items-center gap-1.5 text-[#a5262f]">
                  <BellRing aria-hidden className="size-4" />
                  Alert: customers are being promised delivery dates
                </span>
              )}
              {note === "rollback" && (
                <span className="flex items-center gap-1.5">
                  <Undo2 aria-hidden className="size-4" />
                  Rolled back to v2
                </span>
              )}
            </p>
          </div>
        );
      }}
    </AnimFrame>
  );
}
