# Phase 35: Videos, AI Agents, Beginner

**Goal:** make the **5 videos** for the AI Agents Beginner level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/ai-agents.md](../curriculum/ai-agents.md): "The running example: Acme Outdoor's ops agent", and sections B1 to B5.
- The lessons themselves: `content/ai-agents/beginner/`, all 5 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\beginner\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **Tool calling**<br>`ai-agents/beginner/tool-calling` | B1 | A model can only write text. How does it look up your order? | The model hands a written request to a Your code lane, which reads the orders table and passes back a result. Stress that your code runs the tool. | Tool or Talk |
| 2 | **Function calling**<br>`ai-agents/beginner/function-calling` | B2 | What is really sent back and forth when a model uses a tool? | Two lanes, app and model API, and two round trips. The call ID links the request to its result. | Call Builder |
| 3 | **Agent loops**<br>`ai-agents/beginner/agent-loops` | B3 | What turns a single model call into an agent? | A circle: model, tool, observation. A step counter and token meter fill each lap. The second run gets stuck and is stopped by the step limit. | Loop Runner |
| 4 | **ReAct**<br>`ai-agents/beginner/react` | B4 | How does an agent decide what to do next? | A trace unrolls in three repeating rows, thought, action and observation, to answer whether an order can still be returned. | Next Move |
| 5 | **State**<br>`ai-agents/beginner/state` | B5 | The server crashed halfway through the task. Does the agent start again? | Steps on the left fill a state card on the right. A plug is pulled at step three, and the run resumes from the saved card. | State Keeper |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `ToolHandshake`, `CallRoundTrip`, `LoopOrbit`, `ThinkActObserve`, `StateLedger` in `components/anim/`.

**Where numbers and results come from:** `lib/agents/` with `data/topics/ai-agents/` (tool results, stop reasons, dates, token estimates). Compute them; don't copy them by eye or make them up.

## Notes for this phase
- Dates come from the app's fixed today, never the real clock.
- Tool calling, Function calling and Agent loops are a sequence. Keep the same order and the same tools across the three.

## Tasks
1. **Outline** all 5 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: tool cards, an app lane and a model lane, a loop with a step counter, a state card. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.

## Acceptance criteria
- 5 folders in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-agents\beginner\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to the lowest video phase that is not started.
