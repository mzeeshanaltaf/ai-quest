# Phase 47: Show the lesson videos in the app

**Goal:** build the video player for lessons, and link every video that is already on YouTube to its lesson.

**When:** now. The owner decided to publish on 2027-01-01. The other 85 videos follow in Phases 48 to 52, which upload one batch each and link it with the tools built here.

## What already exists (2027-01-01)
- **17 videos are on YouTube:** all 15 LLM Fundamentals videos are public. Two Prompt Engineering Beginner videos, `user-prompts` and `system-instructions`, are still **private**, like their playlist.
- **Titles, descriptions, tags and thumbnails** are written for all 102 videos.
- **The upload scripts** work and are described in [publishing-videos.md](publishing-videos.md).
- **Fact checks done:** `llm-apis` (field names) and `vector-databases` (products and the `<=>` operator), both on 2027-01-01 with nothing out of date.

## Read first
- [CLAUDE.md](../../CLAUDE.md): Contracts, the Hydration rule and Design.
- [publishing-videos.md](publishing-videos.md) and [docs/video-tracker.md](../video-tracker.md).
- [status.md](../../status.md): the handoff note "Publishing setup (2027-01-01)", and the Phase 24 notes on deployment.
- App files: `app/learn/[topic]/[level]/[lesson]/page.tsx`, `components/lesson/LessonHeader.tsx`, `components/lesson/LessonPlayer.tsx`, `lib/analytics.ts`, `data/topics/index.ts`, `data/topics/topics.test.ts`, `app/about/page.tsx`.

## Scope
**In scope:** the player on the lesson page, the video data, the linking script, and linking the 17 uploaded videos.

**Out of scope:** uploading more videos (Phases 48 to 52), new or changed videos, videos on the hub or arcade pages.

## Tasks
1. **Make the two private videos public:** `node videos/_ai-quest/youtube.mjs privacy prompt-engineering/beginner/<lesson> public` for both, from `C:\Users\Zeeshan\.explainroo`. This also opens their playlist and costs about 150 quota units. If the quota is used up, link the other 15 and leave these two for Phase 48.
2. **`data/videos.ts`:** `VIDEOS: Partial<Record<LessonId, { youtubeId: string; seconds: number }>>` and a `videoFor(lessonId)` helper. A lesson without an entry shows nothing. The entries are written by the script in task 4, so say so in a comment.
3. **`data/videos.test.ts`:** every key is a real lesson ID, YouTube IDs are 11 valid characters and unique, and lengths are between 2 and 6 minutes.
4. **`link-videos.mjs`** in the video kit (`C:\Users\Zeeshan\.explainroo\videos\_ai-quest\`), next to the upload scripts:
   - It reads every `youtube.json`, and takes the videos that are public and have their thumbnail, captions and playlist. The length comes from `out/report.json`.
   - It checks each new video with YouTube's oEmbed address (`https://www.youtube.com/oembed?url=https://youtu.be/<id>&format=json`), which needs no sign-in and no quota: the video opens for everyone, and its title matches `youtube.md`.
   - It writes the entries to `data/videos.ts` in roadmap order, and sets the lesson's row in `docs/video-tracker.md` to Linked, with the YouTube link.
   - It never removes an entry that is already there. It prints what it added, and what it left out and why. Running it twice changes nothing.
5. **`components/lesson/LessonVideo.tsx`:** a compact "Prefer to watch?" card between `LessonHeader` and `LessonPlayer`, with the length, a play button and an "Open on YouTube" link.
   - Nothing is requested from YouTube before the click, so the card uses AI Quest's own artwork and not a YouTube thumbnail.
   - The click replaces the card with a 16:9 `youtube-nocookie.com` iframe that has a title and starts playing. Set `referrerPolicy="strict-origin-when-cross-origin"`, because YouTube refuses embeds that send no referrer.
   - Focus moves to the player. Tap targets are at least 44px. The first render is the same on the server and the client.
   - Moving to another lesson shows that lesson's card, not the previous player.
   - Watching doesn't change lesson progress.
6. **Look up each video on the server:** the page calls `videoFor` and passes only its own video to the card, so the full list isn't sent to every lesson.
7. **Analytics:** `track("video-play", { lessonId })` on the click. Nothing else is recorded.
8. **`/about`:** say that lesson videos are hosted by YouTube, and that nothing loads from YouTube until play is pressed.
9. **Link the uploaded videos** by running `link-videos.mjs`.
10. **CLAUDE.md:** add `data/videos.ts`, the `LessonVideo` behaviour and the `video-play` event to the contracts, and how a new video is linked.

## Acceptance criteria
- Every uploaded public video is in `data/videos.ts` under the right lesson: 17, or 15 if the two private ones had to wait.
- The card shows on desktop and at 375px with no page-level horizontal scroll, works by keyboard, and the video plays after the click.
- The network log shows no request to YouTube or Google before the click.
- A lesson without an entry looks the same as before. No hydration warnings or console errors from the app.
- Running `link-videos.mjs` a second time changes no file.
- lint, typecheck, test and build pass. After the push, an LLM Fundamentals lesson of each level plays its video on the live site, and so does a Prompt Engineering Beginner lesson if those two were linked.

## End of session
Run `/end-phase`. Record the `data/videos.ts` contract, how `link-videos.mjs` works, and whether the two Prompt Engineering videos are public. Set **Next up** to Phase 48, and say when the quota resets.
