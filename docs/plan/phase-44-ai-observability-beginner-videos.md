# Phase 44: Videos, AI Observability, Beginner

**Goal:** make the **4 videos** for the AI Observability Beginner level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/ai-observability.md](../curriculum/ai-observability.md): "The running example: Acme Assist in production", and sections B1 to B4.
- The lessons themselves: `content/ai-observability/beginner/`, all 4 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\beginner\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **Traces & spans**<br>`ai-observability/beginner/traces-and-spans` | B1 | The answer took nine seconds. Where did they go? | Spans appear as bars under their parents, a failed call and its retry stand out, and the critical path is outlined. | Trace Detective |
| 2 | **LLM & tool call tracing**<br>`ai-observability/beginner/llm-tool-call-tracing` | B2 | The agent refunded the wrong order. At which step did it go wrong? | A tree of model and tool calls grows and opens span by span until one order number differs. A switch hides the customer's email. | Span Inspector |
| 3 | **Retrieval tracing**<br>`ai-observability/beginner/retrieval-tracing` | B3 | The model answered correctly, from the wrong document. | A search span opens: query, filters, ranked results. An archived page is at the top; add the missing filter, replay, and the right page leads. | Chunk Trail |
| 4 | **Error & request logs**<br>`ai-observability/beginner/error-request-logs` | B4 | A customer writes: it broke yesterday. Can you find their request? | A wall of text becomes tidy rows; three filters narrow it to one request ID that opens its trace. Thousands of repeats fold into one group. | Log Sleuth |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `SpanWaterfall`, `AgentTraceTree`, `RetrievalSpan`, `LogTrail` in `components/anim/`.

**Where numbers and results come from:** `lib/obs/` with `data/topics/ai-observability/` (spans, percentiles, spend, alerts, hashes). Compute them; don't copy them by eye or make them up.

## Notes for this phase
- Introduce the traffic day (one simulated day of requests) once, in Traces & spans, and reuse its look in the later videos.

## Tasks
1. **Outline** all 4 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: a span waterfall, a trace tree, log rows with filters. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.

## Acceptance criteria
- 4 folders in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-observability\beginner\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to the lowest video phase that is not started.
