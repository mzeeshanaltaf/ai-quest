/** Shared types. The ID formats are contracts: see CLAUDE.md, "Contracts". */

/** kebab-case slug, e.g. `llm-fundamentals`. */
export type TopicId = string;

export type LevelId = "beginner" | "intermediate" | "advanced";

/** `${topicId}/${levelId}/${slug}`, e.g. `llm-fundamentals/beginner/tokens`. Never rename a shipped ID. */
export type LessonId = `${string}/${LevelId}/${string}`;

/** kebab-case, e.g. `token-ninja`. */
export type GameId = string;

export type ReviewId = `${string}/${LevelId}`;

export type TopicStatus = "live" | "soon";

export type TopicIcon = "llm" | "prompt" | "rag" | "agents" | "app" | "shield" | "watch";

export interface SubtopicGroup {
  title: string;
  /** Subtopic names, verbatim from Pathfinder's roadmap. */
  topics: string[];
}

export interface TopicMeta {
  id: TopicId;
  title: string;
  /** The topic's island name on Pathfinder. */
  islandName: string;
  pathfinderPhaseId: string;
  /** Verbatim from Pathfinder's roadmap. */
  summary: string;
  /** Pathfinder's suggested duration; some phases have none. */
  duration?: string;
  groups: SubtopicGroup[];
  tools?: string[];
  icon: TopicIcon;
  status: TopicStatus;
  /** Each level's question on the hub and arcade, when the defaults in `LEVELS` don't fit. */
  levelTaglines?: Record<LevelId, string>;
  /** Planned lessons, for progress bars. Set on live topics. */
  lessonCount?: number;
}

export interface LessonMeta {
  id: LessonId;
  slug: string;
  level: LevelId;
  /** Position within the topic, starting at 1. */
  order: number;
  title: string;
  summary: string;
  minutes: number;
  roadmapTopics: string[];
  gameId: GameId;
  /** Animation component name. */
  animation: string;
  /** False until the lesson's content exists. */
  available: boolean;
}

/** A block of code or data a question is about, shown under it; two sit side by side. */
export interface Exhibit {
  label: string;
  code: string;
}

/** A check in a lesson, or a question in a level review. */
export type Question = { exhibits?: Exhibit[] } & (
  | { type: "mcq"; question: string; options: { text: string; why: string }[]; answer: number }
  | { type: "true-false"; question: string; answer: boolean; why: string }
  /** `items` are in the correct order; they are scrambled on screen. */
  | { type: "order"; question: string; items: string[]; why: string }
  | { type: "match"; question: string; pairs: { left: string; right: string }[]; why: string }
  /** A number guess, correct within `answer ± tolerance`. */
  | { type: "estimate"; question: string; answer: number; tolerance: number; min: number; max: number; why: string }
);

export type ReviewQuestion = Question & {
  id: string;
  /** Slug of the lesson that teaches it, for the result breakdown. */
  lesson: string;
};

export interface LevelMeta {
  id: LevelId;
  label: string;
  tagline: string;
  /** Key into `LEVEL_COLORS` (lib/palette.ts). */
  color: LevelId;
}

export const LEVELS: readonly LevelMeta[] = [
  { id: "beginner", label: "Beginner", tagline: "What is this thing?", color: "beginner" },
  { id: "intermediate", label: "Intermediate", tagline: "How does it behave when I use it?", color: "intermediate" },
  { id: "advanced", label: "Advanced", tagline: "What's inside, and which one should I pick?", color: "advanced" },
];
