import { tint } from "@/lib/palette";

/** Makes the spaces and line breaks inside a token visible. */
const visible = (text: string) => text.replaceAll(" ", "·").replaceAll("\r", "").replaceAll("\n", "↵").replaceAll("\t", "⇥");

/** One token as a coloured chip. Colours cycle so neighbouring tokens stay distinct. */
export default function TokenChip({
  text,
  index,
  id,
  part,
  className = "",
}: {
  text: string;
  index: number;
  /** Shown under the text when given. */
  id?: number;
  part?: { index: number; of: number };
  className?: string;
}) {
  const colors = tint(index);
  return (
    <span
      className={`inline-flex min-w-8 flex-col items-center rounded-md border-b-2 px-2 py-1 font-mono text-[15px] leading-snug ${className}`}
      style={{ background: colors.light, borderColor: colors.dark }}
    >
      <span className="whitespace-pre">
        {visible(text)}
        {part && (
          <sup className="ml-1 text-[10px] text-soft">
            {part.index}/{part.of}
          </sup>
        )}
      </span>
      {id !== undefined && <span className="text-[11px] text-soft tabular-nums">{id}</span>}
    </span>
  );
}
