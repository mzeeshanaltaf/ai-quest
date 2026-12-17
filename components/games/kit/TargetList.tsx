import { Check, X } from "lucide-react";
import type { ReactNode } from "react";

export interface TargetRow {
  met: boolean;
  /** What happened, with the number. */
  text: ReactNode;
  /** What was asked for. */
  target: string;
}

/** The targets of a tuning round, met or missed, with the icon and the words as well as the color. */
export default function TargetList({ items }: { items: readonly TargetRow[] }) {
  return (
    <ul aria-label="Targets" className="flex flex-col gap-1.5">
      {items.map((t) => (
        <li key={t.target} className="flex items-start gap-2 rounded-control border border-line px-3 py-2">
          {t.met ? (
            <Check aria-label="Met:" className="mt-1 size-4 shrink-0 text-brand-ink" />
          ) : (
            <X aria-label="Missed:" className="mt-1 size-4 shrink-0 text-[#a5262f]" />
          )}
          <span className="min-w-0">
            <span className="font-semibold">{t.text}</span> <span className="text-sm text-soft">target: {t.target}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
