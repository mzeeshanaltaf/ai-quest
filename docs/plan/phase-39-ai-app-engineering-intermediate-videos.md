# Phase 39: Videos, AI Application Engineering, Intermediate

**Goal:** make the **5 videos** for the AI Application Engineering Intermediate level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/ai-app-engineering.md](../curriculum/ai-app-engineering.md): "The running example: Acme Assist", and sections I6 to I10.
- The lessons themselves: `content/ai-app-engineering/intermediate/`, all 5 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\beginner\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **Async processing**<br>`ai-app-engineering/intermediate/async-processing` | I6 | Your server is doing nothing, and it is still full. | Four lanes blocked by waiting, beside one lane juggling eight waiting calls. Then one blocking line of code freezes the lane. | Concurrency Lab |
| 2 | **Background jobs**<br>`ai-app-engineering/intermediate/background-jobs` | I7 | A 300-page upload takes four minutes. Should the browser wait? | A job card rides a conveyor while the browser polls. A worker crashes and the job is picked up again; a corrupt file ends in the dead-letter bin. | Job Board |
| 3 | **Caching**<br>`ai-app-engineering/intermediate/caching` | I8 | Why pay twice for the same answer, and when is reusing it dangerous? | A cache key is built from chips. Same key, instant hit; another tenant, different key; an updated policy strikes out the old entries. | Cache Key |
| 4 | **Semantic caching**<br>`ai-app-engineering/intermediate/semantic-caching` | I9 | Two questions mean the same but share few words. Can one answer serve both? | Stored questions are dots on a map with a circle around the new one. Too wide a circle serves the wrong answer; shrink it and the mistake goes away. | Close Enough |
| 5 | **Rate limiting**<br>`ai-app-engineering/intermediate/rate-limiting` | I10 | One customer's script sends a thousand requests a minute. What about everyone else? | A bucket of permits drains and refills while a burst bounces. Beside it, a fixed window lets ten through at its edge. | Limit Setter |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `EventLoopJuggle`, `JobConveyor`, `CacheShelf`, `MeaningMatch`, `TokenBucket` in `components/anim/`.

**Where numbers and results come from:** `lib/appeng/` with `data/topics/ai-app-engineering/`, and `lib/latency.ts` (status codes, timings, costs, hit rates). Compute them; don't copy them by eye or make them up.

## Notes for this phase
- Semantic caching follows from Caching and from RAG's maps. Reuse both visuals.

## Tasks
1. **Outline** all 5 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: worker lanes with waiting bars, a job queue, a cache shelf, a token bucket. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.

## Acceptance criteria
- 5 folders in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-app-engineering\intermediate\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to the lowest video phase that is not started.
