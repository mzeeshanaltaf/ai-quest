/**
 * The text-cleaning steps of lesson I6, as pure functions over what a naive parser gets out of a
 * document. Nothing here reads real PDFs or images: the raw extractions are written by hand, and OCR
 * "reads" words stored with the scan. The cleaning itself is real.
 */

export type CleanStep = "ocr" | "columns" | "tables" | "repeated" | "boilerplate" | "hyphens";

/** The tools, in the order they run, whatever order they are chosen in. */
export const CLEAN_STEPS: { id: CleanStep; label: string }[] = [
  { id: "ocr", label: "Run OCR" },
  { id: "columns", label: "Reorder columns" },
  { id: "tables", label: "Rebuild table rows" },
  { id: "repeated", label: "Remove repeated header and footer lines" },
  { id: "boilerplate", label: "Strip boilerplate" },
  { id: "hyphens", label: "Join hyphenated line breaks" },
];

export interface ExtractLine {
  text: string;
  page?: number;
  /** For web pages: the part of the page the line sat in. */
  element?: "nav" | "banner" | "main" | "footer";
}

/** A box of text on a PDF page: where it sits, and whether it is a table cell. */
export interface LayoutBox {
  x: number;
  y: number;
  text: string;
  cell?: boolean;
}

/** A word as OCR read it, and how sure it was, from 0 to 1. */
export interface OcrWord {
  text: string;
  confidence: number;
}

export type Extraction =
  /** Text that comes out line by line: web pages and simple PDFs. */
  | { kind: "text"; lines: readonly ExtractLine[] }
  /** A PDF whose characters are placed by position. */
  | { kind: "page"; boxes: readonly LayoutBox[] }
  /** A picture of a page: no text at all until OCR reads it. */
  | { kind: "scan"; lines: readonly (readonly OcrWord[])[] };

export interface CleanLine {
  text: string;
  page?: number;
  element?: ExtractLine["element"];
  /** For OCR output. */
  words?: readonly OcrWord[];
}

/** Below this, a word is worth a person's look. */
export const LOW_CONFIDENCE = 0.8;

/** Boxes by row, top to bottom, each row left to right. */
function rows(boxes: readonly LayoutBox[]): LayoutBox[][] {
  const byY = new Map<number, LayoutBox[]>();
  for (const box of boxes) byY.set(box.y, [...(byY.get(box.y) ?? []), box]);
  return [...byY.entries()].sort((a, b) => a[0] - b[0]).map(([, row]) => row.sort((a, b) => a.x - b.x));
}

/** A naive parser reads straight across the page, so two columns interleave. */
export const readAcross = (boxes: readonly LayoutBox[]): string[] => rows(boxes).map((row) => row.map((b) => b.text).join(" "));

/** A layout-aware parser finishes one column before starting the next. */
export const readColumns = (boxes: readonly LayoutBox[]): string[] =>
  [...boxes].sort((a, b) => a.x - b.x || a.y - b.y).map((b) => b.text);

/** A table read as running text: every cell, one after another. */
export const flattenTable = (cells: readonly LayoutBox[]): string[] =>
  cells.length === 0 ? [] : [rows(cells).flatMap((row) => row.map((b) => b.text)).join(" ")];

/** One line per row, each value beside its name. */
export const tableRows = (cells: readonly LayoutBox[]): string[] => rows(cells).map((row) => row.map((b) => b.text).join(": "));

/** Lines that turn up on more than one page, page numbers aside, are headers and footers. */
export function dropRepeated<T extends CleanLine>(lines: readonly T[]): T[] {
  const shape = (line: CleanLine) => line.text.replace(/\d+/g, "#");
  const pages = new Map<string, Set<number>>();
  for (const line of lines) {
    if (line.page === undefined) continue;
    pages.set(shape(line), (pages.get(shape(line)) ?? new Set()).add(line.page));
  }
  return lines.filter((line) => (pages.get(shape(line))?.size ?? 0) < 2);
}

/** Menus, banners and footers, told apart by the part of the web page they sat in. */
export const stripBoilerplate = <T extends CleanLine>(lines: readonly T[]): T[] =>
  lines.filter((line) => line.element === undefined || line.element === "main");

/** "deliv-" then "ery" becomes "delivery". */
export function joinHyphenated(lines: readonly CleanLine[]): CleanLine[] {
  const out: CleanLine[] = [];
  for (const line of lines) {
    const last = out.at(-1);
    if (last && /\p{Ll}-$/u.test(last.text) && /^\p{Ll}/u.test(line.text)) out[out.length - 1] = { ...last, text: last.text.slice(0, -1) + line.text };
    else out.push(line);
  }
  return out;
}

export function clean(extraction: Extraction, steps: ReadonlySet<CleanStep>): CleanLine[] {
  let lines: CleanLine[];
  if (extraction.kind === "scan") {
    lines = steps.has("ocr") ? extraction.lines.map((words) => ({ words, text: words.map((w) => w.text).join(" ") })) : [];
  } else if (extraction.kind === "page") {
    const body = extraction.boxes.filter((b) => !b.cell);
    const cells = extraction.boxes.filter((b) => b.cell);
    const text = steps.has("columns") ? readColumns(body) : readAcross(body);
    const table = steps.has("tables") ? tableRows(cells) : flattenTable(cells);
    lines = [...text, ...table].map((t) => ({ text: t }));
  } else {
    lines = [...extraction.lines];
  }
  if (steps.has("repeated")) lines = dropRepeated(lines);
  if (steps.has("boilerplate")) lines = stripBoilerplate(lines);
  if (steps.has("hyphens")) lines = joinHyphenated(lines);
  return lines;
}

export type Check =
  /** No line holds this text. */
  | { kind: "gone"; label: string; text: string }
  /** The text reads in one piece, even across lines. */
  | { kind: "reads"; label: string; text: string }
  /** One whole line is exactly this. */
  | { kind: "line"; label: string; text: string };

export function passes(check: Check, lines: readonly CleanLine[]): boolean {
  if (check.kind === "gone") return !lines.some((l) => l.text.includes(check.text));
  if (check.kind === "line") return lines.some((l) => l.text === check.text);
  return lines.map((l) => l.text).join(" ").includes(check.text);
}

/** The chosen steps that changed nothing here: the output is the same without them. */
export function idleSteps(extraction: Extraction, steps: ReadonlySet<CleanStep>): CleanStep[] {
  const output = (chosen: ReadonlySet<CleanStep>) => JSON.stringify(clean(extraction, chosen).map((l) => l.text));
  const all = output(steps);
  return [...steps].filter((step) => {
    const without = new Set(steps);
    without.delete(step);
    return output(without) === all;
  });
}
