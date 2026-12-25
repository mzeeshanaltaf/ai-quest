# Phase 29: Videos, Prompt Engineering, Beginner

**Goal:** make the **4 videos** for the Prompt Engineering Beginner level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/prompt-engineering.md](../curriculum/prompt-engineering.md): "The running example: Acme Outdoor", and sections B1 to B4.
- The lessons themselves: `content/prompt-engineering/beginner/`, all 4 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\llm-fundamentals\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **User prompts**<br>`prompt-engineering/user-prompts` | B1 | Same model, same product, two very different answers. What changed? | A vague prompt gains chips one at a time (audience, format, length, context) and the answer panel sharpens after each one. | Brief the Bot |
| 2 | **System instructions**<br>`prompt-engineering/system-instructions` | B2 | How does a support bot stay polite and on topic for a whole conversation? | Each turn's request is drawn as a stack with the system card pinned on top. Remove the card and the same question gets a reply that breaks the rules. | System or User? |
| 3 | **Few-shot prompting**<br>`prompt-engineering/few-shot-prompting` | B3 | Can you teach a model a task without training it? | Three example cards slide into the prompt and the new ticket copies their pattern. Then all three examples share one label, and the next answer goes wrong the same way. | Example Picker |
| 4 | **Prompt templates**<br>`prompt-engineering/prompt-templates` | B4 | A customer receives a reply that starts with Hello {name}. What went wrong? | Rows of data drop into the slots of one template card and three prompts come out; the row with a missing value is stopped by a check. | Template Doctor |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `PromptSharpen`, `SystemPin`, `ShotsToPattern`, `TemplateFill` in `components/anim/`.

**Where numbers and results come from:** `data/scenarios/acme.ts`, `data/facts.ts` and the configs of this level's games. Compute them; don't copy them by eye or make them up.

## Notes for this phase
- Introduce Acme Outdoor, the shop used in every topic from here on, in one sentence and with one fixed look. Add it to the kit.

## Tasks
1. **Outline** all 4 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: the Acme Outdoor shop look, a prompt card with snap-on chips, a request stack with a pinned card. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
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
