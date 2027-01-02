import type { LessonId } from "./types";

export interface LessonVideoMeta {
  youtubeId: string;
  seconds: number;
}

/**
 * Each lesson's public YouTube video, in roadmap order. The entries are written by `link-videos.mjs`
 * in the video kit (docs/plan/publishing-videos.md): don't add them by hand, and keep one per line.
 * Read them with `videoFor` on the server, so the full list isn't sent to every lesson.
 */
export const VIDEOS: Partial<Record<LessonId, LessonVideoMeta>> = {
  "llm-fundamentals/beginner/what-llms-are": { youtubeId: "jhHw2lqBzOc", seconds: 189 },
  "llm-fundamentals/beginner/tokens": { youtubeId: "KEuYpMXsD0g", seconds: 222 },
  "llm-fundamentals/beginner/tokenization": { youtubeId: "g7EcgdwBfq4", seconds: 194 },
  "llm-fundamentals/beginner/context-window": { youtubeId: "oePonuRJt7A", seconds: 173 },
  "llm-fundamentals/beginner/hallucination": { youtubeId: "_CoHYVluSxw", seconds: 190 },
  "llm-fundamentals/intermediate/inference": { youtubeId: "ZO8iPB4xk_Q", seconds: 183 },
  "llm-fundamentals/intermediate/embeddings": { youtubeId: "dBfWBl4QcxQ", seconds: 180 },
  "llm-fundamentals/intermediate/temperature": { youtubeId: "s2djDYf-7v8", seconds: 181 },
  "llm-fundamentals/intermediate/top-p": { youtubeId: "3pjul3TQBdE", seconds: 185 },
  "llm-fundamentals/intermediate/model-limitations": { youtubeId: "P48_jII-U78", seconds: 175 },
  "llm-fundamentals/intermediate/llm-apis": { youtubeId: "78iD3yDQvnw", seconds: 183 },
  "llm-fundamentals/advanced/transformer": { youtubeId: "r9NXl88_lyc", seconds: 225 },
  "llm-fundamentals/advanced/open-models": { youtubeId: "YARZiTarNFw", seconds: 203 },
  "llm-fundamentals/advanced/multimodal": { youtubeId: "jEtDlDvNUJY", seconds: 201 },
  "llm-fundamentals/advanced/model-selection": { youtubeId: "UodAT1A_7c4", seconds: 223 },
  "prompt-engineering/beginner/user-prompts": { youtubeId: "d3jyIOlLZwo", seconds: 182 },
  "prompt-engineering/beginner/system-instructions": { youtubeId: "KQpLk-uZTLA", seconds: 196 },
};

/** The lesson's video, or undefined while it has none. */
export const videoFor = (lessonId: LessonId): LessonVideoMeta | undefined => VIDEOS[lessonId];
