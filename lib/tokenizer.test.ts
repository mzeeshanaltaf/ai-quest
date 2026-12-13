import { describe, expect, it } from "vitest";
import { TOKENIZER_LABEL, tokenize } from "./tokenizer";

const texts = async (input: string) => (await tokenize(input)).tokens.map((t) => t.text);

// Expected pieces are real o200k_base output, not guesses.
describe("tokenize", () => {
  it("splits plain English, keeping the leading space with the word", async () => {
    expect(await texts("Tokenization is fun!")).toEqual(["Token", "ization", " is", " fun", "!"]);
  });

  it("splits a rare word into several tokens", async () => {
    const { count } = await tokenize("antidisestablishmentarianism");
    expect(count).toBe(6);
    expect((await tokenize("hello")).count).toBe(1);
  });

  it("returns one entry per token, with ids", async () => {
    const result = await tokenize("こんにちは世界");
    expect(result.count).toBe(2);
    expect(result.tokens).toHaveLength(2);
    expect(result.tokens.every((t) => Number.isInteger(t.id))).toBe(true);
  });

  it("marks tokens that only hold part of a character", async () => {
    const result = await tokenize("I love 🍕🚀 and 👨‍👩‍👧‍👦");
    expect(result.tokens).toHaveLength(result.count);
    expect(result.tokens.some((t) => t.part)).toBe(true);
    expect(result.tokens.every((t) => !t.text.includes("�"))).toBe(true);
    for (const t of result.tokens) if (t.part) expect(t.part.index).toBeLessThanOrEqual(t.part.of);
  });

  it.each(["I love 🍕🚀", "𓀀𓂀", "مرحبا بالعالم", "const x = 48213 * 9177;", "  spaced\n\nout  "])(
    "rebuilds the input from its pieces: %j",
    async (input) => {
      const { tokens } = await tokenize(input);
      // Each run of fragments carries the same text; count it once.
      const rebuilt = tokens.filter((t) => !t.part || t.part.index === 1).map((t) => t.text);
      expect(rebuilt.join("")).toBe(input);
    },
  );

  it("treats special-token text as ordinary text and survives lone surrogates", async () => {
    expect((await texts("<|endoftext|>")).join("")).toBe("<|endoftext|>");
    await expect(tokenize("lone \ud800 surrogate")).resolves.toBeDefined();
  });

  it("handles empty input", async () => {
    expect(await tokenize("")).toEqual({ tokens: [], count: 0 });
  });

  it("names the tokenizer it uses", () => {
    expect(TOKENIZER_LABEL).toContain("GPT-4o");
  });
});
