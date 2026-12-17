"use client";

import { Check, X } from "lucide-react";
import { BUCKET } from "@/data/topics/ai-app-engineering/traffic";
import { runTimeline } from "@/lib/appeng/ratelimit";
import AnimFrame from "./AnimFrame";

/** Six requests at once against a bucket of five, then one a second later. */
const BUCKET_TIMES = [0, 0, 0, 0, 0, 0, 1];
const BUCKET_RUN = runTimeline(BUCKET, BUCKET_TIMES);

/** "5 per 10 seconds": five requests at 9.9 s and five at 10.1 s. */
const WINDOW = { kind: "fixed", limit: 5, windowSeconds: 10 } as const;
const WINDOW_TIMES = [9.9, 9.9, 9.9, 9.9, 9.9, 10.1, 10.1, 10.1, 10.1, 10.1];
const WINDOW_RUN = runTimeline(WINDOW, WINDOW_TIMES);
const SLIDING_RUN = runTimeline({ kind: "sliding", limit: 5, windowSeconds: 10 }, WINDOW_TIMES);

/** Frames 0–7 play the bucket, 8–10 the window. */
const FRAMES = BUCKET_RUN.length + 1 + 3;

function Bucket({ shown }: { shown: number }) {
  // Requests handled so far; the picture after the last one of the burst is `shown` = 6.
  const rows = BUCKET_RUN;
  const last = BUCKET_RUN[shown - 1];
  const permits = last ? (last.allowed ? last.remaining : Math.max(0, last.remaining)) : BUCKET.capacity;
  return (
    <div className="flex flex-col gap-2 text-sm">
      <p className="font-semibold">Token bucket: {BUCKET.capacity} permits, {BUCKET.refillPerSecond} more each second</p>
      <ul aria-label={`${permits} permits left`} className="flex gap-1.5">
        {Array.from({ length: BUCKET.capacity }, (_, i) => (
          <li key={i} className={`flex size-8 items-center justify-center rounded-full border-2 text-xs font-semibold ${i < permits ? "border-intermediate-dark bg-intermediate-light" : "border-dashed border-line-strong text-soft"}`}>
            {i < permits ? "●" : "–"}
          </li>
        ))}
      </ul>
      <ol className="flex flex-wrap content-start gap-1.5">
        {rows.map((row, i) => (
          // Every request is laid out from the first frame and shown in turn, so the height never changes.
          <li key={i} className={`flex items-center gap-1 rounded-control border-2 px-2 py-1 ${i < shown ? "" : "invisible"} ${row.allowed ? "border-brand-dark" : "border-[#e0606a] bg-[#ffe9e8]"}`}>
            {row.allowed ? <Check aria-hidden className="size-4 text-brand-ink" /> : <X aria-hidden className="size-4 text-[#a5262f]" />}
            <span className="font-semibold">#{i + 1}</span>
            {row.allowed ? (BUCKET_TIMES[i] > 0 ? "allowed, 1 s later: a permit was back" : "allowed") : `429 · Retry-After: ${row.retryAfter}`}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Window({ stage }: { stage: number }) {
  const first = stage >= 1 ? WINDOW_RUN.slice(0, 5) : [];
  const second = stage >= 2 ? WINDOW_RUN.slice(5) : [];
  const slid = stage >= 3 ? SLIDING_RUN.slice(5) : [];
  const passed = [...first, ...second].filter((r) => r.allowed).length;
  const edge = (WINDOW_TIMES[5] - WINDOW_TIMES[4]).toFixed(1);
  return (
    <div className="flex flex-col gap-2 text-sm">
      <p className="font-semibold">Fixed window: 5 requests per 10 seconds</p>
      <div className="grid grid-cols-2 gap-1.5 text-center">
        <div className="rounded-control border-2 border-line-strong px-1 py-1.5">
          <p className="text-xs text-soft">Window 1 · 0–10 s</p>
          <p className="font-semibold">{first.length ? `5 at 9.9 s: ${first.filter((r) => r.allowed).length} allowed` : "no requests yet"}</p>
        </div>
        <div className="rounded-control border-2 border-line-strong px-1 py-1.5">
          <p className="text-xs text-soft">Window 2 · 10–20 s</p>
          <p className="font-semibold">{second.length ? `5 at 10.1 s: ${second.filter((r) => r.allowed).length} allowed` : "no requests yet"}</p>
        </div>
      </div>
      <p className="min-h-[4.5rem] font-semibold">
        {stage >= 2 ? `${passed} requests in ${edge} s at the window edge: twice the limit got through.` : "Each window starts at zero."}
      </p>
      <p className="min-h-[4.5rem]">
        {stage >= 3 ? `A sliding window counting the last 10 s lets ${slid.filter((r) => r.allowed).length} of the second 5 through, and says Retry-After: ${slid[0].retryAfter}.` : ""}
      </p>
    </div>
  );
}

export default function TokenBucket() {
  return (
    <AnimFrame
      label="A token bucket holds five permits and refills one a second. A burst of six requests empties it and the sixth gets a 429 with Retry-After 1; a second later a permit is back. Beside it, a fixed window of five requests per ten seconds lets five requests through at 9.9 seconds and five more at 10.1 seconds, ten in 0.2 seconds, while a sliding window would not."
      caption={
        <>
          A bucket allows a short burst, then a steady rate. A fixed window is simpler but can let double through at the edge. A &ldquo;token&rdquo; here is a permit, not an LLM token.
        </>
      }
      illustrative
      frames={FRAMES}
      frameMs={(f) => (f === BUCKET_RUN.length || f === FRAMES - 1 ? 2400 : 800)}
    >
      {(frame, { isStatic }) => {
        const bucketShown = isStatic ? BUCKET_RUN.length : Math.min(frame, BUCKET_RUN.length);
        const stage = isStatic ? 3 : Math.max(0, frame - BUCKET_RUN.length);
        return (
          <div className="grid gap-6 sm:grid-cols-2">
            <Bucket shown={bucketShown} />
            <Window stage={stage} />
          </div>
        );
      }}
    </AnimFrame>
  );
}
