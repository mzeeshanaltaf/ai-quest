# Phase 31: Videos, Prompt Engineering, Advanced

**Goal:** make the **4 videos** for the Prompt Engineering Advanced level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/prompt-engineering.md](../curriculum/prompt-engineering.md): "The running example: Acme Outdoor", and sections A9 to A12.
- The lessons themselves: `content/prompt-engineering/advanced/`, all 4 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\llm-fundamentals\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **Context engineering**<br>`prompt-engineering/context-engineering` | A9 | Every bug adds another line to the prompt. When does that start to hurt? | A prompt grows rule by rule while a token counter climbs and quality bends down. A clean-up sweep leaves a short prompt, one example and one document. | Prompt Diet |
| 2 | **Prompt versioning**<br>`prompt-engineering/prompt-versioning` | A10 | You changed one line of a prompt and support tickets doubled. Which line? | A version timeline with diffs and test bars. The live pointer moves to v3, scores drop, an alert fires, and the pointer rolls back to v2. | Ship or Roll Back |
| 3 | **Business logic belongs in code**<br>`prompt-engineering/business-logic` | A11 | Would you let a dice roll decide a refund? | One refund request takes two paths: a rule buried in a prompt that usually holds, and the same rule in code that holds every time. | Prompt or Code? |
| 4 | **AI Customer Support Assistant**<br>`prompt-engineering/support-assistant` | A12 | How do all these pieces become one support assistant? | Capstone: one customer message travels the whole pipeline, lighting each stage learned so far; a second message fails validation, retries once and completes. | Build the Assistant |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `PromptBloat`, `VersionTimeline`, `RuleSplit`, `SupportPipeline` in `components/anim/`.

**Where numbers and results come from:** `data/scenarios/acme.ts`, `data/facts.ts` and the configs of this level's games. Compute them; don't copy them by eye or make them up.

## Notes for this phase
- AI Customer Support Assistant is the topic's capstone. Reuse the visuals of earlier videos so viewers recognise each stage.

## Tasks
1. **Outline** all 4 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: a version timeline with diffs, a pipeline with stages that light up. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.

## Acceptance criteria
- 4 folders in `C:\Users\Zeeshan\.explainroo\videos\prompt-engineering\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to the lowest video phase that is not started.
