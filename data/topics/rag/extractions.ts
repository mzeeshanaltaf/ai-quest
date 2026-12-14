/**
 * What a naive parser gets out of four of Acme's documents (lesson I6): menus and banners, two
 * columns, repeated headers, and a scan with no text. The sentences come from the corpus; the mess
 * around them is written here. Import it only from lazily loaded code.
 */
import type { Check, Extraction, ExtractLine, LayoutBox, OcrWord } from "@/lib/rag/clean";
import { docById, sentenceById } from "./corpus";

const text = (id: string) => sentenceById(id).text;

/**
 * A sentence cut into printed lines. Each mark shows where a line ends with `|`, such as
 * "agreed in ad|": a cut inside a word gets a hyphen, as typesetting does.
 */
export function wrap(sentence: string, ...marks: string[]): string[] {
  const lines: string[] = [];
  let from = 0;
  for (const mark of marks) {
    const before = mark.slice(0, mark.indexOf("|"));
    const at = sentence.indexOf(before, from);
    if (at < 0) throw new Error(`"${before}" is not in "${sentence}"`);
    const cut = at + before.length;
    const midWord = /\p{L}/u.test(sentence[cut - 1]) && /\p{L}/u.test(sentence[cut]);
    lines.push(sentence.slice(from, cut).trim() + (midWord ? "-" : ""));
    from = cut;
  }
  lines.push(sentence.slice(from).trim());
  return lines;
}

/** A shipping help page as a text dump of its HTML: the menu, the banners and the footer come too. */
const HELP_PAGE: Extraction = {
  kind: "text",
  lines: [
    { element: "nav", text: "Home   Tents   Boots   Sale   Basket (0)" },
    { element: "banner", text: "We use cookies to improve your experience. Accept cookies" },
    { element: "nav", text: "Help  >  Shipping & delivery" },
    { element: "main", text: docById("shipping-policy").meta.title },
    { element: "main", text: "Delivery times" },
    { element: "main", text: text("sh-uk") },
    { element: "main", text: text("sh-eu") },
    { element: "banner", text: "Join our newsletter for 10% off your first order" },
    { element: "main", text: "Tracking" },
    { element: "main", text: text("sh-track") },
    { element: "footer", text: "© Acme Outdoor · Privacy · Terms · Careers" },
  ],
};

/** Stacks lines into one column of boxes, from row `from` down. */
const column = (x: number, from: number, lines: readonly string[]): LayoutBox[] => lines.map((line, i) => ({ x, y: from + i, text: line }));

/** A table row of the manual, "Weight: 2.1 kg", as two cells side by side. */
const row = (y: number, id: string): LayoutBox[] => {
  const [name, value] = text(id).split(": ");
  return [
    { x: 0, y, text: name, cell: true },
    { x: 1, y, text: value, cell: true },
  ];
};

const LEFT = [
  "Setting up",
  ...wrap(text("tm-footprint"), "on flat |", "down the |"),
  ...wrap(text("tm-poles"), "through the |"),
];

const RIGHT = [
  "Replacing a pole",
  ...wrap(text("tm-split"), "splits, slide |", "over the |"),
  ...wrap(text("tm-bent"), "straight, |"),
];

/** A page of the tent manual: two columns, with the specification table under them. */
const MANUAL_PAGE: Extraction = {
  kind: "page",
  boxes: [...column(0, 0, LEFT), ...column(1, 0, RIGHT), ...row(10, "tm-weight"), ...row(11, "tm-packed"), ...row(12, "tm-sleeps")],
};

const page = (n: number, lines: readonly string[]): ExtractLine[] => [
  { page: n, text: "ACME OUTDOOR · STAFF ONLY" },
  ...lines.map((line) => ({ page: n, text: line })),
  { page: n, text: `Staff expense policy · Page ${n} of 2` },
];

/** Two pages of the expense policy: the same header and footer on each, and words split by hyphens. */
const POLICY_PAGES: Extraction = {
  kind: "text",
  lines: [
    ...page(1, [
      "Travel and meals",
      ...wrap(text("ex-travel"), "travel and |", "agreed in ad|"),
      ...wrap(text("ex-meals"), "while travel|", "booked at |"),
    ]),
    ...page(2, ["Receipts and claims", ...wrap(text("ex-receipt"), "needs a re|", "claims with|")]),
  ],
};

/** How sure the made-up OCR is of the words it finds hard. Everything else reads clearly. */
const UNSURE: Record<string, number> = { "0rder": 0.41, "A-10877:": 0.72, "pole": 0.77 };

const read = (id: string): OcrWord[] =>
  text(id)
    .split(" ")
    .map((word, i) => ({ text: word, confidence: UNSURE[word] ?? 0.99 - (i % 4) / 100 }));

/** The delivery note is a photo of paper. */
export const SCAN: Extraction = { kind: "scan", lines: [read("dn-order"), read("dn-damage"), read("dn-missing")] };

export interface Round {
  id: string;
  title: string;
  /** What the learner is looking at. */
  brief: string;
  extraction: Extraction;
  checks: readonly Check[];
  /** Shown once the page is clean. */
  why: string;
}

export const ROUNDS: readonly Round[] = [
  {
    id: "help-page",
    title: "A help page",
    brief: "The shipping page, saved from the website and dumped to text.",
    extraction: HELP_PAGE,
    checks: [
      { kind: "gone", label: "No “Accept cookies” line", text: "Accept cookies" },
      { kind: "gone", label: "No shop menu", text: "Basket" },
      { kind: "gone", label: "No page footer", text: "Careers" },
      { kind: "reads", label: "The UK delivery time is still there", text: text("sh-uk") },
    ],
    why: "Menus, banners and footers repeat across a site. Left in, they end up in chunks and match questions they can't answer.",
  },
  {
    id: "two-columns",
    title: "A manual page",
    brief: "A PDF page of the Trailhead 2 manual: two columns, with a table of specifications below.",
    extraction: MANUAL_PAGE,
    checks: [
      { kind: "reads", label: "The pole instruction reads as one sentence", text: text("tm-poles") },
      { kind: "reads", label: "The repair instruction reads as one sentence", text: text("tm-split") },
      { kind: "line", label: `The table reads “${text("tm-weight")}”`, text: text("tm-weight") },
    ],
    why: "A PDF stores where each piece of text sits, not the order to read it in. The layout gives the order, and keeps each value beside its name.",
  },
  {
    id: "policy-pages",
    title: "A two-page policy",
    brief: "The staff expense policy, a PDF with the same header and footer on every page.",
    extraction: POLICY_PAGES,
    checks: [
      { kind: "gone", label: "No “STAFF ONLY” header", text: "STAFF ONLY" },
      { kind: "gone", label: "No page-number footer", text: "of 2" },
      { kind: "reads", label: "“travelling” appears whole", text: "travelling" },
      { kind: "reads", label: "“needs a receipt” appears whole", text: "needs a receipt" },
    ],
    why: "A header on every page would turn up in every chunk, and a word cut by a hyphen matches no search for that word.",
  },
  {
    id: "delivery-note",
    title: "A scanned delivery note",
    brief: "A photo of a paper delivery note, uploaded as an image.",
    extraction: SCAN,
    checks: [
      { kind: "reads", label: "The note has text to chunk", text: "Delivery note" },
      { kind: "reads", label: "The order number can be found", text: "A-10877" },
    ],
    why: "A picture has no text until OCR reads it. Look at the unsure words: “0rder” has a zero where the O should be.",
  },
];
