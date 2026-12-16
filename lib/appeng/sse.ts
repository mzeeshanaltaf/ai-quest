/**
 * Server-sent events, for real (lesson B2): an encoder, a parser that buffers until an event is
 * whole, and a simulated upstream call whose token meter stops when it is cancelled. Acme Assist's
 * own events are `delta`, `done` and `error`.
 */
import { timing } from "../latency";

export interface SseEvent {
  event: string;
  data: string;
}

/** One event as it goes on the wire: `event:`, one `data:` line per line of data, a blank line. */
export function encodeEvent({ event, data }: { event?: string; data: string }): string {
  const lines = data.split("\n").map((line) => `data: ${line}`);
  return `${[...(event ? [`event: ${event}`] : []), ...lines].join("\n")}\n\n`;
}

export const deltaEvent = (text: string): SseEvent => ({ event: "delta", data: JSON.stringify({ text }) });

export const doneEvent = (finishReason: "stop" | "length", usage: { input_tokens: number; output_tokens: number }): SseEvent => ({
  event: "done",
  data: JSON.stringify({ finish_reason: finishReason, usage }),
});

export const errorEvent = (code: string, message: string, requestId: string): SseEvent => ({
  event: "error",
  data: JSON.stringify({ code, message, request_id: requestId }),
});

export interface SseParser {
  /** Takes the next network chunk and returns the events it completed. */
  push: (chunk: Uint8Array | string) => SseEvent[];
  /** What has arrived of an event that isn't finished yet. */
  pending: () => string;
}

export function createParser(): SseParser {
  // `stream: true` holds back a character whose bytes are split between two chunks.
  const decoder = new TextDecoder();
  let buffer = "";
  let event = "";
  let data: string[] = [];
  let unfinished = "";

  const line = (text: string, out: SseEvent[]) => {
    if (text === "") {
      // A blank line ends the event. Without data there is nothing to hand on.
      if (data.length > 0) out.push({ event: event || "message", data: data.join("\n") });
      event = "";
      data = [];
      return;
    }
    if (text.startsWith(":")) return; // a comment, used to keep a connection alive
    const colon = text.indexOf(":");
    const field = colon === -1 ? text : text.slice(0, colon);
    const value = colon === -1 ? "" : text.slice(colon + 1).replace(/^ /, "");
    if (field === "event") event = value;
    else if (field === "data") data.push(value);
  };

  return {
    push(chunk) {
      buffer += typeof chunk === "string" ? chunk : decoder.decode(chunk, { stream: true });
      const out: SseEvent[] = [];
      // Only whole lines are read. A lone "\r" at the very end may be half of "\r\n", so it waits.
      for (let match = /\r\n|\n|\r(?!$)/.exec(buffer); match; match = /\r\n|\n|\r(?!$)/.exec(buffer)) {
        const text = buffer.slice(0, match.index);
        buffer = buffer.slice(match.index + match[0].length);
        line(text, out);
        unfinished = text === "" ? "" : `${unfinished}${text}\n`;
      }
      return out;
    },
    pending: () => unfinished + buffer,
  };
}

/** Cuts a byte stream into network chunks at the given offsets. */
export function splitAt(bytes: Uint8Array, offsets: readonly number[]): Uint8Array[] {
  const cuts = [0, ...offsets, bytes.length];
  return cuts.slice(0, -1).map((start, i) => bytes.slice(start, cuts[i + 1]));
}

export const toBytes = (text: string) => new TextEncoder().encode(text);

/** What a chat window shows, built from the events so far. */
export interface Screen {
  text: string;
  status: "streaming" | "done" | "error";
}

export const EMPTY_SCREEN: Screen = { text: "", status: "streaming" };

export function applyEvents(screen: Screen, events: readonly SseEvent[]): Screen {
  return events.reduce<Screen>((shown, { event, data }) => {
    if (event === "delta") return { ...shown, text: shown.text + (JSON.parse(data) as { text: string }).text };
    if (event === "done") return { ...shown, status: "done" };
    if (event === "error") return { ...shown, status: "error" };
    return shown;
  }, screen);
}

/** The screen of a client that parses correctly, after all of `chunks`. */
export function screenAfter(chunks: readonly (Uint8Array | string)[]): Screen {
  const parser = createParser();
  return chunks.reduce<Screen>((screen, chunk) => applyEvents(screen, parser.push(chunk)), EMPTY_SCREEN);
}

export interface StreamedToken {
  text: string;
  /** Seconds after the request. */
  at: number;
}

export interface StreamRun {
  /** The pieces that reached the client. */
  delivered: StreamedToken[];
  /** Output tokens the provider generated, which is what is billed. */
  billedOutput: number;
  totalOutput: number;
  firstTokenSeconds: number;
  /** When the whole reply would be there. */
  totalSeconds: number;
  cancelled: boolean;
}

/**
 * A simulated streamed model call, one token per piece. `stopAt` is when the user leaves. A server
 * that then aborts the upstream call stops the meter; one that doesn't pays for the whole reply.
 */
export function streamReply({
  pieces,
  inputTokens,
  stopAt,
  abortUpstream = true,
}: {
  pieces: readonly string[];
  inputTokens: number;
  stopAt?: number;
  abortUpstream?: boolean;
}): StreamRun {
  const arrival = (n: number) => timing({ input: inputTokens, output: n }).total;
  const all = pieces.map((text, i) => ({ text, at: arrival(i + 1) }));
  const delivered = stopAt === undefined ? all : all.filter((token) => token.at <= stopAt);
  const cancelled = delivered.length < all.length;
  return {
    delivered,
    billedOutput: cancelled && abortUpstream ? delivered.length : all.length,
    totalOutput: all.length,
    firstTokenSeconds: arrival(1),
    totalSeconds: arrival(pieces.length),
    cancelled,
  };
}
