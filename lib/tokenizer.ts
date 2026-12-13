/**
 * Real tokenization in the browser with `gpt-tokenizer` (o200k_base). The encoding is large, so it
 * is loaded on first use.
 */

/** Show this next to every tokenizer demo. */
export const TOKENIZER_LABEL = "GPT-4o tokenizer; other models tokenize differently";

export interface Token {
  id: number;
  /** The text this token stands for. For a fragment, the whole character(s) it helps build. */
  text: string;
  /** Set when one character (an emoji, a rare script) takes several tokens. */
  part?: { index: number; of: number };
}

export interface Tokenized {
  tokens: Token[];
  count: number;
}

const loadEncoding = () => import("gpt-tokenizer/encoding/o200k_base");
let encoding: ReturnType<typeof loadEncoding> | undefined;

/** Starts loading the encoding ahead of the first `tokenize` call. */
export function preloadTokenizer() {
  encoding ??= loadEncoding();
  // A failed download must not be cached, so the next call can try again.
  encoding.catch(() => {
    encoding = undefined;
  });
  return encoding;
}

export async function tokenize(text: string): Promise<Tokenized> {
  const { encode, decode } = await preloadTokenizer();
  // Text such as "<|endoftext|>" is ordinary text here, not a control token.
  const ids = encode(text, { disallowedSpecial: new Set() });
  // Lone surrogates become U+FFFD, exactly as the encoder sees them.
  const source = text.toWellFormed();

  const tokens: Token[] = [];
  let run: number[] = [];
  let position = 0;

  const flush = (piece: string) => {
    run.forEach((id, i) => {
      tokens.push({ id, text: piece, ...(run.length > 1 ? { part: { index: i + 1, of: run.length } } : {}) });
    });
    run = [];
  };

  for (const id of ids) {
    run.push(id);
    // A token can hold only some bytes of a character: keep collecting until the run decodes cleanly.
    const piece = decode(run);
    if (source.startsWith(piece, position)) {
      position += piece.length;
      flush(piece);
    }
  }
  if (run.length) flush(decode(run));

  return { tokens, count: ids.length };
}
