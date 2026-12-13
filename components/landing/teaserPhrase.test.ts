import { expect, it } from "vitest";
import { tokenize } from "@/lib/tokenizer";
import { TEASER_PHRASE, TEASER_PIECES } from "./teaserPhrase";

it("shows the teaser phrase split the way the tokenizer really splits it", async () => {
  expect((await tokenize(TEASER_PHRASE)).tokens.map((t) => t.text)).toEqual(TEASER_PIECES);
});
