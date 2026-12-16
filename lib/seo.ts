export const SITE_NAME = "AI Quest";
export const TAGLINE = "Master AI, one quest at a time.";

/** Absolute site origin, no trailing slash. Set NEXT_PUBLIC_SITE_URL when deploying. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

/** When the content last changed, for the sitemap. Update it with the lessons. */
export const CONTENT_UPDATED = "2026-12-16";

/** Where the footer's "Send feedback" mail goes. Unset hides the link. */
export const FEEDBACK_EMAIL = process.env.NEXT_PUBLIC_FEEDBACK_EMAIL?.trim() || null;

export const SEO_TITLE = "AI Quest: Learn LLMs with animations and mini-games";

/** Stays inside the ~160 character snippet limit. */
export const SEO_DESCRIPTION =
  "Learn AI development in depth: plain explanations, animations, mini-games and quick checks. Free, no account, starting with LLM Fundamentals.";

export const PATHFINDER_URL = "https://pathfinder.zeeshanai.cloud";
export const PATHFINDER_DEVELOPER_URL = `${PATHFINDER_URL}/roadmaps/ai-developer`;
