import { Shapes } from "lucide-react";
import type { ReactNode } from "react";

export default function Analogy({ children }: { children: ReactNode }) {
  return (
    <aside className="rounded-card border border-dashed border-line-strong bg-mist px-5 py-4">
      <p className="flex items-center gap-2 text-sm font-semibold text-advanced-ink">
        <Shapes aria-hidden className="size-4" />
        Think of it like this
      </p>
      <div className="mt-1.5 flex flex-col gap-2">{children}</div>
    </aside>
  );
}
