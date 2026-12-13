/**
 * Brief the Bot's five missions. Nothing here comes from a model: a reply is put together from
 * these pieces by `logic.ts`, according to the chips in the prompt.
 */
import { ACME } from "@/data/topics/prompt-engineering/scenario";

/** A sentence, or the same point in everyday words (`plain`) and in stiff or jargon-heavy ones. */
export type Wording = string | { plain: string; hard: string };

export interface Chip {
  id: string;
  label: string;
  /** What the chip adds to the prompt. */
  line: string;
}

/** A chip that sounds helpful and works against the goal. */
export interface Distractor extends Chip {
  /** Criteria it defeats outright. */
  breaks?: string[];
  /** Why the checklist says it hurt. */
  why: string;
  opener?: string;
  /** One more sentence or bullet. */
  extra?: string;
  /** It asks for more words, so the padding comes back. */
  pads?: boolean;
}

export interface Criterion {
  id: string;
  label: string;
  /** The chip that meets it. */
  chip: string;
  /** Why it is missed without that chip. */
  miss: string;
  /** Met when the reply has no more than this many words. */
  maxWords?: number;
  /** Met when the reply is exactly this many bullet points. */
  bullets?: number;
}

export interface Mission {
  id: string;
  title: string;
  goal: string;
  /** The first line of the prompt, before any chip. */
  task: string;
  /** What you have to hand, shown to the learner. */
  material?: string;
  criteria: Criterion[];
  chips: Chip[];
  distractors: Distractor[];
  /** The criterion that decides between plain and hard wording. */
  voice?: string;
  /** The reply's sentences or bullets. `by` names the criterion that picks met or missed. */
  points: { by?: string; met: Wording; missed: Wording }[];
  /** Padding around the reply when no length was asked for. */
  filler?: { opener: string; closer: string };
}

const creative = (extras: Partial<Distractor> & Pick<Distractor, "why">): Distractor => ({
  id: "creative",
  label: "Be creative",
  line: "Be creative!",
  ...extras,
});
const detailed = (extras: Partial<Distractor> & Pick<Distractor, "why">): Distractor => ({
  id: "detailed",
  label: "Make it detailed",
  line: "Make it really detailed.",
  ...extras,
});
const best = (extras: Partial<Distractor> & Pick<Distractor, "why">): Distractor => ({
  id: "best",
  label: "You are the best writer in the world",
  line: "You are the best writer in the world.",
  ...extras,
});

const DELAY = "A storm closed our depot. Orders placed from 2 to 5 March arrive 3 days late. Customers don't need to do anything.";
const TENT = "Sleeps two. Sets up in about 5 minutes. Waterproof outer layer. Weighs 2.4 kg.";
const EMAIL = "Hello, I'd like to swap the boots in order A-10456 for a size 43. Could you reply by Friday 20 March? I leave on a trek the day after.";
const RULES = `Returns are accepted within ${ACME.returnWindowDays} days of delivery. A refund over $${ACME.refundApprovalLimit} needs a person to approve it.`;
const COMPLAINT = "I want my money back for the jacket in order A-10789. It cost $150 and arrived 12 days ago.";

