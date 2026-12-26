# Phase 46: Videos, AI Observability, Advanced

**Goal:** make the **4 videos** for the AI Observability Advanced level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/ai-observability.md](../curriculum/ai-observability.md): "The running example: Acme Assist in production", and sections A9 to A12.
- The lessons themselves: `content/ai-observability/advanced/`, all 4 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\beginner\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **GenAI semantic conventions**<br>`ai-observability/advanced/genai-semantic-conventions` | A9 | The dashboard says unknown model and zero tokens. The data is there. | Three services use three sets of names and the tiles stay blank. A rename step runs and the dashboard fills in. | Attribute Fixer |
| 2 | **Tool logs**<br>`ai-observability/advanced/tool-logs` | A10 | Could you replay exactly what your agent did last Tuesday? | Each tool call stamps a row in a ledger; then the run is replayed with recorded results, the bug appears again, and a fix is proven. | Replay Desk |
| 3 | **Audit logs**<br>`ai-observability/advanced/audit-logs` | A11 | If someone changed the refund record, would you know? | Linked blocks carry fingerprints. One amount is edited and the chain breaks at that exact block; a deleted one leaves a gap. | Audit Trail |
| 4 | **From black box to full visibility**<br>`ai-observability/advanced/full-visibility` | A12 | It is 2 a.m. and the AI is misbehaving. Can you see inside it? | Capstone and path finale: a black box turns transparent as signals flow out, then one incident is followed from alert to trace to fix. End by looking back over all seven topics. | Night Shift |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `SharedNames`, `ToolLedger`, `HashChain`, `FullVisibility` in `components/anim/`.

**Where numbers and results come from:** `lib/obs/` with `data/topics/ai-observability/` (spans, percentiles, spend, alerts, hashes). Compute them; don't copy them by eye or make them up.

## Notes for this phase
- The GenAI conventions are still in development. Check `FACTS.genaiSemconv` against the official page, and say on screen that names may change.
- From black box to full visibility is the last video of the path. After it, do the closing tasks below.

## Tasks
1. **Outline** all 4 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: a dashboard with tiles, a chain of hashed blocks. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.
6. **Closing tasks for the whole series:**
   - Check that `docs/video-tracker.md` shows every lesson as made.
   - Compare the recap and end card of one video per topic, and note any that look out of step.

## Acceptance criteria
- 4 folders in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-observability\advanced\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to Phase 47, which waits for the owner's decision to publish.
