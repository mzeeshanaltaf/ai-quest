"use client";

import { SIM_OPTIONS } from "@/data/topics/ai-app-engineering/traffic";
import { runLane, simulate, type SimRequest } from "@/lib/appeng/sim";
import AnimFrame from "./AnimFrame";
import Lanes, { type LaneRow } from "./Lanes";

/** Eight requests arrive together. Each waits about 2.6 s for the model. */
const REQUESTS: SimRequest[] = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, arrival: 0, input: 1500, output: 100 }));
const OPTIONS = { ...SIM_OPTIONS, provider: { ...SIM_OPTIONS.provider, concurrency: 20 } };
const SCALE = 6;
const STEP = 0.4;

const SYNC = simulate(REQUESTS, { kind: "sync", workers: 4 }, OPTIONS);
const ASYNC = simulate(REQUESTS, { kind: "async", cap: 8 }, OPTIONS);
const CALL_SECONDS = ASYNC.outcomes[0].end;

/** Four workers: each takes the next waiting request when it finishes the one it has. */
const WORKER_ROWS = (() => {
  const ends = [0, 0, 0, 0];
  const rows: LaneRow[] = ends.map((_, i) => ({ label: `Worker ${i + 1}`, bars: [] }));
  for (const o of [...SYNC.outcomes].sort((a, b) => a.start - b.start || a.id - b.id)) {
    const w = Math.max(0, ends.findIndex((end) => end <= o.start + 1e-9));
    ends[w] = o.end;
    rows[w].bars.push({ id: `r${o.id}`, start: o.start, end: o.end, label: `#${o.id}`, tone: "work" });
  }
  return rows;
})();

const ASYNC_ROWS: LaneRow[] = ASYNC.outcomes.map((o) => ({ label: `Call ${o.id}`, bars: [{ id: `a${o.id}`, start: o.start, end: o.end, label: `#${o.id}`, tone: "work" }] }));

/** A `time.sleep(2)` lands at 1 s, and a ninth request arrives at 1.5 s. */
const BLOCK = { at: 1, seconds: 2 };
const LATE = { id: "9", start: 1.5, seconds: CALL_SECONDS };
const BLOCKED = (() => {
  const calls = [...REQUESTS.map((r) => ({ id: String(r.id), start: 0, seconds: CALL_SECONDS })), LATE];
  return runLane(calls, BLOCK);
})();
const BLOCKED_ROWS: LaneRow[] = BLOCKED.map((r) => {
  const late = r.id === LATE.id;
  return {
    label: `Call ${r.id}`,
    bars: [
      ...(late ? [{ id: "wait9", start: LATE.start, end: r.start, label: "waits", tone: "wait" as const }] : []),
      { id: `b${r.id}`, start: r.start, end: r.ready, label: `#${r.id}`, tone: "work" as const },
      ...(r.handled > r.ready ? [{ id: `h${r.id}`, start: r.ready, end: r.handled, label: "held", tone: "hold" as const }] : []),
    ],
  };
});

const STEPS = [Math.round((SCALE - 0.4) / STEP) + 1, Math.round(4 / STEP) + 1, Math.round(SCALE / STEP) + 1] as const;
const FRAMES = STEPS.flatMap((n, phase) => Array.from({ length: n }, (_, step) => ({ phase, now: step * STEP })));

function Waiting({ now }: { now: number }) {
  const waiting = SYNC.outcomes.filter((o) => o.start > now);
  const longest = waiting.length ? now : 0;
  return (
    <p className="min-h-10 text-sm">
      {waiting.length === 0 ? "Everyone has a worker." : <><strong>{waiting.length}</strong> requests wait in line. The longest has waited <strong>{longest.toFixed(1)} s</strong>.</>}
    </p>
  );
}

function Panel({ phase, now }: { phase: number; now: number }) {
  if (phase === 0) {
    return (
      <div className="flex flex-col gap-2">
        <p className="font-semibold">Sync: 4 workers, one request each</p>
        <Lanes rows={WORKER_ROWS} now={now} scale={SCALE} />
        <Waiting now={now} />
      </div>
    );
  }
  if (phase === 1) {
    return (
      <div className="flex flex-col gap-2">
        <p className="font-semibold">Async: one event loop starts all 8 calls</p>
        <Lanes rows={ASYNC_ROWS} now={now} scale={SCALE} rowClass="h-4" />
        <p className="text-sm">All 8 finish in about the time of one call: {CALL_SECONDS.toFixed(1)} s.</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <p className="font-semibold">One blocking call stops the whole loop</p>
      <Lanes
        rows={BLOCKED_ROWS}
        now={now}
        scale={SCALE}
        rowClass="h-4"
        blocks={[{ start: BLOCK.at, end: BLOCK.at + BLOCK.seconds, label: `time.sleep(${BLOCK.seconds}) for ${BLOCK.seconds} s: nothing else on this process runs, and request 9 waits to start.` }]}
      />
    </div>
  );
}

export default function EventLoopJuggle() {
  return (
    <AnimFrame
      label="Three pictures of eight requests waiting on a model. With four sync workers, four requests wait in line. With one async event loop, all eight wait together and finish in about the time of one. A blocking sleep stops the event loop, so answers are held and a late request waits to start."
      caption="A model call is mostly waiting. Workers that sit idle waste the wait; an event loop uses it, until something blocks."
      illustrative
      frames={FRAMES.length}
      frameMs={(f) => (FRAMES[f].now >= (FRAMES[f].phase === 1 ? 3.6 : SCALE - 0.4) ? 1800 : 380)}
    >
      {(frame, { isStatic }) =>
        isStatic ? (
          <div className="flex flex-col gap-5">
            {[0, 1, 2].map((phase) => (
              <Panel key={phase} phase={phase} now={SCALE} />
            ))}
          </div>
        ) : (
          // The three pictures share one cell, so the box doesn't change height between them.
          <div className="grid">
            {[0, 1, 2].map((phase) => (
              <div key={phase} className={`min-w-0 [grid-area:1/1] ${FRAMES[frame].phase === phase ? "" : "invisible"}`}>
                <Panel phase={phase} now={FRAMES[frame].phase === phase ? FRAMES[frame].now : 0} />
              </div>
            ))}
          </div>
        )
      }
    </AnimFrame>
  );
}
