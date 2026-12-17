/**
 * The 40-request evaluation set for Acme Assist's reply feature (lessons A12 and A14). Each request
 * has its token segments, and stored labels: whether the small and the large model answer it
 * acceptably, whether the check would notice a bad small-model answer, what the scripted difficulty
 * classifier says, and whether it is a repeat of an earlier question. The labels are Illustrative, made
 * up to be explainable: nothing here comes from a real model. Import only from lazily loaded code.
 */
import type { EvalRequest, Segments } from "@/lib/appeng/modelRouter";

export const EVAL_LABEL = "Illustrative: 40 made-up requests with stored quality labels. Real ones need a real evaluation set.";

const TENANT_CYCLE = ["t-acme", "t-books", "t-acme", "t-gear", "t-bikes", "t-books", "t-acme", "t-gear"] as const;

let counter = 0;

function make(
  text: string,
  difficulty: EvalRequest["difficulty"],
  fields: Partial<Pick<EvalRequest, "image" | "short" | "caught" | "predictedHard" | "repeat">> & { smallOk: boolean; largeOk?: boolean },
): EvalRequest {
  const i = counter++;
  const tenant = TENANT_CYCLE[i % TENANT_CYCLE.length];
  const wobble = i % 5;
  const segments: Segments =
    difficulty === "easy"
      ? { system: 1800, history: 300 + wobble * 30, retrieved: 600 + wobble * 40, question: 20, output: 120 + (i % 3) * 10 }
      : difficulty === "medium"
        ? { system: 1800, history: 900 + wobble * 40, retrieved: 2400 + wobble * 60, question: 40, output: 350 + (i % 3) * 20 }
        : { system: 1800, history: 1300 + wobble * 50, retrieved: 3200 + wobble * 80, question: 80, output: 520 + (i % 3) * 30 };
  if (fields.image) {
    segments.history = 200;
    segments.retrieved = 800;
    segments.question = 1200; // the photo, as tokens
    segments.output = 250;
  }
  return {
    id: `r-${String(i + 1).padStart(2, "0")}`,
    text,
    tenant,
    euOnly: tenant === "t-gear",
    difficulty,
    image: fields.image ?? false,
    short: fields.short ?? false,
    segments,
    ok: { small: fields.smallOk, large: fields.largeOk ?? true },
    caught: fields.caught ?? true,
    predictedHard: fields.predictedHard ?? difficulty === "hard",
    repeat: fields.repeat ?? false,
  };
}

const easy = (text: string, extra: Partial<Omit<Parameters<typeof make>[2], "smallOk">> = {}) => make(text, "easy", { smallOk: true, ...extra });

export const EVAL_SET: readonly EvalRequest[] = [
  easy("What is your returns window?", { repeat: true }),
  easy("thanks, that's all!", { short: true }),
  easy("Do you ship to Canada?", { repeat: true }),
  easy("Where can I find my receipt?"),
  easy("What are your opening hours?", { repeat: true }),
  easy("ok great, thank you", { short: true }),
  easy("How do I reset my password?", { repeat: true }),
  easy("Is the Trailhead 2 tent waterproof?", { repeat: true }),
  easy("Do you sell gift cards?", { repeat: true }),
  easy("got it, bye!", { short: true }),
  easy("How long does standard delivery take?", { repeat: true }),
  easy("Can I change my delivery address?"),
  easy("What sizes do the boots come in?", { repeat: true }),
  easy("great, that works", { short: true }),
  easy("Where is your nearest store?"),
  easy("How do I cancel an order?", { repeat: true }),
  easy("Do you price-match?", { repeat: true }),
  easy("thanks!", { short: true }),
  easy("Do the sleeping bags come with a sack?"),
  easy("How do I contact a person?", { repeat: true }),
  easy("What payment methods do you take?"),
  easy("perfect, cheers", { short: true }),
  easy("Can I pick up my order in store?", { repeat: true }),
  easy("Is there a student discount?"),
  easy("How do I wash the rain jacket?"),
  easy("Do you repair stoves?"),
  make("Can I return boots I wore twice?", "medium", { smallOk: true }),
  make("Compare the two tents for a family of four", "medium", { smallOk: true }),
  make("My order shows delivered but I never got it", "medium", { smallOk: true }),
  make("Which sleeping bag is warmer for winter camping?", "medium", { smallOk: true }),
  make("Can I get a refund on a stove I used once?", "medium", { smallOk: true }),
  make("Why was I charged twice for one order?", "medium", { smallOk: false, caught: true, predictedHard: true }),
  make("Does the warranty cover a snapped pole?", "medium", { smallOk: false, caught: true, predictedHard: true }),
  make("Can I swap one item in a three-item order?", "medium", { smallOk: false, caught: false, predictedHard: false }),
  make("A dispute covering three orders and two policies", "hard", { smallOk: false, caught: true }),
  make("Refund a damaged tent bought with a gift card and a coupon", "hard", { smallOk: false, caught: true, predictedHard: false }),
  make("Summarise this month's complaints about delivery delays", "hard", { smallOk: false, caught: true }),
  make("Work out whether this bulk order qualifies for the trade discount", "hard", { smallOk: false, largeOk: false, caught: false }),
  make("Photo of a damaged tent: is this covered?", "medium", { smallOk: false, image: true, caught: true, predictedHard: true }),
  make("Photo of a delivery label: where is it going?", "easy", { smallOk: false, image: true, caught: true, predictedHard: false }),
];

export const evalRequest = (id: string) => EVAL_SET.find((r) => r.id === id)!;

/** The five requests of Route Planner's first round: the right model for each, and why. */
export const ROUTE_CASES = [
  { id: "photo", text: "A photo of a damaged tent", note: "It needs a model that can read an image." },
  { id: "eu", text: "A question from t-gear, whose contract keeps data in the EU", note: "The tenant's policy decides, whatever the request says." },
  { id: "down", text: "Provider A returns 503", note: "A request from t-acme arrives while Provider A is down." },
  { id: "thanks", text: "“thanks, that's all!”", note: "A short chat turn." },
  { id: "dispute", text: "A dispute covering three orders and two policies", note: "Hard: several documents and several rules." },
] as const;

/** Route Planner's round 2: quality at least 95% of all-large's, cost at most 40% of it, p95 under 14 seconds. */
export const ROUTE_TARGETS = { qualityShare: 0.95, costShare: 0.4, latencySeconds: 14 } as const;

/** Budget Cutter's round 2: cost cut by at least half, quality down at most 3 points, p95 no worse. */
export const BUDGET_TARGETS = { cutShare: 0.5, qualityPoints: 3 } as const;
