# Phase 27: Videos, LLM Fundamentals, Intermediate

**Goal:** make the **6 videos** for the LLM Fundamentals Intermediate level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/llm-fundamentals.md](../curriculum/llm-fundamentals.md): sections I6 to I11.
- The lessons themselves: `content/llm-fundamentals/intermediate/`, all 6 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\llm-fundamentals\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **Inference**<br>`llm-fundamentals/inference` | I6 | You press Enter. What happens before the first word appears? | Split view: training (weights moving, loss falling) freezes into a padlock; then the prompt goes in all at once and the reply drips out one token at a time against a timer. | Latency Race |
| 2 | **Embeddings**<br>`llm-fundamentals/embeddings` | I7 | How does a computer know that a kitten is closer to a cat than to a car? | Word cards float onto a map and settle into neighbourhoods. A new word drops in and lines light up to its nearest neighbours. Illustrative positions. | Embedding Galaxy |
| 3 | **Temperature**<br>`llm-fundamentals/temperature` | I8 | Ask the same question twice and get two answers. Which setting does that? | A large dial beside next-token bars. Turning it down sharpens them, turning it up flattens them, and sample sentences change with it. | Turn the Dial |
| 4 | **Top-p**<br>`llm-fundamentals/top-p` | I9 | Temperature reshapes the odds. What if you want to rule out the odd choices altogether? | Sorted bars fill a running total up to p; everything past the line falls away. Lower p and the cut moves left. Show it beside temperature so the difference is clear. | Turn the Dial: top-p |
| 5 | **Model limitations**<br>`llm-fundamentals/model-limitations` | I10 | It writes working code, then gets a simple sum wrong. Why? | A board of limits (knowledge cut-off, arithmetic, logic, spelling), each failing briefly and then fixed by a design choice such as a tool, a document or a check. Refer back to strawberry in one line; don't re-teach it. | Limit or Not |
| 6 | **Talking to LLM APIs**<br>`llm-fundamentals/llm-apis` | I11 | Every provider's API looks different. What do they all have in common? | A request card is assembled field by field, flies to the model, and the reply streams back followed by a receipt: tokens in, tokens out, finish reason. | API Playground |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `TrainVsInfer`, `EmbeddingSpace`, `SoftmaxBars`, `NucleusCut`, `StrawberryTokens`, `RequestRoundTrip` in `components/anim/`.

**Where numbers and results come from:** `data/facts.ts`, `lib/tokenizer.ts` (o200k_base), `lib/latency.ts` and the configs of this level's games. Compute them; don't copy them by eye or make them up.

## Notes for this phase
- Temperature and Top-p are a pair: use the same prompt and the same bars in both.
- The curriculum's strawberry chips (`str`, `aw`, `berry`) are not the real split. The GPT-4o tokenizer gives `st`, `raw`, `berry`, or one token with a space in front.

## Tasks
1. **Outline** all 6 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: a dial, a 2D map of dots with neighbour lines, an API request card and receipt. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.

## Acceptance criteria
- 6 folders in `C:\Users\Zeeshan\.explainroo\videos\llm-fundamentals\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to the lowest video phase that is not started.
