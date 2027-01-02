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
  "prompt-engineering/beginner/few-shot-prompting": { youtubeId: "x1Gl1Q_v0QM", seconds: 186 },
  "prompt-engineering/beginner/prompt-templates": { youtubeId: "3mrWzj0QDK8", seconds: 183 },
  "prompt-engineering/intermediate/structured-outputs": { youtubeId: "2LVr9hwSTPI", seconds: 204 },
  "prompt-engineering/intermediate/json-schema": { youtubeId: "lxsX_zynMBI", seconds: 190 },
  "prompt-engineering/intermediate/pydantic": { youtubeId: "tUdbBI8LpyY", seconds: 192 },
  "prompt-engineering/intermediate/output-validation": { youtubeId: "NEi1pVlttJo", seconds: 185 },
  "prompt-engineering/advanced/context-engineering": { youtubeId: "72LR7RsQspY", seconds: 223 },
  "prompt-engineering/advanced/prompt-versioning": { youtubeId: "3rQ_1qVwhVc", seconds: 201 },
  "prompt-engineering/advanced/business-logic": { youtubeId: "pUdTkNYuF-0", seconds: 207 },
  "prompt-engineering/advanced/support-assistant": { youtubeId: "YfuA413Z7Q0", seconds: 205 },
  "rag/beginner/rag-pipeline": { youtubeId: "8vhu6wUHGvk", seconds: 176 },
  "rag/beginner/chunking": { youtubeId: "Dv80FALxjcs", seconds: 178 },
  "rag/beginner/embeddings": { youtubeId: "kraLVbgBw6k", seconds: 185 },
  "rag/beginner/similarity-search": { youtubeId: "SI8ardxxm94", seconds: 186 },
  "rag/beginner/grounding": { youtubeId: "lBbEUODgfls", seconds: 180 },
  "rag/intermediate/parsing-ocr": { youtubeId: "dew05cY6APU", seconds: 179 },
  "rag/intermediate/metadata": { youtubeId: "3nuItPEhVIw", seconds: 167 },
  "rag/intermediate/vector-databases": { youtubeId: "tPpakqZm1Zw", seconds: 189 },
};

/** The lesson's video, or undefined while it has none. */
export const videoFor = (lessonId: LessonId): LessonVideoMeta | undefined => VIDEOS[lessonId];
