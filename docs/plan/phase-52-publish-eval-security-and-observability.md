# Phase 52: Publish videos: AI Evaluation & Security Advanced, and AI Observability

**Goal:** upload **18 videos** to YouTube as public, and show each one in its AI Quest lesson. They are the 6 AI Evaluation & Security Advanced videos, and all 12 AI Observability videos. They are the last ones.

**When:** after Phase 51, and after the API quota has reset since the last batch (1:00 PM in Pakistan, or 12:00 noon while US daylight saving time applies). The upload needs about 9,000 of the day's 10,000 quota units.

## Read first
- [publishing-videos.md](publishing-videos.md): the steps, the limits and what to do when an upload stops. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already linked.
- [status.md](../../status.md): the handoff notes of Phase 47 (the player and `link-videos.mjs`) and Phase 51 (videos left over, limits met), and the "Lesson videos" list under Known issues.

## Videos
In upload order, which is also the order in the playlists. `youtube-batch.mjs 18 --list` shows the same list, unless an earlier batch left some behind.

| # | Lesson | Folder and lesson ID | Title on YouTube | Length |
|---|---|---|---|---|
| 1 | Agent task success | `ai-eval-security/advanced/agent-task-success` | AI Agent Evaluation: Did It Really Do the Job? | 3:22 |
| 2 | Tool-call accuracy | `ai-eval-security/advanced/tool-call-accuracy` | Tool Call Accuracy: Right Tool, Right Values? | 3:03 |
| 3 | Trajectory evaluation | `ai-eval-security/advanced/trajectory-evaluation` | Trajectory Evaluation: Judge the AI Agent's Path | 3:12 |
| 4 | Tool abuse | `ai-eval-security/advanced/tool-abuse` | AI Agent Tool Abuse: One Review, 40 Vouchers | 3:06 |
| 5 | Least privilege | `ai-eval-security/advanced/least-privilege` | Least Privilege for AI Agents: Shrink the Blast Radius | 3:09 |
| 6 | Regression testing | `ai-eval-security/advanced/regression-testing` | AI Regression Testing: Higher Score, Still Blocked | 3:13 |
| 7 | Traces & spans | `ai-observability/beginner/traces-and-spans` | Traces and Spans Explained: Where Did 9 Seconds Go? | 3:07 |
| 8 | LLM & tool call tracing | `ai-observability/beginner/llm-tool-call-tracing` | How to Trace AI Agents: Find the First Wrong Step | 2:54 |
| 9 | Retrieval tracing | `ai-observability/beginner/retrieval-tracing` | RAG Tracing: A True Sentence, the Wrong Answer | 3:04 |
| 10 | Error & request logs | `ai-observability/beginner/error-request-logs` | Structured Logging for AI Apps: Find 1 Line in 6,000 | 2:56 |
| 11 | Latency | `ai-observability/intermediate/latency` | LLM Latency and p95: Why the Average Lies | 3:14 |
| 12 | Token usage & cost | `ai-observability/intermediate/token-usage-cost` | Track LLM Token Costs: Who Doubled the Bill? | 3:03 |
| 13 | Success & failure rates | `ai-observability/intermediate/success-failure-rates` | Silent AI Failures: When 200 OK Is Not OK | 3:10 |
| 14 | OpenTelemetry | `ai-observability/intermediate/opentelemetry` | What Is OpenTelemetry? One Standard for All Your Data | 3:07 |
| 15 | GenAI semantic conventions | `ai-observability/advanced/genai-semantic-conventions` | OpenTelemetry GenAI Semantic Conventions Made Simple | 3:19 |
| 16 | Tool logs | `ai-observability/advanced/tool-logs` | AI Agent Tool Logs: Replay What Your Agent Did | 3:05 |
| 17 | Audit logs | `ai-observability/advanced/audit-logs` | Audit Logs for AI: Who Did What, and Can You Prove It? | 2:59 |
| 18 | From black box to full visibility | `ai-observability/advanced/full-visibility` | AI Observability: From Black Box to Full Visibility | 3:34 |

## Facts to check before the upload
- **`genai-semantic-conventions`:** the four official `gen_ai` names and the one rename, shown from release v0.1.0, against the official OpenTelemetry pages. These conventions are still in development, so this is the most likely one to be out of date.
- **`full-visibility`** names LangSmith, Langfuse and Arize Phoenix. Check that the products still exist under these names.
- **`opentelemetry`:** what the Collector does, and tail sampling, against the official docs.
- **`token-usage-cost`:** thinking tokens are still billed as output.

If something is wrong, ask the owner before uploading that video.

## Notes for this phase
- The AI Observability playlist is new. It is created with its first video, as public.
- `tool-abuse` explains an attack in order to defend against it. If YouTube restricts it, don't upload it again: tell the owner, who can appeal in YouTube Studio.

## Tasks
1. **Check** the list, the texts and the facts (steps 1 to 3 of the guide).
2. **Upload** with `node videos/_ai-quest/youtube-batch.mjs 18 --public`, from `C:\Users\Zeeshan\.explainroo`.
3. **Link** with `node videos/_ai-quest/link-videos.mjs`.
4. **Check in the app:** one new lesson of each level in this batch, on desktop and at 375px.
5. **Push and check the live site**, as the guide describes.
6. **Closing tasks for the whole series:**
   - Check that all 102 rows of the tracker say Linked, and that `data/videos.ts` has 102 entries.
   - Check that each of the seven playlists holds all its videos in lesson order.
   - If videos are left over, add a phase for them to the plan, `CLAUDE.md` and `status.md`.
   - Set **Next up** in `status.md` to the open follow-ups outside the video phases.

## Acceptance criteria
- All 18 videos meet the criteria in the guide, or are listed as carry-overs with the reason.
- The checks above are recorded in the handoff notes, with their date.
- All 102 lessons show their video, apart from any that the owner chose to hold back.

## End of session
Run `/end-phase`, and record what the guide asks for.
