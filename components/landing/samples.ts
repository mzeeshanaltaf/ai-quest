/**
 * The demo's sample texts with their o200k_base tokens, so they show without downloading the
 * tokenizer (about 1 MB). `samples.test.ts` checks them against the real one.
 */
import type { Tokenized } from "@/lib/tokenizer";

export interface Sample {
  label: string;
  text: string;
  result: Tokenized;
}

const sample = (label: string, text: string, tokens: Tokenized["tokens"]): Sample => ({
  label,
  text,
  result: { tokens, count: tokens.length },
});

export const SAMPLES: readonly Sample[] = [
  sample("Plain English", "Unbelievably, tokenizers split words!", [
    { id: 2265, text: "Un" },
    { id: 9880, text: "bel" },
    { id: 153516, text: "ievably" },
    { id: 11, text: "," },
    { id: 6602, text: " token" },
    { id: 24223, text: "izers" },
    { id: 12648, text: " split" },
    { id: 6391, text: " words" },
    { id: 0, text: "!" },
  ]),
  sample("Long word + emoji", "I love 🍕 and antidisestablishmentarianism.", [
    { id: 40, text: "I" },
    { id: 3047, text: " love" },
    { id: 197348, text: " 🍕", part: { index: 1, of: 2 } },
    { id: 243, text: " 🍕", part: { index: 2, of: 2 } },
    { id: 326, text: " and" },
    { id: 4624, text: " ant" },
    { id: 129901, text: "idis" },
    { id: 376, text: "est" },
    { id: 160388, text: "ablishment" },
    { id: 21203, text: "arian" },
    { id: 2367, text: "ism" },
    { id: 13, text: "." },
  ]),
  sample("Code", "const total = price * 1.175;", [
    { id: 1671, text: "const" },
    { id: 3609, text: " total" },
    { id: 314, text: " =" },
    { id: 3911, text: " price" },
    { id: 425, text: " *" },
    { id: 220, text: " " },
    { id: 16, text: "1" },
    { id: 13, text: "." },
    { id: 16080, text: "175" },
    { id: 26, text: ";" },
  ]),
  sample("Japanese", "こんにちは、世界！", [
    { id: 95839, text: "こんにちは" },
    { id: 1395, text: "、" },
    { id: 28428, text: "世界" },
    { id: 3393, text: "！" },
  ]),
];
