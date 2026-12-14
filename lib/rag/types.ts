/** The shapes of a knowledge base: documents, their sections and sentences, and the chunks cut from them. */
import type { Concepts } from "./toyEmbed";

export interface Sentence {
  /** Stable across re-chunking, so questions label evidence by sentence. */
  id: string;
  text: string;
  concepts: Concepts;
  /** The sentence's o200k_base tokens as text, in order. `pieces.length` is its token count. */
  pieces: readonly string[];
}

export interface Section {
  heading: string;
  /** For PDFs. */
  page?: number;
  /** A table's rows lose their meaning when split, so structure-aware chunking keeps them together. */
  table?: boolean;
  sentences: readonly Sentence[];
}

export type Access = "public" | "staff" | "managers";

export interface DocMeta {
  doc_id: string;
  title: string;
  format: "web" | "pdf" | "wiki" | "spreadsheet" | "image";
  /** PDFs only. */
  pages?: number;
  updated_at: string;
  version: string;
  status: "current" | "archived";
  access: Access;
  language: "en" | "de";
}

/** A box of text on a page, for reading order (Phase 10). */
export interface LayoutBox {
  page: number;
  x: number;
  y: number;
  text: string;
}

/** A word as OCR read it, with its confidence (Phase 10). */
export interface OcrWord {
  text: string;
  confidence: number;
}

/** What parsing has to work from. Phase 10 fills these in. */
export interface Extraction {
  raw?: readonly string[];
  layout?: readonly LayoutBox[];
  ocr?: readonly OcrWord[];
}

export interface Doc {
  meta: DocMeta;
  /** The title's concepts, for a contextual header. */
  titleConcepts: Concepts;
  /** A scan or photo: it has no text at all until OCR reads it. `sections` hold what OCR reads. */
  needsOcr?: boolean;
  extraction?: Extraction;
  sections: readonly Section[];
}

/** A sentence, or the part of one, inside a chunk. */
export interface ChunkPart {
  sentenceId: string;
  text: string;
  tokens: number;
  /** False when a cut fell inside the sentence. */
  whole: boolean;
}

export interface Chunk {
  /** `${doc_id}#${position}`. */
  id: string;
  meta: DocMeta;
  /** The heading of the section it starts in. */
  section: string;
  page?: number;
  parts: readonly ChunkPart[];
  text: string;
  /** The sum of its parts' tokens: shown as "about", since joining text can merge tokens. */
  tokens: number;
  /** The sentences it holds whole. A half sentence is no evidence. */
  sentenceIds: readonly string[];
  vector: number[];
}
