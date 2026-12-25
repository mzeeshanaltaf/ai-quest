# Phase 26: Videos, LLM Fundamentals, Beginner

**Goal:** make the **4 videos** for the LLM Fundamentals Beginner level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the Phase 25 handoff notes (the kit and `new-video.mjs`). Phase 25 must be finished.
- [docs/curriculum/llm-fundamentals.md](../curriculum/llm-fundamentals.md): sections B1 to B5.
- The lessons themselves: `content/llm-fundamentals/beginner/`, all 4 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\llm-fundamentals\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **What LLMs are**<br>`llm-fundamentals/what-llms-are` | B1 | How can a program that only guesses the next word write a whole essay? | One sentence grows token by token: probability bars rise, one wins, it joins the sentence and the bars reset. Speed the loop up until a paragraph appears. Probabilities are Illustrative. | Next-Token Roulette |
| 2 | **Tokenization**<br>`llm-fundamentals/tokenization` | B3 | Tokens showed text being cut up. Who decided where to cut? | The words low, lower, lowest and newer start as letters; the most common pair glues together, round after round, until a vocabulary fills and the pieces turn into IDs. | Merge Master |
| 3 | **Context window**<br>`llm-fundamentals/context-window` | B4 | You told the chatbot your name an hour ago. Why has it forgotten? | A chat scrolls behind a fixed window frame. Messages that leave the frame are struck off as unseen; then a long document takes over most of the window. | Context Packer |
| 4 | **Hallucination**<br>`llm-fundamentals/hallucination` | B5 | The answer sounds certain and names a source. The source does not exist. | A confident answer types out, then a scanner line sweeps over it: true parts get a tick, the invented citation and number get a cross and a short reason. | Fact or Fabrication |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `NextTokenLoop`, `BpeMerges`, `ContextSlide`, `FactCheckSweep` in `components/anim/`.

**Where numbers and results come from:** `data/facts.ts`, `lib/tokenizer.ts` (o200k_base), `lib/latency.ts` and the configs of this level's games. Compute them; don't copy them by eye or make them up.

## Notes for this phase
- This is the first production phase, so it also tests the kit and the workflow. Record in the handoff notes what slowed you down.
- Tokens is done and is not remade. Tokenization follows directly from it: open from there and don't explain again what a token is.

## Tasks
1. **Outline** all 4 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: a bar chart of next-token odds, a scrolling chat with a window frame, a scanner line with ticks and crosses. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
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
