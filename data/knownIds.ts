import { LIVE_TOPICS } from "./curriculum";
import { GAME_TITLES } from "./games";
import { TOPIC_LESSONS } from "./topics";
import { LEVELS } from "./types";
import type { KnownIds } from "@/lib/progressSchema";

/** IDs the progress store accepts from saved data. Anything else is dropped. */
export const KNOWN_IDS: KnownIds = {
  lessons: new Set(Object.values(TOPIC_LESSONS).flatMap((lessons) => lessons.map((l) => l.id))),
  games: new Set(Object.keys(GAME_TITLES)),
  reviews: new Set(LIVE_TOPICS.flatMap((topic) => LEVELS.map((level) => `${topic.id}/${level.id}`))),
};
