import { compile } from "@mdx-js/mdx";
import { describe, expect, it } from "vitest";
import remarkStepIndex from "./remark-step-index.mjs";

const step = (kind: string, title: string, body = "text") => `<Step kind="${kind}" title="${title}">\n\n${body}\n\n</Step>\n`;
const check = (n: number) => `<Check type="true-false" question="Q${n}" answer={true} why="w" />`;

const compiled = async (source: string) => String(await compile(source, { remarkPlugins: [remarkStepIndex] }));

describe("remarkStepIndex", () => {
  it("merges consecutive check steps into one step with a CheckSet", async () => {
    const out = await compiled(
      [step("explain", "A"), step("check", "B", check(1)), step("check", "C", check(2)), step("check", "D", check(3)), step("recap", "E")].join("\n"),
    );
    expect(out.match(/_jsx\(Step,/g)).toHaveLength(3);
    expect(out).toContain("CheckSet");
    expect(out.match(/_jsx\(Check,/g)).toHaveLength(3);
    expect(out).toMatch(/kind: "check",\s*title: "Check your understanding",\s*checks: 3/);
  });

  it("leaves a lone check step alone", async () => {
    const out = await compiled([step("explain", "A"), step("check", "B", check(1)), step("recap", "E")].join("\n"));
    expect(out).not.toContain("CheckSet");
    expect(out).not.toContain("checks:");
  });
});
