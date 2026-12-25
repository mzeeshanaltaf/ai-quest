# Phase 32: Videos, RAG, Beginner

**Goal:** make the **5 videos** for the RAG Beginner level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/rag.md](../curriculum/rag.md): "The running example: Acme Outdoor's knowledge base", and sections B1 to B5.
- The lessons themselves: `content/rag/beginner/`, all 5 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\llm-fundamentals\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **The RAG pipeline**<br>`rag/rag-pipeline` | B1 | How can a model answer from a company handbook it was never trained on? | Two lanes: documents are cut up and filed below; a question comes in above, pulls out matching pages, and the answer carries a marker back to its source. | Pipeline Detective |
| 2 | **Chunking**<br>`rag/chunking` | B2 | The policy says 30 days. The search found only half of that sentence. | A knife cuts a page at fixed lengths and splits the key sentence in two; then it follows the headings, and an overlap band shows a shared sentence. | Chunk Chopper |
| 3 | **Embeddings for retrieval**<br>`rag/embeddings` | B3 | How do you match a question to a passage that shares none of its words? | Chunks and a question pass through the same model box and land side by side on a map. A different model box puts the question somewhere meaningless. | Same Space |
| 4 | **Similarity search**<br>`rag/similarity-search` | B4 | Search always returns something. How do you know it is relevant? | A question arrow with chunk arrows around it, angles becoming a ranked list, a top-k line cutting it. Then an unanswerable question, where nothing clears the threshold. | Top-k Tuner |
| 5 | **Grounding**<br>`rag/grounding` | B5 | The right page was in the prompt, or it was not. What should the model do in each case? | One question, three panels: no sources and a confident wrong answer, the right source and a cited answer, the wrong source and an honest I couldn't find that. | Stay Grounded |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `RagFlow`, `ChunkSlicer`, `EmbedTwice`, `CosineCompass`, `GroundedOrNot` in `components/anim/`.

**Where numbers and results come from:** `lib/rag/` with `data/topics/rag/` (ranks, scores, chunks, metrics). Compute them; don't copy them by eye or make them up.

## Notes for this phase
- Embeddings for retrieval must not repeat the LLM Fundamentals video on embeddings: recap in one line, then teach what is specific to search.
- Vectors come from the app's toy embedding, so label maps and scores as Illustrative.

## Tasks
1. **Outline** all 5 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: a document page and chunk cards, a ranked result list with scores and a cut-off line. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.

## Acceptance criteria
- 5 folders in `C:\Users\Zeeshan\.explainroo\videos\rag\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to the lowest video phase that is not started.
