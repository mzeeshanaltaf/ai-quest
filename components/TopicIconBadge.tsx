import { Activity, Bot, BookOpenText, Layers, MessagesSquare, Search, ShieldCheck, type LucideIcon } from "lucide-react";
import type { TopicIcon } from "@/data/types";
import { tint } from "@/lib/palette";

const ICONS: Record<TopicIcon, LucideIcon> = {
  llm: BookOpenText,
  prompt: MessagesSquare,
  rag: Search,
  agents: Bot,
  app: Layers,
  shield: ShieldCheck,
  watch: Activity,
};

/** A topic's icon on its path tint. `index` is the topic's position on the path. */
export default function TopicIconBadge({ icon, index, className = "" }: { icon: TopicIcon; index: number; className?: string }) {
  const Icon = ICONS[icon];
  const colors = tint(index);
  return (
    <span
      className={`grid size-12 shrink-0 place-items-center rounded-xl border-b-[3px] ${className}`}
      style={{ background: colors.light, borderColor: colors.dark }}
    >
      <Icon aria-hidden className="size-6" />
    </span>
  );
}
