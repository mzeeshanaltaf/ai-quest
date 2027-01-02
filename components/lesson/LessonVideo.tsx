"use client";

import { ArrowUpRight, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Card from "@/components/ui/Card";
import type { LessonId } from "@/data/types";
import type { LessonVideoMeta } from "@/data/videos";
import { track } from "@/lib/analytics";

// Non-breaking spaces keep the length on one line.
const length = (seconds: number) => `${Math.floor(seconds / 60)}\u00a0min\u00a0${seconds % 60}\u00a0s`;

/**
 * "Prefer to watch?": the lesson's video. Nothing is requested from YouTube until play is pressed,
 * so the picture is our own. Give it `key={lessonId}`, so the next lesson starts with its card.
 */
export default function LessonVideo({ lessonId, title, video }: { lessonId: LessonId; title: string; video: LessonVideoMeta }) {
  const [playing, setPlaying] = useState(false);
  const player = useRef<HTMLIFrameElement>(null);

  // The play button is gone; keep the keyboard's place.
  useEffect(() => {
    if (playing) player.current?.focus();
  }, [playing]);

  const play = () => {
    track("video-play", { lessonId });
    setPlaying(true);
  };

  const youtubeLink = (
    <a
      href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
      target="_blank"
      rel="noopener"
      className="inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-medium underline decoration-brand-dark underline-offset-4 hover:decoration-2"
    >
      Open on YouTube
      <ArrowUpRight aria-hidden className="size-4" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );

  if (playing) {
    return (
      <section aria-label="Lesson video">
        {/* YouTube refuses embeds that send no referrer. Its "Copy link" needs clipboard-write. */}
        <iframe
          ref={player}
          src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&playsinline=1&rel=0`}
          title={`Video: ${title}`}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          className="aspect-video w-full rounded-card border border-line bg-ink"
        />
        {youtubeLink}
      </section>
    );
  }

  return (
    <section aria-label="Lesson video">
      <Card className="flex items-center gap-4 p-3">
        <button
          type="button"
          onClick={play}
          className="group relative flex aspect-video w-32 shrink-0 flex-col items-center justify-center gap-1.5 overflow-hidden rounded-control bg-ink text-white sm:w-40"
        >
          <svg aria-hidden viewBox="0 0 160 90" className="absolute inset-0 size-full">
            <path
              d="M-6 83C50 89 122 88 134 58S142 20 168 12"
              fill="none"
              stroke="#7fd99a"
              strokeOpacity="0.55"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="0.1 8"
            />
          </svg>
          <span className="relative flex size-9 items-center justify-center rounded-full bg-brand text-ink transition-transform motion-safe:group-hover:scale-110">
            <Play aria-hidden className="ml-0.5 size-4 fill-current" />
          </span>
          <span className="relative text-sm font-semibold">Play video</span>
        </button>
        <div className="min-w-0">
          <p className="font-semibold">Prefer to watch?</p>
          <p className="text-sm text-soft tabular-nums">This lesson as a video, {length(video.seconds)}</p>
          {youtubeLink}
        </div>
      </Card>
    </section>
  );
}
