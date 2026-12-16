/**
 * The requests of lesson I9. Switchboard's second round uses a scripted classifier: each request
 * carries the label and confidence it "returned", some of them wrong. Import it only from lazily
 * loaded code.
 */
import type { LabelledRequest } from "@/lib/agents/router";

export const LANES = {
  billing: { label: "Billing", gets: "Billing prompt and refund tools" },
  returns: { label: "Returns", gets: "Returns rules and label tools" },
  product: { label: "Product", gets: "Help-centre search" },
  "small-talk": { label: "Small talk", gets: "A small, cheap model" },
  person: { label: "A person", gets: "Handed to staff" },
} as const;

export type Lane = keyof typeof LANES;
export const LANE_IDS = Object.keys(LANES) as Lane[];

export interface Sorted {
  id: string;
  text: string;
  lane: Lane;
  why: string;
}

export const BY_HAND: readonly Sorted[] = [
  { id: "twice", text: "I was charged twice for my order.", lane: "billing", why: "Money taken is a billing matter, with the tools to check payments." },
  { id: "fit", text: "The boots don't fit. How do I send them back?", lane: "returns", why: "Sending something back is a return." },
  { id: "freestanding", text: "Is the Trailhead 2 freestanding?", lane: "product", why: "A question about the product, answered from the help centre." },
  { id: "thanks", text: "Thanks, that's all!", lane: "small-talk", why: "No tools or reasoning needed, so a small model will do." },
  { id: "lawyer", text: "I'm taking this to my lawyer.", lane: "person", why: "A legal threat goes to a person, not to a bot." },
  { id: "label", text: "Where do I print my return label?", lane: "returns", why: "Return labels belong to the returns path." },
  { id: "invoice", text: "Can I get an invoice for order A-10234?", lane: "billing", why: "Invoices are billing." },
  { id: "hurt", text: "A tent pole snapped and cut my hand.", lane: "person", why: "Someone was hurt. That needs a person straight away." },
];

const request = (id: string, truth: Lane, label: Lane, confidence: number, text: string): LabelledRequest<Lane> => ({
  id,
  text,
  truth,
  label,
  confidence,
});

/** Labelled by hand (`truth`), and what the scripted classifier said. */
export const LABELLED: readonly LabelledRequest<Lane>[] = [
  request("r01", "billing", "billing", 0.96, "Why is there a second charge on my card?"),
  request("r02", "returns", "returns", 0.94, "I want to return a sleeping mat."),
  request("r03", "product", "product", 0.92, "Which gas canister fits the camping stove?"),
  request("r04", "small-talk", "small-talk", 0.91, "Great, thank you!"),
  request("r05", "billing", "billing", 0.88, "Can I pay by bank transfer?"),
  request("r06", "returns", "returns", 0.86, "How long do I have to send something back?"),
  request("r07", "product", "product", 0.83, "Is the Trailhead 2 waterproof?"),
  request("r08", "person", "person", 0.74, "This is the third time I've had to write. I'm done."),
  request("r09", "product", "product", 0.69, "Will the torch survive a night in the rain?"),
  request("r10", "returns", "billing", 0.55, "I sent it back. Where's my money?"),
  request("r11", "person", "small-talk", 0.62, "Oh great, wonderful, another broken pole."),
  request("r12", "person", "returns", 0.81, "Send someone to collect this today or I'll report you."),
];

export const THRESHOLD = { min: 0.5, max: 0.95, step: 0.05, start: 0.5 };

export const TARGETS = { misroutes: 1, fallbacks: 3 };

/** For the animation: clear requests, then one that could mean two things. */
export const ANIMATION_REQUESTS: readonly LabelledRequest<Lane>[] = [
  request("a1", "billing", "billing", 0.95, "I was charged twice."),
  request("a2", "product", "product", 0.91, "Is the Trailhead 2 freestanding?"),
  request("a3", "small-talk", "small-talk", 0.97, "Thanks!"),
  request("a4", "person", "person", 0.93, "I'm calling my lawyer."),
  request("a5", "returns", "returns", 0.48, "It's broken and I want my money back, or a new one, I don't know."),
];

export const ANIMATION_THRESHOLD = 0.7;
