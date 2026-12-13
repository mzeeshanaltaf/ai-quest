import type { SubtopicGroup } from "@/data/types";

export default function SubtopicGroups({ groups }: { groups: SubtopicGroup[] }) {
  return (
    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map((g) => (
        <div key={g.title}>
          <dt className="text-sm font-semibold">{g.title}</dt>
          <dd className="mt-1 text-sm leading-relaxed text-soft">{g.topics.join(" · ")}</dd>
        </div>
      ))}
    </dl>
  );
}
