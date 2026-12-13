import { describe, expect, it } from "vitest";
import { tokenize } from "@/lib/tokenizer";
import { SAMPLES } from "./samples";

describe("token demo samples", () => {
  it.each(SAMPLES)("$label matches the real tokenizer", async ({ text, result }) => {
    expect(await tokenize(text)).toEqual(result);
  });
});
