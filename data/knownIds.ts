import { LIVE_TOPICS } from "./curriculum";
import { LEVELS } from "./types";
import type { KnownIds } from "@/lib/progressSchema";

/**
 * IDs the progress store accepts from saved data. Lesson and game IDs are left open until the
 * topic manifests and the game registry exist (Phase 2 must add `lessons` and `games`).
 */
export const KNOWN_IDS: KnownIds = {
  reviews: new Set(LIVE_TOPICS.flatMap((topic) => LEVELS.map((level) => `${topic.id}/${level.id}`))),
};
