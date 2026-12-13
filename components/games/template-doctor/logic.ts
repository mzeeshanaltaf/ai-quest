import { renderTemplate, unfilled, type RenderedLine, type TemplateData } from "@/lib/promptTemplate";
import { CASES, type BugKind, type Case } from "./config";

/** 1 point for finding the bug line, 1 for the fix. */
export const MAX_SCORE = CASES.length * 2;

const TAG_OPEN = /^<[a-z_]+>$/;
const TAG_CLOSE = /^<\/[a-z_]+>$/;

/** Which rendered lines show this kind of bug. */
export function bugLines(lines: readonly RenderedLine[], bug: BugKind, data: TemplateData): number[] {
  let depth = 0;
  return lines.flatMap((line, i) => {
    if (TAG_OPEN.test(line.text)) depth++;
    else if (TAG_CLOSE.test(line.text)) depth--;

    const broken = {
      unfilled: unfilled([line]).length > 0,
      "python-list": /\['.*'\]/.test(line.text),
      // A heading followed by the next heading, or by nothing at all.
      "empty-section": line.text.endsWith(":") && (lines[i + 1]?.text.endsWith(":") ?? true),
      // Someone else's words outside any tags.
      undelimited: depth === 0 && typeof data.message === "string" && line.text.includes(data.message),
    }[bug];
    return broken ? [i] : [];
  });
}

/** The prompt as the model would get it, before and after the right fix. */
export function diagnose(item: Case) {
  const patch = item.fixes[item.answer].patch;
  const lines = renderTemplate(item.template, item.data);
  const fixed = renderTemplate(patch?.template ?? item.template, patch?.data ?? item.data);
  return { lines, bugs: bugLines(lines, item.bug, item.data), fixed };
}
