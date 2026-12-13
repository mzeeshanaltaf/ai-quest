import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

/** Click to show. A native <details>, so it works with a keyboard and without JavaScript. */
export default function Reveal({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="group rounded-control border border-line">
      <summary className="flex min-h-11 list-none items-center gap-2 px-4 py-2 font-semibold [&::-webkit-details-marker]:hidden">
        <ChevronRight aria-hidden className="size-4 shrink-0 transition-transform group-open:rotate-90" />
        {title}
      </summary>
      <div className="flex flex-col gap-2 border-t border-line px-4 py-3">{children}</div>
    </details>
  );
}
