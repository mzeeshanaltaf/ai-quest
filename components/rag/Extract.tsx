/** Extracted text, line by line, with the words OCR was unsure of marked. */
import { LOW_CONFIDENCE, type CleanLine } from "@/lib/rag/clean";

export default function ExtractLines({ lines }: { lines: readonly CleanLine[] }) {
  if (lines.length === 0) return <p className="text-soft">No text at all. There is nothing to chunk or embed.</p>;
  return (
    <ol className="flex flex-col gap-0.5">
      {lines.map((line, i) => (
        <li key={i} className="break-words whitespace-pre-wrap">
          {line.words
            ? line.words.map((word, j) => (
                <span key={j}>
                  {j > 0 && " "}
                  {word.confidence < LOW_CONFIDENCE ? (
                    <span className="rounded bg-intermediate-light underline decoration-intermediate-ink decoration-wavy underline-offset-4">
                      {word.text}
                      <sup aria-label=" (unsure)">?</sup>
                    </span>
                  ) : (
                    word.text
                  )}
                </span>
              ))
            : line.text}
        </li>
      ))}
    </ol>
  );
}
