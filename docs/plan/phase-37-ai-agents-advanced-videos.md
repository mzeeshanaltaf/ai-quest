# Phase 37: Videos, AI Agents, Advanced

**Goal:** make the **5 videos** for the AI Agents Advanced level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/ai-agents.md](../curriculum/ai-agents.md): "The running example: Acme Outdoor's ops agent", and sections A12 to A16.
- The lessons themselves: `content/ai-agents/advanced/`, all 5 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\beginner\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **LangGraph**<br>`ai-agents/advanced/langgraph` | A12 | How do you draw an agent so that you can pause it, resume it and debug it? | A dot travels a graph of nodes while a state card updates and checkpoints flash. It pauses for approval and resumes. Label it Simplified. | Graph Wire |
| 2 | **OpenAI Agents SDK**<br>`ai-agents/advanced/openai-agents-sdk` | A13 | How do several specialist agents share one conversation? | A baton passes from triage to billing. In a side lane a guardrail stops a second request before any agent acts. Label it Simplified. | Handoff Hub |
| 3 | **MCP**<br>`ai-agents/advanced/mcp` | A14 | Four apps and four services. Do you really need sixteen connectors? | A tangle of custom wires is replaced by one kind of plug; then the message sequence plays as small envelopes between client and server. | MCP Connect |
| 4 | **MCP primitives**<br>`ai-agents/advanced/mcp-primitives` | A15 | Tools, resources, prompts: who decides when each one is used? | One server with three drawers, opened by three different hands: the model, the app and the user. | Primitive Sort |
| 5 | **AI Research Agent**<br>`ai-agents/advanced/research-agent` | A16 | How do you build an agent that researches a question and shows its sources? | Capstone: a question splits into parallel searches, findings become a cited report, a page with hidden instructions is treated as data only, and a person approves. | Build the Research Agent |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `GraphRun`, `HandoffRelay`, `McpPlug`, `PrimitiveTrio`, `ResearchPipeline` in `components/anim/`.

**Where numbers and results come from:** `lib/agents/` with `data/topics/ai-agents/` (tool results, stop reasons, dates, token estimates). Compute them; don't copy them by eye or make them up.

## Notes for this phase
- LangGraph, the OpenAI Agents SDK and MCP change quickly. Check the lesson's facts against the official docs before scripting, name concepts rather than exact API calls, and show Simplified on screen.

## Tasks
1. **Outline** all 5 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: a node graph with a travelling dot, message envelopes. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.

## Acceptance criteria
- 5 folders in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-agents\advanced\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to the lowest video phase that is not started.
