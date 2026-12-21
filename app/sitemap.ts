import type { MetadataRoute } from "next";
import { LIVE_TOPICS } from "@/data/curriculum";
import { arcadeHref, lessonHref, lessonsFor, reviewHref } from "@/data/topics";
import { REVIEWS } from "@/data/topics/loaders";
import { LEVELS } from "@/data/types";
import { CONTENT_UPDATED, SITE_URL } from "@/lib/seo";

/** Everything public, built from the registry so a new live topic appears by itself. */
export default function sitemap(): MetadataRoute.Sitemap {
  const entry = (path: string, priority: number) => ({
    url: `${SITE_URL}${path}`,
    lastModified: CONTENT_UPDATED,
    priority,
  });

  return [
    entry("/", 1),
    entry("/learn", 0.9),
    entry("/about", 0.5),
    entry("/contact", 0.3),
    ...LIVE_TOPICS.flatMap((topic) => [
      entry(`/learn/${topic.id}`, 0.9),
      ...lessonsFor(topic.id)
        .filter((l) => l.available)
        .map((l) => entry(lessonHref(l), 0.8)),
      ...LEVELS.filter((level) => REVIEWS[topic.id]?.[level.id]).map((level) => entry(reviewHref(topic.id, level.id), 0.5)),
      entry(arcadeHref(topic.id), 0.4),
    ]),
  ];
}
