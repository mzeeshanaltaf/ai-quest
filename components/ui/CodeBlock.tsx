import type { ReactNode } from "react";

/** A labelled block of code or data. Long lines scroll sideways inside it, never the page. */
export default function CodeBlock({
  label,
  code,
  wrap = false,
  children,
}: {
  label: string;
  code?: string;
  /** Wrap long lines instead: for model output, where the whole string matters. */
  wrap?: boolean;
  /** Instead of `code`, when parts of the text are marked. */
  children?: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-sm font-semibold text-soft">{label}</p>
      {/* Focusable, so a keyboard can scroll it. */}
      <pre
        tabIndex={0}
        className={`mt-1 rounded-control bg-ink p-3 font-mono text-[13px] leading-relaxed text-white ${
          wrap ? "break-words whitespace-pre-wrap" : "overflow-x-auto"
        }`}
      >
        {children ?? code}
      </pre>
    </div>
  );
}
