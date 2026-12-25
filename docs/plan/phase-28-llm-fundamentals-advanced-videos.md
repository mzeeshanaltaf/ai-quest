# Phase 28: Videos, LLM Fundamentals, Advanced

**Goal:** make the **4 videos** for the LLM Fundamentals Advanced level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/llm-fundamentals.md](../curriculum/llm-fundamentals.md): sections A12 to A15.
- The lessons themselves: `content/llm-fundamentals/advanced/`, all 4 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\llm-fundamentals\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **Inside the Transformer**<br>`llm-fundamentals/transformer` | A12 | What happens between your last word and the model's next one? | A sentence travels through the pipeline: chips, number columns, a stack of layers with attention lines pulsing between words, then a bar chart for the next token. No equations. | Attention Beams |
| 2 | **Open models**<br>`llm-fundamentals/open-models` | A13 | Should you call someone else's model, or run your own? | Two routes out of one company building: data crossing the internet to a metered API, and data staying inside with a GPU and an ops wrench. A trade-off board fills in between them. | Host or Hosted |
| 3 | **Multimodal models**<br>`llm-fundamentals/multimodal` | A14 | How does a model that reads tokens look at a picture? | A chart is cut into tiles, each tile flies into the token stream beside the words of the question, and the answer streams out. Finish with what it can still misread. | Modality Match |
| 4 | **Model selection**<br>`llm-fundamentals/model-selection` | A15 | The biggest model is the safest choice, isn't it? | A grid of model cards drops through filters (images, speed, privacy, budget) until two are left, then a small test set picks the winner. Use archetypes, not real model names. | Model Matchmaker |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `TransformerFlow`, `DataRoutes`, `PatchTokens`, `SelectionFunnel` in `components/anim/`.

**Where numbers and results come from:** `data/facts.ts`, `lib/tokenizer.ts` (o200k_base), `lib/latency.ts` and the configs of this level's games. Compute them; don't copy them by eye or make them up.

## Notes for this phase
- Avoid real model names, prices and context sizes: they date quickly.
- Model selection is the topic's capstone. End it by pointing to Prompt Engineering.

## Tasks
1. **Outline** all 4 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: layer stacks with attention lines, a filter funnel, an image cut into tiles. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.

## Acceptance criteria
- 4 folders in `C:\Users\Zeeshan\.explainroo\videos\llm-fundamentals\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to the lowest video phase that is not started.
