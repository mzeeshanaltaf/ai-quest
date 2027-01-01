# Phase 49: Publish videos: the rest of RAG, and AI Agents Beginner and Intermediate

**Goal:** upload **18 videos** to YouTube as public, and show each one in its AI Quest lesson. They are the last 7 RAG videos, and the 11 videos of AI Agents Beginner and Intermediate.

**When:** after Phase 48, and after the API quota has reset since the last batch (1:00 PM in Pakistan, or 12:00 noon while US daylight saving time applies). The upload needs about 9,000 of the day's 10,000 quota units.

## Read first
- [publishing-videos.md](publishing-videos.md): the steps, the limits and what to do when an upload stops. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already linked.
- [status.md](../../status.md): the handoff notes of Phase 47 (the player and `link-videos.mjs`) and Phase 48 (videos left over, limits met), and the "Lesson videos" list under Known issues.

## Videos
In upload order, which is also the order in the playlists. `youtube-batch.mjs 18 --list` shows the same list, unless an earlier batch left some behind.

| # | Lesson | Folder and lesson ID | Title on YouTube | Length |
|---|---|---|---|---|
| 1 | Vector search at scale | `rag/intermediate/vector-search` | How Vector Search Scales to Millions of Chunks | 2:57 |
| 2 | Metadata filtering | `rag/intermediate/metadata-filtering` | Metadata Filtering in RAG: Keep Private Data Out | 2:52 |
| 3 | Hybrid search | `rag/advanced/hybrid-search` | Hybrid Search for RAG: Keyword Plus Vector Search | 3:10 |
| 4 | Reranking | `rag/advanced/reranking` | Reranking in RAG: Move the Right Answer to the Top | 3:02 |
| 5 | Citations | `rag/advanced/citations` | AI Citations: Do the Sources Back the Answer? | 2:58 |
| 6 | Retrieval evaluation | `rag/advanced/retrieval-evaluation` | RAG Retrieval Evaluation: Is Your Search Really Better? | 3:09 |
| 7 | Company Knowledge Assistant | `rag/advanced/knowledge-assistant` | Build a Company Knowledge Assistant: The Whole RAG System | 3:15 |
| 8 | Tool calling | `ai-agents/beginner/tool-calling` | What Is Tool Calling? How AI Gets Things Done | 2:54 |
| 9 | Function calling | `ai-agents/beginner/function-calling` | Function Calling Explained: What Is Really Sent | 2:47 |
| 10 | Agent loops | `ai-agents/beginner/agent-loops` | What Is an Agent Loop? From One Call to an AI Agent | 2:46 |
| 11 | ReAct | `ai-agents/beginner/react` | ReAct Agents Explained: Think, Act, Observe | 2:45 |
| 12 | State | `ai-agents/beginner/state` | AI Agent State: What If It Crashes Mid-Refund? | 2:36 |
| 13 | Planning | `ai-agents/intermediate/planning` | How AI Agents Plan, and What to Do When Plans Fail | 2:53 |
| 14 | Memory | `ai-agents/intermediate/memory` | AI Agent Memory: Short-Term, Long-Term, What to Keep | 2:41 |
| 15 | Workflow patterns | `ai-agents/intermediate/workflow-patterns` | Do You Need an AI Agent? 5 Workflow Patterns | 2:46 |
| 16 | Routing | `ai-agents/intermediate/routing` | LLM Routing: Send Each Request Down the Right Path | 2:53 |
| 17 | Retries | `ai-agents/intermediate/retries` | AI Agent Retries: Try Again Without Doing It Twice | 2:58 |
| 18 | Human approval | `ai-agents/intermediate/human-approval` | Human in the Loop: Which AI Actions Should Wait? | 2:42 |

## Facts to check before the upload
- No video in this batch names a tool that changes quickly. Compare each `facts.md` with the current `data/facts.ts` and the lesson.
- `function-calling` shows a simplified message format and says so on screen. Check that the order of a tool call and its result still matches the providers' docs.

If something is wrong, ask the owner before uploading that video.

## Notes for this phase
- The AI Agents playlist is new. It is created with the first AI Agents video, as public.
- After this phase, RAG is complete on YouTube and in the app.

## Tasks
1. **Check** the list, the texts and the facts (steps 1 to 3 of the guide).
2. **Upload** with `node videos/_ai-quest/youtube-batch.mjs 18 --public`, from `C:\Users\Zeeshan\.explainroo`.
3. **Link** with `node videos/_ai-quest/link-videos.mjs`.
4. **Check in the app:** one new lesson of each level in this batch, on desktop and at 375px.
5. **Push and check the live site**, as the guide describes.

## Acceptance criteria
- All 18 videos meet the criteria in the guide, or are listed as carry-overs with the reason.
- The checks above are recorded in the handoff notes, with their date.

## End of session
Run `/end-phase`, and record what the guide asks for. Set **Next up** in `status.md` to Phase 50.
