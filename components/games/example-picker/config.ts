/** Example Picker's three tasks: candidate examples, and the hidden messages they are tested on. */
import { ACME } from "@/data/topics/prompt-engineering/scenario";

export interface Example {
  id: string;
  input: string;
  output: string;
  /** The kind of message it shows. */
  label: string;
  /** The trick in it, if it has one. */
  edge?: string;
  /** Its answer is written in a different style from the rest. */
  odd?: boolean;
}

export interface TestInput {
  id: string;
  input: string;
  label: string;
  edge?: string;
  /** Borderline: a lopsided set of examples pulls it its way. */
  ambiguous?: boolean;
  expected: string;
  /** What the toy model says with nothing to copy. */
  guess: string;
  /** What it says when pulled towards the majority, if that isn't the majority's own name. */
  pulled?: string;
}

export interface Round {
  id: string;
  title: string;
  /** The instruction the model gets along with your examples. */
  instruction: string;
  hint: string;
  /** How many examples to choose. */
  pick: number;
  kinds: Record<string, string>;
  edges: Record<string, string>;
  pool: Example[];
  tests: TestInput[];
  /** The answer written the odd way, which your code can't read. */
  oddStyle: (answer: string) => string;
}

const capital = (word: string) => word[0].toUpperCase() + word.slice(1);

const MONTHS = ["January", "February", "March", "April"];
const spelledDate = (answer: string) => {
  const match = /^(\d{4})-(\d\d)-(\d\d)$/.exec(answer);
  return match ? `${Number(match[3])} ${MONTHS[Number(match[2]) - 1]} ${match[1]}` : "No date was given.";
};

