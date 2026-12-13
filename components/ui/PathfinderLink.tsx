import { ArrowUpRight } from "lucide-react";
import { PATHFINDER_DEVELOPER_URL } from "@/lib/seo";

/** "On Pathfinder: <island>", to the roadmap this topic comes from. */
export default function PathfinderLink({ islandName }: { islandName: string }) {
  return (
    <a
      href={PATHFINDER_DEVELOPER_URL}
      target="_blank"
      rel="noopener"
      className="mt-1 inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-medium underline decoration-brand-dark underline-offset-4 hover:decoration-2"
    >
      On Pathfinder: {islandName}
      <ArrowUpRight aria-hidden className="size-4" />
    </a>
  );
}
