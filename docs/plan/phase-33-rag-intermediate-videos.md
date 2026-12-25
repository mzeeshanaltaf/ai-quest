# Phase 33: Videos, RAG, Intermediate

**Goal:** make the **5 videos** for the RAG Intermediate level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/rag.md](../curriculum/rag.md): "The running example: Acme Outdoor's knowledge base", and sections I6 to I10.
- The lessons themselves: `content/rag/intermediate/`, all 5 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\llm-fundamentals\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **Parsing & OCR**<br>`rag/parsing-ocr` | I6 | A PDF looks perfect on screen and turns to nonsense in your database. | A two-column page read straight across gives scrambled lines; a layout-aware reading restores them. A scanned note passes under a reader that is unsure of some letters. | Clean the Extract |
| 2 | **Metadata**<br>`rag/metadata` | I7 | Two copies of the same policy. Which one is current? | One chunk card collects tags, then each tag earns its place: cite a page, hide a staff-only card, find every chunk of an updated manual. | Tag the Chunk |
| 3 | **Vector databases**<br>`rag/vector-databases` | I8 | The manual was updated. Why does the assistant still quote the old one? | A record card assembles and slides into a table; upsert, update and query play in turn, with the old rows struck out as the new ones arrive. | Index Keeper |
| 4 | **Vector search at scale**<br>`rag/vector-search` | I9 | How do you find the closest match among ten million without checking them all? | A search hops from dot to dot across a network toward a star while a counter shows how few were checked. Compare it with exact search, including the one it missed. | Graph Hopper |
| 5 | **Metadata filtering**<br>`rag/metadata-filtering` | I10 | A customer asked a question and got the staff handbook. | Two funnels side by side: filtering after the search leaves too few results; filtering before it returns a full set the customer is allowed to see. | Filter First |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `ParseLayers`, `ChunkTags`, `VectorRecord`, `GraphHop`, `FilterFunnel` in `components/anim/`.

**Where numbers and results come from:** `lib/rag/` with `data/topics/rag/` (ranks, scores, chunks, metrics). Compute them; don't copy them by eye or make them up.

## Notes for this phase
- Label the graph search as simplified: one layer, where real indexes have several.

## Tasks
1. **Outline** all 5 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: tag chips on a card, a database table with rows arriving and struck out. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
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
