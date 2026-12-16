"use client";

import { CircleStop, Loader } from "lucide-react";
import { RACE, WIRE_CHUNKS } from "@/data/topics/ai-app-engineering/demos";
import { streamReply } from "@/lib/appeng/sse";
import AnimFrame from "./AnimFrame";

const WORDS = RACE.reply.split(" ");
const PIECES = Array.from({ length: RACE.outputTokens }, () => "");
const CALL = { pieces: PIECES, inputTokens: RACE.inputTokens };
const FULL = streamReply(CALL);
const STOPPED = streamReply({ ...CALL, stopAt: RACE.stopAt });

/** The moments the animation shows, in seconds after the request. */
const TIMES = [0, FULL.firstTokenSeconds, 1.5, 2.5, 3.3, RACE.stopAt, 5.2, FULL.totalSeconds];

const seconds = (s: number) => `${s.toFixed(1)} s`;
const tokensAt = (run: typeof FULL, t: number) => run.delivered.filter((token) => token.at <= t).length;
const wordsFor = (tokens: number) => WORDS.slice(0, Math.ceil((tokens / RACE.outputTokens) * WORDS.length)).join(" ");

export default function StreamRace() {
  return (
    <AnimFrame
      label={`Two chats ask the same question. Without streaming, a spinner runs until the whole reply is ready at ${seconds(FULL.totalSeconds)}. With streaming, the first words appear at ${seconds(FULL.firstTokenSeconds)} and keep coming. The user presses Stop at ${seconds(RACE.stopAt)} and the token meter stops at ${STOPPED.billedOutput} of ${FULL.totalOutput}. Underneath, the events arrive in network chunks, one of them cut in the middle of a line.`}
      caption="The total time is the same. The wait you feel is not."
      illustrative
      frames={TIMES.length}
      frameMs={(f) => (f === TIMES.length - 1 ? 3500 : 1100)}
    >
      {(frame, { isStatic, playing }) => {
        const t = TIMES[frame];
        const allThere = t >= FULL.totalSeconds;
        const streamed = tokensAt(STOPPED, t);
        const stopped = t >= RACE.stopAt;
        const chunks = isStatic ? WIRE_CHUNKS.length : Math.min(frame, WIRE_CHUNKS.length);
        return (
          <div className="flex flex-col gap-2 text-sm">
            <p className="text-center font-mono text-xs text-soft">{seconds(t)} after asking</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="flex flex-col rounded-card border border-line p-2.5">
                <p className="font-semibold">Without streaming</p>
                <div className="grid min-h-28 flex-1 py-1">
                  <p className={`[grid-area:1/1] ${allThere ? "" : "invisible"}`}>{RACE.reply}</p>
                  {!allThere && (
                    <p className="flex items-center justify-center gap-2 text-soft [grid-area:1/1]">
                      <Loader className={`size-5 ${playing ? "animate-spin" : ""}`} />
                      Waiting…
                    </p>
                  )}
                </div>
                <p className="border-t border-line pt-1 text-xs">
                  First words: <strong>{seconds(FULL.totalSeconds)}</strong> · done: {seconds(FULL.totalSeconds)}
                </p>
              </div>
              <div className="flex flex-col rounded-card border border-line p-2.5">
                <p className="font-semibold">With streaming</p>
                <div className="grid min-h-28 flex-1 content-start py-1">
                  {/* The hidden full text holds the height. */}
                  <p className="invisible [grid-area:1/1]">{RACE.reply}</p>
                  <p className="[grid-area:1/1]">{wordsFor(streamed)}</p>
                </div>
                <p className="flex items-center gap-1 text-xs">
                  <CircleStop className="size-3.5" />
                  {stopped ? `Stopped by the user at ${seconds(RACE.stopAt)}` : "The user can press Stop"}
                </p>
                <p className="border-t border-line pt-1 text-xs">
                  First words: <strong>{seconds(FULL.firstTokenSeconds)}</strong> · tokens billed:{" "}
                  <span className="tabular-nums">
                    {streamed} of {FULL.totalOutput}
                  </span>
                </p>
              </div>
            </div>
            <p className="text-xs font-semibold text-soft">What travels on the wire</p>
            <div className="grid gap-1.5 sm:grid-cols-3">
              {WIRE_CHUNKS.map((chunk, i) => (
                <div key={i} className={`min-w-0 rounded-control bg-ink p-2 text-white ${i < chunks ? "" : "invisible"}`}>
                  <p className="text-[11px] font-semibold text-white/80">Chunk {i + 1}</p>
                  <pre className="font-mono text-[10px] leading-snug break-all whitespace-pre-wrap">{chunk}</pre>
                </div>
              ))}
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
