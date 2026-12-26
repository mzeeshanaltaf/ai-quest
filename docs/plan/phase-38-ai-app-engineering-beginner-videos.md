# Phase 38: Videos, AI Application Engineering, Beginner

**Goal:** make the **5 videos** for the AI Application Engineering Beginner level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/ai-app-engineering.md](../curriculum/ai-app-engineering.md): "The running example: Acme Assist", and sections B1 to B5.
- The lessons themselves: `content/ai-app-engineering/beginner/`, all 5 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\beginner\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **API design**<br>`ai-app-engineering/beginner/api-design` | B1 | Why not call the model straight from the browser? | A request card passes the stations of your own endpoint and leaves as a response. A second one carrying a system_prompt field bounces at the schema check. | Contract Check |
| 2 | **Streaming responses**<br>`ai-app-engineering/beginner/streaming-responses` | B2 | Two apps take the same eight seconds. Why does one feel twice as fast? | Two chat windows race, one with a spinner and one with words flowing in. Below, the raw events arrive in uneven pieces and are stitched together. | Stream Stitcher |
| 3 | **Error handling**<br>`ai-app-engineering/beginner/error-handling` | B3 | The model provider is down. What does your user see? | A request climbs down a ladder of fallbacks until one answers. On a worse day every rung fails and the user gets a clean message while the details go to the log. | Fail Gracefully |
| 4 | **Authentication**<br>`ai-app-engineering/beginner/authentication` | B4 | Someone found your endpoint. Who pays for their requests? | Requests arrive wearing badges and pass three lights: signature, expiry, revoked. An edited badge and an expired one are turned away for different reasons. | Badge Check |
| 5 | **Authorization**<br>`ai-app-engineering/beginner/authorization` | B5 | They are logged in. Does that mean they may read this conversation? | A role table with requests stopping or passing at a gate. Another tenant's conversation answers not found, and an agent is held to its user's permissions. | Who Can? |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `EndpointBlueprint`, `StreamRace`, `FallbackLadder`, `BadgeCheckpoint`, `PermissionGate` in `components/anim/`.

**Where numbers and results come from:** `lib/appeng/` with `data/topics/ai-app-engineering/`, and `lib/latency.ts` (status codes, timings, costs, hit rates). Compute them; don't copy them by eye or make them up.

## Notes for this phase
- Authentication uses a toy signature. Say so on screen, and never show anything that looks like a real key.
- Keep Authentication (who are you?) and Authorization (what may you do?) visually distinct.

## Tasks
1. **Outline** all 5 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: a line of request stations, a badge checkpoint, status-code stamps. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.

## Acceptance criteria
- 5 folders in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-app-engineering\beginner\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to the lowest video phase that is not started.