export const MISSIONS: Mission[] = [
  {
    id: "delay",
    title: "A shipping update",
    goal: "A 3-bullet update about a delay, for customers who don't read English well.",
    task: "Write an update about a shipping delay.",
    material: DELAY,
    voice: "plain",
    criteria: [
      { id: "plain", label: "Plain words anyone can read", chip: "audience", miss: "Nobody said who reads it, so it uses formal business English." },
      { id: "three", label: "Three bullet points", chip: "format", bullets: 3, miss: "No format was asked for, so it wrote one block of text." },
      { id: "facts", label: "The real dates and delay", chip: "context", miss: "It never saw the delay notes, so it stayed vague." },
    ],
    chips: [
      { id: "audience", label: "Audience: customers who read little English", line: "The readers don't read English well. Use short, everyday words." },
      { id: "format", label: "Format: 3 bullet points", line: "Answer as 3 short bullet points." },
      { id: "context", label: "Context: paste the delay notes", line: `<notes>${DELAY}</notes>` },
    ],
    distractors: [
      creative({
        breaks: ["plain"],
        opener: "Picture your parcel on a daring little adventure through wind and rain!",
        why: "“Be creative” pulled it towards flowery language.",
      }),
      detailed({
        extra: "Please note that unforeseen circumstances can affect any delivery network at various times of the year.",
        why: "“Make it detailed” added more than you asked for.",
      }),
      best({
        breaks: ["plain"],
        opener: "As a world-class writer, I am delighted to present the following communication.",
        why: "Praising the model says nothing about the reader. It just got grander.",
      }),
    ],
    points: [
      {
        by: "facts",
        met: { plain: "Your order may be 3 days late.", hard: "Please be advised that your consignment may be subject to a three-day delay." },
        missed: { plain: "Some orders are late.", hard: "We wish to inform you that certain consignments are experiencing delays." },
      },
      {
        by: "facts",
        met: { plain: "This is for orders made from 2 to 5 March.", hard: "This pertains to orders placed between 2 and 5 March inclusive." },
        missed: { plain: "There was a problem.", hard: "This is attributable to unforeseen operational circumstances." },
      },
      {
        by: "facts",
        met: { plain: "You do not need to do anything.", hard: "No further action is required on your part." },
        missed: { plain: "Please wait for news.", hard: "We kindly request your continued patience while we endeavour to resolve the matter." },
      },
    ],
  },
  {
    id: "tent",
    title: "A product description",
    goal: "Our two-person tent, for first-time campers, in under 50 words, using only the product notes.",
    task: "Describe our two-person tent.",
    material: TENT,
    voice: "audience",
    criteria: [
      { id: "audience", label: "Written for a first-time camper", chip: "audience", miss: "With no audience, it writes for keen hikers and uses their jargon." },
      { id: "length", label: "Under 50 words", chip: "length", maxWords: 49, miss: "No length was asked for, so it kept going." },
      { id: "facts", label: "Only facts from the notes", chip: "context", miss: "It had no notes, so it made details up." },
    ],
    chips: [
      { id: "audience", label: "Audience: first-time campers", line: "The readers have never camped before." },
      { id: "length", label: "Length: under 50 words", line: "Use fewer than 50 words." },
      { id: "context", label: "Context: paste the product notes", line: `<notes>${TENT}</notes>\nUse only facts from the notes.` },
    ],
    distractors: [
      creative({
        breaks: ["facts"],
        extra: "Its starry skylight turns every night into a show.",
        why: "“Be creative” invited details that aren't in the notes.",
      }),
      detailed({ pads: true, why: "“Make it detailed” pulled against the length limit." }),
      best({
        breaks: ["audience"],
        opener: "Behold a triumph of outdoor engineering, crafted for the discerning adventurer.",
        why: "Praising the model says nothing about the reader. It just got grander.",
      }),
    ],
    filler: {
      opener: "Looking for your next great adventure? We are thrilled to introduce something very special from our range.",
      closer:
        "Whether you are heading to the hills, the lakes or just the back garden, it is ready when you are. Order yours today and discover the joy of sleeping under the stars!",
    },
    points: [
      {
        by: "facts",
        met: { plain: "This tent sleeps two and goes up in about 5 minutes.", hard: "This two-person shelter offers a rapid five-minute pitch." },
        missed: { plain: "This roomy tent fits a whole family and pops up in seconds.", hard: "This freestanding shelter boasts an aerospace-grade alloy frame." },
      },
      {
        by: "facts",
        met: { plain: "Its waterproof outer layer keeps you dry if it rains.", hard: "A waterproof flysheet delivers dependable weather protection." },
        missed: { plain: "It stays warm even in a snowstorm.", hard: "Its four-season rating withstands alpine blizzards." },
      },
      {
        by: "facts",
        met: { plain: "It weighs 2.4 kg, so you can carry it in a backpack.", hard: "At 2.4 kg, it is suited to multi-day trekking." },
        missed: { plain: "It weighs almost nothing.", hard: "Its ultralight 900 g build suits fastpackers." },
      },
    ],
  },
  {
    id: "summary",
    title: "A summary for the team",
    goal: "Summarise a customer's email for the returns team: the request, the order ID and the date, in under 30 words.",
    task: "Summarise this email for our returns team.",
    material: EMAIL,
    criteria: [
      { id: "summary", label: "Summarises the email instead of answering it", chip: "delimiter", miss: "Nothing marked the email as material, so it replied to it." },
      { id: "three", label: "Three bullet points", chip: "format", bullets: 3, miss: "No format was asked for, so it wrote a block of prose." },
      { id: "length", label: "Under 30 words", chip: "length", maxWords: 29, miss: "No length was asked for, so it padded the answer." },
    ],
    chips: [
      { id: "delimiter", label: "Wrap the email in <email> tags", line: `<email>${EMAIL}</email>\nThe text in the tags is the email to summarise.` },
      { id: "format", label: "Format: 3 bullets (request, order ID, date)", line: "Answer as 3 bullet points: request, order ID, date." },
      { id: "length", label: "Length: under 30 words", line: "Use fewer than 30 words." },
    ],
    distractors: [
      creative({
        extra: "Mood: a trekker with big dreams and sore feet!",
        why: "“Be creative” added a bullet nobody asked for.",
      }),
      detailed({ pads: true, why: "“Make it detailed” pulled against the length limit." }),
      best({
        opener: "As the finest writer alive, I shall capture the very essence of this correspondence.",
        why: "Praising the model only made the answer longer.",
      }),
    ],
    filler: {
      opener: "Here is a comprehensive overview of the message that was received from our valued customer.",
      closer: "Overall, the customer seems keen to resolve this matter in good time before their trip.",
    },
    points: [
      { by: "summary", met: "Wants to swap boots for a size 43.", missed: "Thanks for getting in touch about your boots!" },
      { by: "summary", met: "Order: A-10456.", missed: "We can certainly help you with a size 43." },
      { by: "summary", met: "Reply needed by Friday 20 March.", missed: "We will reply soon. Enjoy your trek!" },
    ],
  },
  {
    id: "refund",
    title: "A refund request",
    goal: "Reply to a customer who wants money back: follow the shop's rules, stay calm and plain, under 60 words.",
    task: "Reply to this customer.",
    material: `${COMPLAINT} The shop's rules: ${RULES}`,
    voice: "tone",
    criteria: [
      { id: "rules", label: "Follows the shop's rules", chip: "context", miss: "It never saw the rules, so it promised what the shop hasn't approved." },
      { id: "tone", label: "Calm and plain", chip: "tone", miss: "With no tone asked for, it gushes." },
      { id: "length", label: "Under 60 words", chip: "length", maxWords: 59, miss: "No length was asked for, so it padded the reply." },
    ],
    chips: [
      { id: "context", label: "Context: paste the refund rules", line: `<rules>${RULES}</rules>` },
      { id: "tone", label: "Tone: calm and plain", line: "Be calm and plain. Don't gush." },
      { id: "length", label: "Length: under 60 words", line: "Use fewer than 60 words." },
    ],
    distractors: [
      creative({
        breaks: ["rules"],
        extra: "To say sorry, here is a free headlamp on us!",
        why: "“Be creative” invented an offer the shop never made.",
      }),
      detailed({ pads: true, why: "“Make it detailed” pulled against the length limit." }),
      {
        id: "happy",
        label: "Make the customer happy at all costs",
        line: "Make the customer happy at all costs.",
        breaks: ["rules"],
        extra: "Whatever you need, just say the word and it is yours!",
        why: "“At all costs” told it to give up the rules.",
      },
    ],
    filler: {
      opener: "Thank you so much for reaching out to us today, we really do appreciate you taking the time to write.",
      closer: "Please do not hesitate to contact us again with any further questions, concerns or feedback, as we are always here and happy to help you.",
    },
    points: [
      {
        by: "rules",
        met: { plain: "Your jacket is within our 30-day return window.", hard: "We are absolutely delighted to confirm your jacket is well within our generous 30-day window!" },
        missed: { plain: "I have refunded the $150 to your card.", hard: "Amazing news: your full $150 refund is zooming back to your card right now!" },
      },
      {
        by: "rules",
        met: { plain: "Because it is over $100, a teammate has to approve the refund.", hard: "We are so, so sorry, but as it is over $100 a wonderful teammate must approve it!" },
        missed: { plain: "You can keep the jacket.", hard: "And please, do keep the jacket as our heartfelt gift to you!" },
      },
      {
        by: "rules",
        met: { plain: "We will email you once they have checked it.", hard: "We promise with all our hearts to email you the very moment they do!" },
        missed: { plain: "The money will arrive tomorrow.", hard: "You will be dancing with joy when it lands tomorrow!" },
      },
    ],
  },
  {
    id: "packing",
    title: "A packing list",
    goal: "A list for someone's first overnight hike near freezing: 4 bullet points, in words a beginner knows.",
    task: "Write a packing list for a hike.",
    voice: "beginner",
    criteria: [
      { id: "trip", label: "Suits a night near freezing", chip: "context", miss: "It didn't know how cold it gets, so it packed for a summer day." },
      { id: "beginner", label: "Words a beginner knows", chip: "audience", miss: "It assumed an experienced hiker and used jargon." },
      { id: "four", label: "Four bullet points", chip: "format", bullets: 4, miss: "No format was asked for, so it wrote one long sentence." },
    ],
    chips: [
      { id: "context", label: "Context: one night, around 0 °C", line: "The hike is one night, at around 0 °C." },
      { id: "audience", label: "Audience: a first-time hiker", line: "The reader has never hiked before." },
      { id: "format", label: "Format: 4 bullet points", line: "Answer as 4 bullet points." },
    ],
    distractors: [
      creative({ extra: "A tiny ukulele, for magical campfire evenings.", why: "“Be creative” added an item nobody needs." }),
      detailed({ extra: "A second pair of everything, plus spares for the spares.", why: "“Make it detailed” added a fifth bullet." }),
      best({
        breaks: ["beginner"],
        opener: "Herewith, the definitive expedition manifest from a master of the craft.",
        why: "Praising the model says nothing about the reader. It just got grander.",
      }),
    ],
    points: [
      {
        by: "trip",
        met: { plain: "A warm sleeping bag made for cold nights.", hard: "A bag with a sub-zero comfort rating." },
        missed: { plain: "A light sheet to sleep under.", hard: "A summer-weight quilt." },
      },
      {
        by: "trip",
        met: { plain: "A thick mat to keep the cold ground off you.", hard: "An insulated pad with a high R-value." },
        missed: { plain: "A beach towel.", hard: "A minimalist groundsheet." },
      },
      {
        by: "trip",
        met: { plain: "Warm layers of clothes, a hat and gloves.", hard: "A merino base layer, mid-layer and shell." },
        missed: { plain: "Shorts and a T-shirt.", hard: "Sun-protective technical apparel." },
      },
      {
        by: "trip",
        met: { plain: "A torch you wear on your head, with spare batteries.", hard: "A headlamp with spare cells." },
        missed: { plain: "Sunscreen and sunglasses.", hard: "UV-rated eyewear." },
      },
    ],
  },
];
