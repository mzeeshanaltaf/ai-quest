# Phase 50: Publish videos: AI Agents Advanced, and AI Application Engineering Beginner and Intermediate

**Goal:** upload **15 videos** to YouTube as public, and show each one in its AI Quest lesson. They are the 5 AI Agents Advanced videos, and the 10 videos of AI Application Engineering Beginner and Intermediate.

**When:** after Phase 49, and after the API quota has reset since the last batch (1:00 PM in Pakistan, or 12:00 noon while US daylight saving time applies). The upload needs about 7,500 of the day's 10,000 quota units.

## Read first
- [publishing-videos.md](publishing-videos.md): the steps, the limits and what to do when an upload stops. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already linked.
- [status.md](../../status.md): the handoff notes of Phase 47 (the player and `link-videos.mjs`) and Phase 49 (videos left over, limits met), and the "Lesson videos" list under Known issues.

## Videos
In upload order, which is also the order in the playlists. `youtube-batch.mjs 15 --list` shows the same list, unless an earlier batch left some behind.

| # | Lesson | Folder and lesson ID | Title on YouTube | Length |
|---|---|---|---|---|
| 1 | LangGraph | `ai-agents/advanced/langgraph` | What Is LangGraph? Draw Your AI Agent as a Graph | 3:03 |
| 2 | OpenAI Agents SDK | `ai-agents/advanced/openai-agents-sdk` | OpenAI Agents SDK: Build a Team of AI Agents | 2:46 |
| 3 | MCP | `ai-agents/advanced/mcp` | What Is MCP? One Plug for Every AI App | 2:48 |
| 4 | MCP primitives | `ai-agents/advanced/mcp-primitives` | MCP Tools, Resources and Prompts: Who Decides? | 2:50 |
| 5 | AI Research Agent | `ai-agents/advanced/research-agent` | Build an AI Research Agent That Shows Its Sources | 2:54 |
| 6 | API design | `ai-app-engineering/beginner/api-design` | AI API Design: What Sits Between Your App and the Model | 3:14 |
| 7 | Streaming responses | `ai-app-engineering/beginner/streaming-responses` | Streaming LLM Responses: Why One Chat Feels Faster | 3:10 |
| 8 | Error handling | `ai-app-engineering/beginner/error-handling` | AI Error Handling: When the Model Provider Is Down | 2:54 |
| 9 | Authentication | `ai-app-engineering/beginner/authentication` | Authentication for AI Apps: Who Is Calling Your API? | 3:00 |
| 10 | Authorization | `ai-app-engineering/beginner/authorization` | Authorization for AI Apps: What May This User Do? | 2:59 |
| 11 | Async processing | `ai-app-engineering/intermediate/async-processing` | Async for AI Apps: Why an Idle Server Is Full | 3:18 |
| 12 | Background jobs | `ai-app-engineering/intermediate/background-jobs` | Background Jobs for AI: Accepted, Not Done Yet | 3:05 |
| 13 | Caching | `ai-app-engineering/intermediate/caching` | Caching LLM Answers: Answer Once, Reuse Often | 3:03 |
| 14 | Semantic caching | `ai-app-engineering/intermediate/semantic-caching` | Semantic Caching: Same Question, Other Words | 3:00 |
| 15 | Rate limiting | `ai-app-engineering/intermediate/rate-limiting` | Rate Limiting AI Apps: The Token Bucket Explained | 3:04 |

## Facts to check before the upload
- **`langgraph`:** nodes, edges, the shared state, saving after every node, and interrupts, against the official LangGraph docs.
- **`openai-agents-sdk`:** the runner, handoffs, agents as tools and guardrails, against the official SDK docs. Also check that the SDK still has this name.
- **`mcp`:** the method names `tools/list` and `tools/call`, the host, client and server roles, and the local and remote transports, against the current MCP specification.
- **`mcp-primitives`:** who controls tools, resources and prompts, and that tool annotations are only hints, against the same specification.
- `caching` names Redis as an example of a shared store.

If something is wrong, ask the owner before uploading that video.

## Notes for this phase
- This batch has the most facts that change quickly, which is why it has only 15 videos. Do the checks before the upload starts.
- The AI Application Engineering playlist is new. It is created with its first video, as public.
- After this phase, AI Agents is complete on YouTube and in the app.

## Tasks
1. **Check** the list, the texts and the facts (steps 1 to 3 of the guide).
2. **Upload** with `node videos/_ai-quest/youtube-batch.mjs 15 --public`, from `C:\Users\Zeeshan\.explainroo`.
3. **Link** with `node videos/_ai-quest/link-videos.mjs`.
4. **Check in the app:** one new lesson of each level in this batch, on desktop and at 375px.
5. **Push and check the live site**, as the guide describes.

## Acceptance criteria
- All 15 videos meet the criteria in the guide, or are listed as carry-overs with the reason.
- The checks above are recorded in the handoff notes, with their date.

## End of session
Run `/end-phase`, and record what the guide asks for. Set **Next up** in `status.md` to Phase 51.
