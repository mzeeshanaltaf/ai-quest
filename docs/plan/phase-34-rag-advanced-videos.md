# Phase 34: Videos, RAG, Advanced

**Goal:** make the **5 videos** for the RAG Advanced level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/rag.md](../curriculum/rag.md): "The running example: Acme Outdoor's knowledge base", and sections A11 to A15.
- The lessons themselves: `content/rag/advanced/`, all 5 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\beginner\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **Hybrid search**<br>`rag/advanced/hybrid-search` | A11 | Search understands meaning, yet it can't find error code E-504. | A keyword list and a meaning list for the same query; rank scores add up beside each chunk and the merged list puts the exact code first. | Hybrid Blender |
| 2 | **Reranking**<br>`rag/advanced/reranking` | A12 | The best passage was in the results, at number seven. | A slower, careful reader passes over ten cards with the question in hand; the cards reorder and the top three slide into the prompt. | Rerank Race |
| 3 | **Citations**<br>`rag/advanced/citations` | A13 | The answer has footnotes. Do they say what it claims? | Lines run from each marker to a highlighted sentence in the source. One line finds nothing and breaks. | Cite Check |
| 4 | **Retrieval evaluation**<br>`rag/advanced/retrieval-evaluation` | A14 | You changed the search. Is it better, or does it only feel better? | Test questions run one by one and the score meters move; then a second configuration runs and bars compare the two by question type. | Retrieval Lab |
| 5 | **Company Knowledge Assistant**<br>`rag/advanced/knowledge-assistant` | A15 | What does it take to build an assistant that knows your whole company? | Capstone: an upload flows through to storage, a staff question gets a cited answer, and a customer's question shows staff-only pages being filtered out. | Build the Knowledge Assistant |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `TwoListsMerge`, `RerankShuffle`, `CiteTrail`, `RecallMeter`, `KnowledgePipeline` in `components/anim/`.

**Where numbers and results come from:** `lib/rag/` with `data/topics/rag/` (ranks, scores, chunks, metrics). Compute them; don't copy them by eye or make them up.

## Notes for this phase
- Company Knowledge Assistant is the topic's capstone.

## Tasks
1. **Outline** all 5 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: a merge of two ranked lists, citation lines to a highlighted source, score meters. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.

## Acceptance criteria
- 5 folders in `C:\Users\Zeeshan\.explainroo\videos\aiquest\rag\advanced\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to the lowest video phase that is not started.
