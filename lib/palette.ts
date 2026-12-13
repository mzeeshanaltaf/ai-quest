/**
 * Colours used from JS (SVG fills, inline styles). Track colours and category tints are copied from
 * Pathfinder's `lib/palette.ts`. The same level colours are tokens in `app/globals.css`.
 */
import type { LevelId } from "@/data/types";

export const INK = "#1f1c2c";
export const SOFT = "#5f5a72";
export const LINE = "#e3e2ea";

/** Track identity colours: Developer = green, Engineer = blue, FDE = coral, Common = warm, Meta = lavender. */
export const TRACK_COLORS = {
  meta: { base: "#b9a3ee", light: "#ddd2fa", dark: "#8b74cf" },
  common: { base: "#ffc078", light: "#ffe0b5", dark: "#e8954a" },
  developer: { base: "#7fd99a", light: "#c4f0cf", dark: "#45b06a" },
  engineer: { base: "#82bdf2", light: "#c6e0fa", dark: "#4b8fd6" },
  fde: { base: "#ff9292", light: "#ffd3d1", dark: "#e0606a" },
};

/** Cards and token chips cycle through these tints, in order. */
export const CATEGORY_TINTS: { light: string; dark: string }[] = [
  { light: "#e2f5e6", dark: "#5fb97a" },
  { light: "#fde4e8", dark: "#e07084" },
  { light: "#fff1c7", dark: "#ddb03a" },
  { light: "#ece5fb", dark: "#9b84d9" },
  { light: "#e0eefb", dark: "#5f9fd9" },
  { light: "#ffe7d4", dark: "#e8955a" },
];

export const tint = (index: number) => CATEGORY_TINTS[index % CATEGORY_TINTS.length];

export const LEVEL_COLORS: Record<LevelId, { base: string; light: string; dark: string; ink: string }> = {
  beginner: { base: "#7fd99a", light: "#c4f0cf", dark: "#45b06a", ink: "#1d7040" },
  intermediate: { base: "#ffc078", light: "#ffe0b5", dark: "#e8954a", ink: "#8a4b0f" },
  advanced: { base: "#b9a3ee", light: "#ddd2fa", dark: "#8b74cf", ink: "#563f9e" },
};
