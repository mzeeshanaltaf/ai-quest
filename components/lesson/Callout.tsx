import { AlertTriangle, Bookmark, Lightbulb } from "lucide-react";
import type { ReactNode } from "react";

const TYPES = {
  tip: { label: "Tip", Icon: Lightbulb, box: "border-brand-dark bg-brand-light/30", text: "text-brand-ink" },
  warning: { label: "Watch out", Icon: AlertTriangle, box: "border-intermediate-dark bg-intermediate-light/40", text: "text-intermediate-ink" },
  remember: { label: "Remember", Icon: Bookmark, box: "border-advanced-dark bg-advanced-light/40", text: "text-advanced-ink" },
};

export default function Callout({ type = "tip", children }: { type?: keyof typeof TYPES; children: ReactNode }) {
  const { label, Icon, box, text } = TYPES[type];
  return (
    <aside className={`rounded-control border-l-4 px-4 py-3 ${box}`}>
      <p className={`flex items-center gap-2 text-sm font-semibold ${text}`}>
        <Icon aria-hidden className="size-4" />
        {label}
      </p>
      <div className="mt-1 flex flex-col gap-2">{children}</div>
    </aside>
  );
}
