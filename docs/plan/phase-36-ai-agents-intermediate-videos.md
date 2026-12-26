# Phase 36: Videos, AI Agents, Intermediate

**Goal:** make the **6 videos** for the AI Agents Intermediate level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/ai-agents.md](../curriculum/ai-agents.md): "The running example: Acme Outdoor's ops agent", and sections I6 to I11.
- The lessons themselves: `content/ai-agents/intermediate/`, all 6 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\beginner\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **Planning**<br>`ai-agents/intermediate/planning` | I6 | What happens when step two of the plan turns out to be impossible? | A goal splits into sticky notes joined by arrows. No stock is found, one note is struck out and a new one takes its place. | Plan It |
| 2 | **Memory**<br>`ai-agents/intermediate/memory` | I7 | Should an agent remember everything about you? | A filling context window folds old turns into a summary; a shelf keeps long-term cards. A new session recalls one card, and another customer's shelf stays locked. | Remember This |
| 3 | **Workflow patterns**<br>`ai-agents/intermediate/workflow-patterns` | I8 | Do you need an agent at all? | Five small diagrams light up in turn with a dot running through each: chain, parallel, branch, loop, trigger. An agent comes last as the most flexible and least predictable. | Pattern Picker |
| 4 | **Routing**<br>`ai-agents/intermediate/routing` | I9 | Should a joke and a legal threat go to the same place? | Requests drop into a router and slide onto labelled tracks. One unclear request comes back out as a question. | Switchboard |
| 5 | **Retries**<br>`ai-agents/intermediate/retries` | I10 | The refund call timed out. If you try again, does the customer get paid twice? | Three timelines: backoff that succeeds, an error that must not be retried, and a timed-out refund with and without an idempotency key. | Retry Tuner |
| 6 | **Human approval**<br>`ai-agents/intermediate/human-approval` | I11 | Which actions should an AI never take alone? | A gate closes in front of a refund and the run waits, saved. A person edits the amount and approves. A small refund passes straight through. | Approval Desk |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `PlanBoard`, `MemoryShelves`, `FlowShapes`, `RouterSwitch`, `BackoffClock`, `ApprovalGate` in `components/anim/`.

**Where numbers and results come from:** `lib/agents/` with `data/topics/ai-agents/` (tool results, stop reasons, dates, token estimates). Compute them; don't copy them by eye or make them up.

## Notes for this phase
- Six videos: finish and review the first three before starting the last three.

## Tasks
1. **Outline** all 6 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: sticky notes with arrows, routed tracks, a timeline with waits, an approval gate. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.

## Acceptance criteria
- 6 folders in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-agents\intermediate\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to the lowest video phase that is not started.
