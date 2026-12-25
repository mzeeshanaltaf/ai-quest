# Phase 47: Publish the lesson videos

**Goal:** put the finished videos on the owner's YouTube channel and show each one inside its lesson.

**When:** only when the owner decides to publish. It doesn't have to wait for every video: it can run once some topics are finished, and later videos are linked the same way.

## Read first
- [CLAUDE.md](../../CLAUDE.md): Contracts, the Hydration rule and Design.
- [lesson-videos.md](lesson-videos.md) and [docs/video-tracker.md](../video-tracker.md).
- [status.md](../../status.md): the handoff notes of the video phases, and the Phase 24 notes on deployment.
- App files: `app/learn/[topic]/[level]/[lesson]/page.tsx`, `components/lesson/LessonHeader.tsx`, `components/lesson/LessonPlayer.tsx`, `lib/analytics.ts`, `data/topics/index.ts`, `data/topics/topics.test.ts`, `app/about/page.tsx`.

## Scope
**In scope:** the YouTube texts, the player in the lesson page, linking the uploaded videos.

**Out of scope:** new or changed videos, videos on the hub or arcade pages. The owner does the uploading.

## Tasks
1. **Date check:** the videos may be months old. Compare each video's `facts.md` with the current `data/facts.ts`, and tell the owner about anything out of date before it is uploaded.
2. **YouTube texts:** for each video write `youtube.md` in its project folder: a title (under 70 characters, with the topic's search words), a description (two sentences, the lesson link, the chapters from `video.chapters.txt`), tags and the playlist. Plan one playlist per topic, in lesson order.
3. **The owner uploads** the videos with their `.srt` files and covers, and pastes the links into the tracker or the chat.
4. **`data/videos.ts`:** `VIDEOS: Partial<Record<LessonId, { youtubeId: string; seconds: number }>>` and a `videoFor(lessonId)` helper. A lesson without an entry shows nothing.
5. **`data/videos.test.ts`:** every key is a real lesson ID, YouTube IDs are 11 valid characters and unique, and lengths are sensible.
6. **`components/lesson/LessonVideo.tsx`:** a compact "Prefer to watch?" card between `LessonHeader` and `LessonPlayer`, with the length, a play button and an "Open on YouTube" link.
   - Nothing is requested from YouTube before the click, so the card uses AI Quest's own artwork and not a YouTube thumbnail.
   - The click replaces the card with a 16:9 `youtube-nocookie.com` iframe that has a title and starts playing. Set `referrerPolicy="strict-origin-when-cross-origin"`, because YouTube refuses embeds that send no referrer.
   - Focus moves to the player. Tap targets are at least 44px. The first render is the same on the server and the client.
   - Watching doesn't change lesson progress.
7. **Analytics:** `track("video-play", { lessonId })` on the click. Nothing else is recorded.
8. **`/about`:** say that lesson videos are hosted by YouTube, and that nothing loads from YouTube until play is pressed.
9. **CLAUDE.md:** add `data/videos.ts`, the `LessonVideo` behaviour and the `video-play` event to the contracts.
10. **Tracker:** set each linked row to Linked.

## Acceptance criteria
- Every uploaded video is in `data/videos.ts` under the right lesson, checked against the video's title on YouTube.
- The card shows on desktop and at 375px with no page-level horizontal scroll, works by keyboard, and the video plays after the click.
- The network log shows no request to YouTube or Google before the click.
- A lesson without an entry looks the same as before. No hydration warnings or console errors from the app.
- lint, typecheck, test and build pass. After the push, one linked lesson per topic plays on the live site.

## End of session
Run `/end-phase`. Record the `data/videos.ts` contract, how to link a later video, and which videos are not uploaded yet.
