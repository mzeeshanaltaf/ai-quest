"use client";

import { FileText, Lock, LockOpen } from "lucide-react";
import { SHELF_CHAT, SHELF_SUMMARY, SHELVES } from "@/data/topics/ai-agents/chats";
import { recall, trim } from "@/lib/agents/memory";
import AnimFrame from "./AnimFrame";

const BUDGET = 70;
const MINE = { customerId: "C-1042" };
const OTHER = "C-1187";

/** The window after each turn of the first session, then a new session that recalls one card. */
const SCRIPT = [
  ...SHELF_CHAT.map((_, i) => ({ turns: i + 1, session: 1, recalled: false })),
  { turns: 0, session: 2, recalled: false },
  { turns: 0, session: 2, recalled: true },
];

const WINDOWS = SCRIPT.map(({ turns }) =>
  trim({ turns: SHELF_CHAT.slice(0, turns), budget: BUDGET, summary: SHELF_SUMMARY, pinned: [] }, "summarise"),
);

const CARD = recall(SHELVES, MINE)[0];

/** The context window in one frame. `full` is the still picture, which also shows the recalled card. */
function Window({ at, full }: { at: number; full: boolean }) {
  const { session, recalled } = SCRIPT[at];
  const context = WINDOWS[at];
  return (
    <>
      <p className="flex justify-between gap-2 text-sm font-semibold">
        <span>Context window · session {session}</span>
        <span className="font-normal text-soft tabular-nums">
          about {context.kept.length ? context.tokens : 0} of {BUDGET} tokens
        </span>
      </p>
      <ul className="mt-2 flex flex-col gap-1">
        {context.summary && (
          <li className="flex items-start gap-1.5 rounded border-2 border-dashed border-advanced-dark bg-advanced-light/40 px-2 py-1 text-sm">
            <FileText aria-hidden className="mt-0.5 size-3.5 shrink-0" />
            <span>
              <span className="font-semibold">Summary: </span>
              {context.summary}
            </span>
          </li>
        )}
        {context.kept.map((turn) => (
          <li key={turn.id} className="rounded border border-line-strong px-2 py-1 text-sm">
            <span className="font-semibold capitalize">{turn.who}: </span>
            {turn.text}
          </li>
        ))}
        {(recalled || full) && (
          <li className="rounded border-2 border-ink bg-intermediate-light/50 px-2 py-1 text-sm">
            <span className="font-semibold">{full ? "Next session recalls: " : "Recalled: "}</span>
            {CARD.text}
          </li>
        )}
      </ul>
    </>
  );
}

export default function MemoryShelves() {
  return (
    <AnimFrame
      label={`A context window fills with chat turns. When it is nearly full, the oldest turns fold into one summary card. A long-term shelf holds cards per customer. In a new session the window starts empty, and one card, "${CARD.text}", is recalled into it. The other customer's shelf stays locked.`}
      caption="Short-term memory is what fits in the window. Long-term memory is your own storage, recalled when it helps."
      illustrative
      frames={SCRIPT.length}
      frameMs={(f) => (f >= SCRIPT.length - 1 ? 3500 : 1100)}
    >
      {(frame, { isStatic }) => {
        // The still picture shows the full window: the summary and the latest turns.
        const at = isStatic ? SHELF_CHAT.length - 1 : frame;
        return (
          <div className="flex flex-col gap-3">
            {/* Every frame's window sits in the same cell, so the box is as tall as the fullest from the start. */}
            <div className="grid rounded-control border-2 border-ink p-3">
              {SCRIPT.map((_, i) => (
                <div key={i} className={`[grid-area:1/1] ${i === at ? "" : "invisible"}`}>
                  <Window at={i} full={isStatic && i === at} />
                </div>
              ))}
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {[MINE.customerId, OTHER].map((customer) => {
                const mine = customer === MINE.customerId;
                const Icon = mine ? LockOpen : Lock;
                return (
                  <div key={customer} className={`rounded-control border p-2 ${mine ? "border-ink" : "border-line-strong bg-mist"}`}>
                    <p className="flex items-center gap-1.5 text-sm font-semibold">
                      <Icon aria-hidden className="size-4" />
                      {customer}
                      <span className="font-normal text-soft">{mine ? "this session" : "locked"}</span>
                    </p>
                    <ul className="mt-1 flex flex-col gap-1">
                      {(mine ? recall(SHELVES, MINE).map((e) => e.text) : ["Not readable from this session"]).map((text) => (
                        <li key={text} className="rounded bg-mist px-2 py-0.5 text-sm">
                          {text}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
