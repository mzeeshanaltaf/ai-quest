# Phase 43: Videos, AI Evaluation & Security, Advanced

**Goal:** make the **6 videos** for the AI Evaluation & Security Advanced level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/ai-eval-security.md](../curriculum/ai-eval-security.md): "The running example: Acme Assist under test", and sections A12 to A17.
- The lessons themselves: `content/ai-eval-security/advanced/`, all 6 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\beginner\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **Agent task success**<br>`ai-eval-security/advanced/agent-task-success` | A12 | The agent says refund issued. Was it? | A cheerful chat bubble beside an empty ledger. Then two agents run five times each, and the difference between once and every time appears. | Task Grader |
| 2 | **Tool-call accuracy**<br>`ai-eval-security/advanced/tool-call-accuracy` | A13 | Right tool, valid arguments, wrong amount. | Expected and actual calls compared field by field until 194 meets 149; then a table of accuracy per tool. | Call Auditor |
| 3 | **Trajectory evaluation**<br>`ai-eval-security/advanced/trajectory-evaluation` | A14 | Right answer, dangerous route. Does it pass? | Two lanes of steps, reference and actual, with lines joining the matches and markers for redundant, out of order and risky. A switch changes how strict the match is. | Trace Review |
| 4 | **Tool abuse**<br>`ai-eval-security/advanced/tool-abuse` | A15 | What could a fooled agent do with the tools you gave it? | A poisoned ticket sets a refund counter climbing. Rewind, switch the limits on, and the first call is stopped and logged. | Abuse Drill |
| 5 | **Least privilege**<br>`ai-eval-security/advanced/least-privilege` | A16 | How much damage could your agent do on its worst day? | A red circle of reach around the agent shrinks as permissions are trimmed while a list of real tasks stays ticked, until one trim goes too far. | Permission Trim |
| 6 | **Regression testing**<br>`ai-eval-security/advanced/regression-testing` | A17 | The average score went up. Why was the release blocked? | A release rolls up to a gate as suite lights come on. One flipped security case shuts the gate; the fixed version opens it. | Release Gate |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `TaskScoreboard`, `CallDiff`, `PathReplay`, `HijackedAgent`, `BlastRadius`, `ReleaseGate` in `components/anim/`.

**Where numbers and results come from:** `lib/evalsec/` with `data/topics/ai-eval-security/` (scores, verdicts, blocks, leaks). Compute them; don't copy them by eye or make them up.

## Notes for this phase
- Six videos: finish and review the first three before starting the last three.
- The same defensive rules apply as in Phase 41.

## Tasks
1. **Outline** all 6 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: a ledger beside a chat, a step-by-step path comparison, a release gate with suite lights. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.

## Acceptance criteria
- 6 folders in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-eval-security\advanced\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to the lowest video phase that is not started.
