/** Stream Stitcher: the right screen after each chunk is whatever the incremental parser says. */
import { createParser, deltaEvent, doneEvent, encodeEvent, screenAfter, splitAt, toBytes } from "@/lib/appeng/sse";

export { MAX_SCORE } from "./max";

const PIECES = ["Your", " tent", " ships", " on Friday.", " Tracking follows", " by email."];
const EVENTS = [...PIECES.map(deltaEvent), doneEvent("stop", { input_tokens: 640, output_tokens: 12 })].map(encodeEvent);
const WIRE = EVENTS.join("");
/** Where event `n` (counted from 0) ends. */
const endOf = (n: number) => EVENTS.slice(0, n + 1).join("").length;

/**
 * Awkward cuts: in the middle of a line, in the middle of the JSON, between a `data:` line and its
 * blank line, and in the middle of a word of a field name. (ASCII, so bytes and characters agree.)
 */
export const CUTS = [endOf(0) + 9, endOf(1) + 30, endOf(3) - 1, endOf(4) + 3];

export const CHUNKS = splitAt(toBytes(WIRE), CUTS).map((chunk) => new TextDecoder().decode(chunk));

export const NOTHING = "(nothing yet)";
const show = (text: string) => text || NOTHING;

export const rightScreen = (count: number) => show(screenAfter(CHUNKS.slice(0, count)).text);

/** A client that shows whatever it has, half an event included, and prints the data of every event. */
export function brokenScreen(count: number): string {
  const parser = createParser();
  const events = CHUNKS.slice(0, count).flatMap((chunk) => parser.push(chunk));
  const text = events.filter((e) => e.event === "delta").map((e) => (JSON.parse(e.data) as { text: string }).text);
  const others = events.filter((e) => e.event !== "delta").map((e) => e.data);
  return show([text.join(""), ...others, parser.pending().replaceAll("\n", " ").trim()].filter(Boolean).join(" "));
}

/**
 * A client that loses text: it parses each chunk on its own, so an event split between two chunks
 * disappears. Where that happens to lose nothing yet, it lags one event behind instead.
 */
export function droppedScreen(count: number): string {
  const chunks = CHUNKS.slice(0, count);
  const forgetful = show(chunks.map((chunk) => screenAfter([chunk]).text).join(""));
  if (forgetful !== rightScreen(count)) return forgetful;
  const parser = createParser();
  const deltas = chunks.flatMap((chunk) => parser.push(chunk)).filter((e) => e.event === "delta");
  return show(screenAfter([deltas.slice(0, -1).map(encodeEvent).join("")]).text);
}

export const EXPLAIN = [
  "The first event is whole. The second has only started, so it waits in the buffer.",
  "The second event is complete now that its start and end are joined. The third stops inside its JSON.",
  "The fourth event's data line has arrived, but not the blank line that ends it. It isn't an event yet.",
  "The blank line arrives, and two more events complete. The sixth has only begun.",
  "The last pieces arrive, then a done event with the finish reason and usage. done is not text.",
];

export const ACTIONS = [
  { id: "stream", text: "Stream it to the screen" },
  { id: "wait", text: "Wait for the whole reply, validate it, then act" },
  { id: "abort", text: "Abort the call to the provider" },
  { id: "error", text: "Send an error event, and offer a retry" },
] as const;

export type StreamAction = (typeof ACTIONS)[number]["id"];

export const SITUATIONS: readonly { id: string; text: string; answer: StreamAction; why: string }[] = [
  {
    id: "chat",
    text: "A customer asks a question in the chat window.",
    answer: "stream",
    why: "A person is waiting and can start reading at the first token.",
  },
  {
    id: "decision",
    text: "The model returns a JSON refund decision that your code will act on.",
    answer: "wait",
    why: "Half a JSON object is nothing to act on. Code needs the whole reply, checked, before it moves money.",
  },
  {
    id: "guide",
    text: "The model is writing a 2,000-word product guide for a person to read.",
    answer: "stream",
    why: "It takes a long time to finish, so the reader should start as soon as there is something to read.",
  },
  {
    id: "closed",
    text: "The user closes the tab halfway through a reply.",
    answer: "abort",
    why: "Nobody will read the rest. Stopping the call stops the output tokens you pay for.",
  },
  {
    id: "failed",
    text: "The provider fails after half the reply is already on screen.",
    answer: "error",
    why: "The 200 status has gone. All you can send is an event that says the reply was interrupted.",
  },
];
