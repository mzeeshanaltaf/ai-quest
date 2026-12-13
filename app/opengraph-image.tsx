import { SEO_DESCRIPTION, TAGLINE } from "@/lib/seo";
import { shareCard, SHARE_SIZE } from "@/lib/shareCard";

export const alt = `AI Quest: ${TAGLINE}`;
export const size = SHARE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return shareCard({ eyebrow: "The AI Developer path", title: TAGLINE, body: SEO_DESCRIPTION });
}
