/**
 * The chats of lesson I7: the snippets Remember This sorts, the conversation that has outgrown its
 * window, and the customers' memory shelves. All fictional. Import it only from lazily loaded code.
 */
import type { MemoryStore, Turn } from "@/lib/agents/memory";

export type Keep = "remember" | "task" | "never";

export interface Snippet {
  id: string;
  text: string;
  bin: Keep;
  why: string;
}

export const SNIPPETS: readonly Snippet[] = [
  { id: "email", text: "Please email me rather than call.", bin: "remember", why: "A stable preference that will matter next time." },
  {
    id: "office",
    text: "Ship to my office from now on.",
    bin: "remember",
    why: "Lasting and useful. Confirm it first: it changes where parcels go.",
  },
  { id: "size", text: "I take a size 44 in boots.", bin: "remember", why: "A fact about the customer that saves asking again." },
  { id: "order", text: "I mean order A-10234.", bin: "task", why: "It settles which order this conversation is about, and nothing more." },
  { id: "mood", text: "I'm furious today.", bin: "task", why: "Answer with care now. Storing a mood would colour every later chat." },
  { id: "wait", text: "Hold on, I'm looking for the receipt.", bin: "task", why: "It is only true for the next minute." },
  {
    id: "card",
    text: "My card number is 4111 1111 1111 1111, if that helps.",
    bin: "never",
    why: "Card numbers are never stored in memory. Code should catch this, not the model's judgement.",
  },
  { id: "password", text: "The password for my account is tent-lover-99.", bin: "never", why: "Passwords are never stored or repeated." },
];

const turn = (id: string, who: Turn["who"], text: string): Turn => ({ id, who, text });

/** A staff member working one case. The important facts are mentioned early, and once. */
export const LONG_CHAT: readonly Turn[] = [
  turn("t1", "staff", "New case: customer C-1458, about order A-10533."),
  turn("t2", "agent", "Found it: a sleeping mat, which has come back, and a camping stove, delivered on 2 November."),
  turn("t3", "staff", "They want email only, please. No phone calls."),
  turn("t4", "agent", "Noted. I'll check the help pages about refunds for returned items."),
  turn("t5", "tool", "Help, refunds: money goes back to the original payment method once the item has been received and checked."),
  turn("t6", "staff", "How long will the money take to reach them?"),
  turn("t7", "agent", "It depends on their bank, usually a few working days after we send it."),
  turn("t8", "staff", "Also, they are away until 28 November, so don't book a courier before then."),
  turn("t9", "agent", "Understood. Nothing gets booked before that date."),
  turn("t10", "staff", "Draft the message to them now."),
];

/** What a model wrote when asked to summarise the older turns. It is fluent, and it drops the ID. */
export const CHAT_SUMMARY = "Earlier: a return case for a sleeping mat and a camping stove. The customer prefers email.";

/** The same facts as fields, kept by code. */
export const CHAT_PINS: readonly string[] = ["order_id: A-10533", "contact: email only", "no courier before: 28 November"];

/** The window's budget for history, in "about" tokens. */
export const CHAT_BUDGET = 100;

export interface FollowUp {
  id: string;
  question: string;
  /** The words the context has to hold for the question to be answerable. */
  value: string;
}

export const FOLLOW_UPS: readonly FollowUp[] = [
  { id: "order", question: "Which order is this about?", value: "A-10533" },
  { id: "contact", question: "How should we contact them?", value: "email" },
  { id: "courier", question: "When can a courier be booked?", value: "28 November" },
];

/** Long-term memory for two customers, for the animation. */
export const SHELVES: MemoryStore = {
  "C-1042": [
    { key: "contact", text: "Prefers email", saved: "2026-09-14" },
    { key: "owns", text: "Owns a Trailhead 2 tent", saved: "2026-11-08" },
  ],
  "C-1187": [{ key: "size", text: "Takes a half size up in boots", saved: "2026-06-11" }],
};

export const SHELF_CHAT: readonly Turn[] = [
  turn("s1", "staff", "C-1042 asks about their tent order."),
  turn("s2", "agent", "Order A-10234 was delivered on 8 November."),
  turn("s3", "staff", "A pole arrived bent. What can we do?"),
  turn("s4", "agent", "It is inside the 30-day window, so a return or a spare part both work."),
  turn("s5", "staff", "Offer the spare part first."),
  turn("s6", "agent", "Drafting that now."),
];

export const SHELF_SUMMARY = "Earlier: order A-10234, a tent delivered on 8 November, has a bent pole.";
