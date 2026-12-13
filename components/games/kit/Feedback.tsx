import { Check, Info, X } from "lucide-react";
import type { ReactNode } from "react";

export type FeedbackTone = "good" | "bad" | "info";

const TONES: Record<FeedbackTone, { box: string; title: string; Icon: typeof Check }> = {
  good: { box: "border-brand-dark bg-brand-light/50", title: "text-brand-ink", Icon: Check },
  bad: { box: "border-[#e0606a] bg-[#ffe9e8]", title: "text-[#a5262f]", Icon: X },
  info: { box: "border-line-strong bg-mist", title: "text-ink", Icon: Info },
};

/** The explanation card shown after an answer. */
export default function Feedback({ tone, title, children }: { tone: FeedbackTone; title: ReactNode; children?: ReactNode }) {
  const { box, title: titleClass, Icon } = TONES[tone];
  return (
    <div className={`w-full rounded-control border px-4 py-3 text-base leading-relaxed motion-safe:animate-rise ${box}`}>
      <p className={`flex items-center gap-2 font-semibold ${titleClass}`}>
        <Icon aria-hidden className="size-4 shrink-0" />
        {title}
      </p>
      {children && <div className="mt-1">{children}</div>}
    </div>
  );
}
