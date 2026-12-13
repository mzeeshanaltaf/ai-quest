/**
 * A tiny prompt-template renderer for the Prompt Engineering animation and game. It is
 * deliberately naive: an unfilled placeholder stays in the text, and a list is written the way
 * Python prints one, so those bugs are produced rather than typed in.
 *
 * `{name}` is a placeholder. `[[if name]]` … `[[end]]`, each on its own line, keeps the lines
 * between only when `name` has a value.
 */

export type TemplateValue = string | readonly string[];
export type TemplateData = Readonly<Record<string, TemplateValue>>;

export interface RenderedLine {
  text: string;
  /** The placeholders in this line that were filled in. */
  filled: string[];
}

const PLACEHOLDER = /\{([a-z_]+)\}/g;
const BLOCK_START = /^\[\[if ([a-z_]+)\]\]$/;
const BLOCK_END = "[[end]]";

const asText = (value: TemplateValue) =>
  typeof value === "string" ? value : `[${value.map((item) => `'${item}'`).join(", ")}]`;

/** The template as lines. Lines that end up empty are dropped. */
export function renderTemplate(template: string, data: TemplateData): RenderedLine[] {
  const out: RenderedLine[] = [];
  let skipping = false;
  for (const source of template.split("\n")) {
    const start = BLOCK_START.exec(source);
    if (start) {
      skipping = !data[start[1]]?.length;
      continue;
    }
    if (source === BLOCK_END) {
      skipping = false;
      continue;
    }
    if (skipping) continue;
    const filled: string[] = [];
    const text = source.replace(PLACEHOLDER, (whole, name: string) => {
      if (!(name in data)) return whole;
      filled.push(name);
      return asText(data[name]);
    });
    if (text.trim()) out.push({ text, filled });
  }
  return out;
}

/** Placeholders still standing after rendering: what a check before sending would catch. */
export const unfilled = (lines: readonly RenderedLine[]): string[] =>
  lines.flatMap((line) => [...line.text.matchAll(PLACEHOLDER)].map((match) => match[1]));
