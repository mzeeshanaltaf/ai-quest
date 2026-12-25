# Phase 30: Videos, Prompt Engineering, Intermediate

**Goal:** make the **4 videos** for the Prompt Engineering Intermediate level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/prompt-engineering.md](../curriculum/prompt-engineering.md): "The running example: Acme Outdoor", and sections I5 to I8.
- The lessons themselves: `content/prompt-engineering/intermediate/`, all 4 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\llm-fundamentals\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **Structured outputs**<br>`prompt-engineering/structured-outputs` | I5 | The model gave the right answer, and it still crashed your code. | Split view: free text breaks the parser on the left; on the right, tokens that would break the shape are struck out at each step and valid JSON builds up. | Parse or Fail |
| 2 | **JSON Schema**<br>`prompt-engineering/json-schema` | I6 | How do you tell a model exactly which fields you expect? | A schema and an object side by side with a tick travelling down, field by field. A second object fails on two lines, with the validator's reason beside each. | Schema Smith |
| 3 | **Pydantic**<br>`prompt-engineering/pydantic` | I7 | What if one Python class could describe the shape and check it too? | JSON payloads ride a conveyor into a gate marked class Ticket. One passes, one is converted, one is stopped and its error list unfolds. | Validation Station |
| 4 | **Validating LLM output**<br>`prompt-engineering/output-validation` | I8 | Valid JSON can still be wrong. What do you check next? | Outputs fall through four sieves: parse, schema, values, safe to use. Each sieve catches something different; one caught output loops back for a retry and one goes to a person. | Guard the Pipeline |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `ConstrainedDecode`, `SchemaCheck`, `ValidateGate`, `ValidationLayers` in `components/anim/`.

**Where numbers and results come from:** `data/scenarios/acme.ts`, `data/facts.ts` and the configs of this level's games. Compute them; don't copy them by eye or make them up.

## Notes for this phase
- The four lessons build one support ticket object from start to finish. Use the same ticket in all four videos.
- Code on screen: at most 8 lines at a time, at 36px or larger.

## Tasks
1. **Outline** all 4 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: a JSON card with per-line ticks and errors, a conveyor with a gate, stacked sieves. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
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
