/**
 * The three chunking strategies of lesson B2. Each returns chunks that remember which sentences they
 * hold, so a test or a game can ask whether the answer is in one piece.
 *
 * - `fixed`: every `size` tokens, wherever that falls, mid-sentence included.
 * - `sentences`: whole sentences packed up to `size`, ignoring headings.
 * - `sections`: one chunk per section; a longer section is packed by sentence, and a table is never
 *   split.
 */
import { embedChunk } from "./toyEmbed";
import type { Chunk, ChunkPart, Doc, Section, Sentence } from "./types";

export type ChunkStrategy = "fixed" | "sentences" | "sections";

export interface ChunkOptions {
  strategy: ChunkStrategy;
  /** In tokens. A single sentence longer than this stays whole, except with `fixed`. */
  size: number;
  /** Tokens repeated from the end of one chunk at the start of the next. 0 turns overlap off. */
  overlap?: number;
  /** Add the document title's concepts to each chunk's vector (lesson I7). */
  header?: boolean;
}

/** A sentence with where it sits. */
interface Placed {
  sentence: Sentence;
  section: Section;
}

interface Draft {
  parts: ChunkPart[];
  section: Section;
}

const place = (sections: readonly Section[]): Placed[] =>
  sections.flatMap((section) => section.sentences.map((sentence) => ({ sentence, section })));

const tokensOf = (items: readonly Placed[]) => items.reduce((sum, p) => sum + p.sentence.pieces.length, 0);

const whole = ({ sentence }: Placed): ChunkPart => ({
  sentenceId: sentence.id,
  text: sentence.text,
  tokens: sentence.pieces.length,
  concepts: sentence.concepts,
  whole: true,
});

/** Whole sentences up to `size` per chunk. With overlap, each chunk starts with the last one's tail. */
function pack(items: readonly Placed[], size: number, overlap: number): Draft[] {
  const drafts: Draft[] = [];
  let current: Placed[] = [];
  const flush = () => drafts.push({ parts: current.map(whole), section: current[0].section });

  for (const item of items) {
    if (current.length > 0 && tokensOf(current) + item.sentence.pieces.length > size) {
      flush();
      const tail: Placed[] = [];
      if (overlap > 0) {
        // The last sentence always repeats; earlier ones only while they fit the overlap.
        for (let i = current.length - 1; i >= 0; i--) {
          if (tail.length > 0 && tokensOf(tail) + current[i].sentence.pieces.length > overlap) break;
          tail.unshift(current[i]);
        }
        while (tail.length > 0 && tokensOf(tail) + item.sentence.pieces.length > size) tail.shift();
      }
      current = tail;
    }
    current.push(item);
  }
  if (current.length > 0) flush();
  return drafts;
}

/** A window of `size` tokens at a time over the whole document. */
function slice(items: readonly Placed[], size: number, overlap: number): Draft[] {
  const tokens = items.flatMap((item) => item.sentence.pieces.map((piece) => ({ piece, item })));
  const step = Math.max(1, size - Math.min(overlap, size - 1));
  const drafts: Draft[] = [];

  for (let start = 0; start < tokens.length; start += step) {
    const window = tokens.slice(start, start + size);
    const parts: ChunkPart[] = [];
    let from = 0;
    while (from < window.length) {
      const { item } = window[from];
      let to = from;
      while (to < window.length && window[to].item === item) to++;
      const pieces = window.slice(from, to).map((t) => t.piece);
      parts.push({
        sentenceId: item.sentence.id,
        text: pieces.join("").trim(),
        tokens: pieces.length,
        concepts: item.sentence.concepts,
        whole: pieces.length === item.sentence.pieces.length,
      });
      from = to;
    }
    drafts.push({ parts, section: window[0].item.section });
    if (start + size >= tokens.length) break;
  }
  return drafts;
}

export function chunkDocument(doc: Doc, { strategy, size, overlap = 0, header = false }: ChunkOptions): Chunk[] {
  const all = place(doc.sections);
  const byId = new Map(all.map((p) => [p.sentence.id, p.sentence]));

  const drafts =
    strategy === "fixed"
      ? slice(all, size, overlap)
      : strategy === "sentences"
        ? pack(all, size, overlap)
        : doc.sections.flatMap((section) => {
            const items = place([section]);
            return pack(items, section.table ? Math.max(size, tokensOf(items)) : size, overlap);
          });

  return drafts.map((draft, i) => {
    const sentences = draft.parts.map((part) => byId.get(part.sentenceId)!);
    return {
      id: `${doc.meta.doc_id}#${i + 1}`,
      meta: doc.meta,
      section: draft.section.heading,
      page: draft.section.page,
      parts: draft.parts,
      text: draft.parts.map((p) => p.text).join(" "),
      tokens: draft.parts.reduce((sum, p) => sum + p.tokens, 0),
      sentenceIds: draft.parts.filter((p) => p.whole).map((p) => p.sentenceId),
      vector: embedChunk(
        sentences.map((s) => s.concepts),
        draft.parts.map((p, j) => p.tokens / sentences[j].pieces.length),
        header ? doc.titleConcepts : undefined,
      ),
    };
  });
}

export const chunkAll = (docs: readonly Doc[], options: ChunkOptions): Chunk[] =>
  docs.flatMap((doc) => chunkDocument(doc, options));
