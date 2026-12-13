"use client";

/** Each game's intro and code, loaded on demand. Lessons use it now; the arcade reuses it later. */
import dynamic from "next/dynamic";
import { createElement, type ComponentType } from "react";
import { MAX_SCORE as CONTEXT_MAX } from "./context-packer/config";
import { MAX_SCORE as FACT_MAX } from "./fact-or-fabrication/logic";
import type { GameDefinition, GameProps } from "./kit/types";
import { MAX_SCORE as MERGE_MAX } from "./merge-master/config";
import { MAX_SCORE as ROULETTE_MAX } from "./next-token-roulette/logic";
import { PHRASES } from "./token-ninja/config";

const loading = () => createElement("p", { className: "text-soft" }, "Loading the game…");

const lazy = (load: () => Promise<{ default: ComponentType<GameProps> }>) => dynamic(load, { ssr: false, loading });

const FreePlay = dynamic(() => import("@/components/landing/TokenChipper"), { ssr: false, loading });

export const GAMES: Record<string, GameDefinition> = {
  "next-token-roulette": {
    intro: "Think like a language model: pick the word it is most likely to write next.",
    howTo: [
      "1 point for the most likely word, ½ point for the second.",
      "The last round builds a whole sentence, one pick at a time.",
    ],
    max: ROULETTE_MAX,
    Component: lazy(() => import("./next-token-roulette/Game")),
  },
  "token-ninja": {
    intro: "Guess how many tokens each phrase costs, then check against a real tokenizer.",
    howTo: [
      "1 point for the exact count.",
      "½ point if you are within 1, or within 2 when the count is 10 or more.",
      "Afterwards, type anything you like and watch it split.",
    ],
    max: PHRASES.length,
    Component: lazy(() => import("./token-ninja/Game")),
    AfterPlay: FreePlay,
  },
  "merge-master": {
    intro: "Play the tokenizer's training step: merge pairs until a tiny corpus is cheap enough.",
    howTo: ["Pick a neighbouring pair to merge it everywhere.", "Reach the target in as few merges as you can: 3 points at par."],
    max: MERGE_MAX,
    Component: lazy(() => import("./merge-master/Game")),
  },
  "context-packer": {
    intro: "Fill a context window so the model has what it needs, and no more.",
    howTo: [
      "Tap cards (or drag them) into the window.",
      "If it overflows, the oldest content is pushed out.",
      "Up to 3 points for each of 3 scenarios.",
    ],
    max: CONTEXT_MAX,
    Component: lazy(() => import("./context-packer/Game")),
  },
  "fact-or-fabrication": {
    intro: "Six confident answers, each with something made up. Find it.",
    howTo: ["Flag the claims you think are invented.", "+1 for each one found, −½ for each true claim you flag."],
    max: FACT_MAX,
    Component: lazy(() => import("./fact-or-fabrication/Game")),
  },
};