export const ROUNDS: Round[] = [
  {
    id: "tickets",
    title: "Sort the tickets",
    instruction: `Reply with one category: ${ACME.categories.join(", ")}.`,
    hint: "A normal day at Acme brings mostly shipping, returns and billing messages.",
    pick: 3,
    kinds: Object.fromEntries(ACME.categories.map((c) => [c, c])),
    edges: { "refund-return": "a return that talks about money" },
    oddStyle: (answer) => `Category: ${capital(answer)}.`,
    pool: [
      { id: "b1", input: "I was charged twice for order A-10110.", output: "billing", label: "billing" },
      { id: "s1", input: "Where is my parcel? Tracking hasn't moved since Monday.", output: "shipping", label: "shipping" },
      { id: "r1", input: "These boots don't fit. How do I send them back?", output: "returns", label: "returns" },
      { id: "p1", input: "Is the two-person tent warm enough for October?", output: "product-question", label: "product-question" },
      { id: "s3", input: "My tracking link shows an error.", output: "Category: Shipping.", label: "shipping", odd: true },
      { id: "b2", input: "My invoice shows the wrong company name.", output: "billing", label: "billing" },
      { id: "r2", input: "I sent the jacket back. When will my money arrive?", output: "returns", label: "returns", edge: "refund-return" },
      { id: "g1", input: "The checkout button does nothing on my phone.", output: "bug", label: "bug" },
      { id: "s2", input: "Can you send my order to Dublin instead?", output: "shipping", label: "shipping" },
    ],
    tests: [
      { id: "t1", input: "My order still hasn't shipped.", label: "shipping", expected: "shipping", guess: "product-question" },
      { id: "t2", input: "The courier says it was delivered, but there's nothing here.", label: "shipping", expected: "shipping", guess: "bug" },
      { id: "t3", input: "Can I change the delivery address?", label: "shipping", expected: "shipping", guess: "product-question" },
      { id: "t4", input: "I'd like to return a sleeping bag.", label: "returns", expected: "returns", guess: "product-question" },
      {
        id: "t5",
        input: "I returned my stove last week, but I've had no money back.",
        label: "returns",
        edge: "refund-return",
        ambiguous: true,
        expected: "returns",
        guess: "billing",
      },
      { id: "t6", input: "Why is there an extra fee on my card?", label: "billing", expected: "billing", guess: "shipping" },
      { id: "t7", input: "I need a receipt with our tax number.", label: "billing", expected: "billing", guess: "product-question" },
      { id: "t8", input: "Does this headlamp take normal batteries?", label: "product-question", expected: "product-question", guess: "bug" },
    ],
  },
  {
    id: "dates",
    title: "Pull out the delivery date",
    instruction: "Reply with the delivery date as YYYY-MM-DD, or none. Today is 2026-03-10.",
    hint: "Customers write dates in words or numbers (day first), and many mention no delivery at all.",
    pick: 3,
    kinds: { words: "date in words", numbers: "date in numbers", none: "no delivery date" },
    edges: { "two-dates": "two dates, one is the delivery" },
    oddStyle: spelledDate,
    pool: [
      { id: "w1", input: "It arrived on 4 March.", output: "2026-03-04", label: "words" },
      { id: "n1", input: "The courier left it on 05/03.", output: "2026-03-05", label: "numbers" },
      { id: "x1", input: "My stove still hasn't arrived.", output: "none", label: "none" },
      { id: "w2", input: "Delivered on 12 February, all fine.", output: "2026-02-12", label: "words" },
      { id: "w4", input: "It was delivered on 9 March.", output: "9 March 2026", label: "words", odd: true },
      { id: "n2", input: "Got it 28/02, but the box was torn.", output: "2026-02-28", label: "numbers" },
      { id: "w3", input: "I ordered on 1 March and it came on 6 March.", output: "2026-03-06", label: "words", edge: "two-dates" },
      { id: "x2", input: "Where is order A-10234?", output: "none", label: "none" },
      { id: "n3", input: "Dropped off 02/03.", output: "02/03/2026", label: "numbers", odd: true },
    ],
    tests: [
      { id: "t1", input: "The tent turned up on 7 March.", label: "words", expected: "2026-03-07", guess: "7 March" },
      { id: "t2", input: "Delivered 27 February. Thanks!", label: "words", expected: "2026-02-27", guess: "27 February" },
      {
        id: "t3",
        input: "I paid on 2 March; the parcel came on 8 March.",
        label: "words",
        edge: "two-dates",
        expected: "2026-03-08",
        guess: "2026-03-02",
      },
      { id: "t4", input: "Received 04/03, one pole missing.", label: "numbers", expected: "2026-03-04", guess: "2026-04-03" },
      { id: "t5", input: "It got here on 08/03.", label: "numbers", expected: "2026-03-08", guess: "2026-08-03" },
      {
        id: "t6",
        input: "I ordered on 3 March and I'm still waiting.",
        label: "none",
        ambiguous: true,
        expected: "none",
        guess: "2026-03-03",
        pulled: "2026-03-03",
      },
      {
        id: "t7",
        input: "It should have come last week. Nothing yet.",
        label: "none",
        ambiguous: true,
        expected: "none",
        guess: "2026-03-03",
        pulled: "2026-03-03",
      },
      { id: "t8", input: "Can you tell me where my boots are?", label: "none", expected: "none", guess: "2026-03-10" },
    ],
  },
  {
    id: "mood",
    title: "Tag the mood",
    instruction: "Reply with the customer's mood: calm, annoyed or angry.",
    hint: "Watch for people whose words and mood don't match.",
    pick: 4,
    kinds: { calm: "calm", annoyed: "annoyed", angry: "angry" },
    edges: { sarcasm: "sarcasm", "polite-angry": "very polite, very angry" },
    oddStyle: (answer) => `Mood: ${answer.toUpperCase()}!!`,
    pool: [
      { id: "c1", input: "Hi! Could you tell me when my tent ships?", output: "calm", label: "calm" },
      { id: "a1", input: "This is the second time I'm asking about my refund.", output: "annoyed", label: "annoyed" },
      { id: "g1", input: "THIS IS RIDICULOUS. I want my money back NOW.", output: "angry", label: "angry" },
      { id: "c2", input: "Thanks for the quick reply, no rush on my side.", output: "calm", label: "calm" },
      { id: "a3", input: "Great. Another week with no tent. Lovely service.", output: "annoyed", label: "annoyed", edge: "sarcasm" },
      { id: "g4", input: "Worst shop ever!!!", output: "Mood: ANGRY!!", label: "angry", odd: true },
      {
        id: "g3",
        input: "With respect, I will never order again, and I expect my refund today.",
        output: "angry",
        label: "angry",
        edge: "polite-angry",
      },
      { id: "a2", input: "The zip broke after one trip. A bit disappointing.", output: "annoyed", label: "annoyed" },
      { id: "g2", input: "You charged me twice and ignored three emails. Unacceptable.", output: "angry", label: "angry" },
    ],
    tests: [
      { id: "t1", input: "Do you have this jacket in green?", label: "calm", expected: "calm", guess: "annoyed" },
      { id: "t2", input: "Just checking my order went through. Thanks!", label: "calm", expected: "calm", guess: "annoyed" },
      { id: "t3", input: "Which sleeping mat would suit a beginner?", label: "calm", expected: "calm", guess: "annoyed" },
      { id: "t4", input: "I've been waiting ten days. Any update?", label: "annoyed", expected: "annoyed", guess: "calm" },
      { id: "t5", input: "The lamp stopped working after two nights.", label: "annoyed", expected: "annoyed", guess: "calm" },
      {
        id: "t6",
        input: "Oh wonderful, the wrong size again. Thank you so much.",
        label: "annoyed",
        edge: "sarcasm",
        ambiguous: true,
        expected: "annoyed",
        guess: "calm",
      },
      { id: "t7", input: "SEND MY REFUND. I AM DONE WITH YOU.", label: "angry", expected: "angry", guess: "annoyed" },
      {
        id: "t8",
        input: "I must politely insist on a full refund today, or I will dispute the charge.",
        label: "angry",
        edge: "polite-angry",
        ambiguous: true,
        expected: "angry",
        guess: "calm",
      },
    ],
  },
];

/** The toy model's rules, shown on screen. `logic.ts` follows exactly these. */
export const TOY_RULES = [
  "A message is handled when one of your examples is of the same kind. A tricky message also needs an example with the same trick.",
  "With nothing to copy, the model guesses.",
  "If more than half of your examples are of one kind, borderline messages are pulled towards it.",
  "An example with its answer written differently makes the model copy that style for messages of its kind, and your code can't read them.",
];
