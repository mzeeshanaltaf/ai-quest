# Phase 51: Publish videos: AI Application Engineering Advanced, and AI Evaluation & Security Beginner and Intermediate

**Goal:** upload **16 videos** to YouTube as public, and show each one in its AI Quest lesson. They are the 5 AI Application Engineering Advanced videos, and the 11 videos of AI Evaluation & Security Beginner and Intermediate.

**When:** after Phase 50, and after the API quota has reset since the last batch (1:00 PM in Pakistan, or 12:00 noon while US daylight saving time applies). The upload needs about 8,000 of the day's 10,000 quota units.

## Read first
- [publishing-videos.md](publishing-videos.md): the steps, the limits and what to do when an upload stops. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already linked.
- [status.md](../../status.md): the handoff notes of Phase 47 (the player and `link-videos.mjs`) and Phase 50 (videos left over, limits met), and the "Lesson videos" list under Known issues.

## Videos
In upload order, which is also the order in the playlists. `youtube-batch.mjs 16 --list` shows the same list, unless an earlier batch left some behind.

| # | Lesson | Folder and lesson ID | Title on YouTube | Length |
|---|---|---|---|---|
| 1 | Multi-tenancy | `ai-app-engineering/advanced/multi-tenancy` | Multi-Tenancy for AI SaaS: One Missing Filter | 3:32 |
| 2 | Model routing | `ai-app-engineering/advanced/model-routing` | Model Routing: Cut LLM Costs With the Right Model | 3:28 |
| 3 | LLM gateways | `ai-app-engineering/advanced/llm-gateways` | What Is an LLM Gateway? One Door to Every Model | 3:18 |
| 4 | Cost optimization | `ai-app-engineering/advanced/cost-optimization` | LLM Cost Optimization: Why Did the Bill Double? | 3:21 |
| 5 | Production AI SaaS | `ai-app-engineering/advanced/production-saas` | Production AI SaaS: The Whole Stack on Launch Day | 3:13 |
| 6 | Test datasets | `ai-eval-security/beginner/test-datasets` | How to Test an AI App: Build a Test Dataset | 3:41 |
| 7 | LLM-as-a-judge | `ai-eval-security/beginner/llm-as-a-judge` | LLM as a Judge: Can AI Grade AI? | 3:32 |
| 8 | Prompt injection | `ai-eval-security/beginner/prompt-injection` | What Is Prompt Injection? Protect Your App by Design | 3:24 |
| 9 | Jailbreaks | `ai-eval-security/beginner/jailbreaks` | AI Jailbreaks Explained: Test Your App Before Others Do | 3:07 |
| 10 | Input & output guardrails | `ai-eval-security/beginner/guardrails` | AI Guardrails: Too Strict or Too Relaxed? | 3:37 |
| 11 | Hallucination testing | `ai-eval-security/intermediate/hallucination-testing` | Hallucination Testing: Check Every Claim an AI Makes | 3:20 |
| 12 | RAG evaluation | `ai-eval-security/intermediate/rag-evaluation` | RAG Evaluation: Blame the Search or the Model? | 3:27 |
| 13 | Indirect prompt injection | `ai-eval-security/intermediate/indirect-prompt-injection` | Indirect Prompt Injection: Orders Hidden in a Document | 3:34 |
| 14 | Sensitive data leakage | `ai-eval-security/intermediate/sensitive-data-leakage` | AI Data Leakage: What Goes In Can Come Out | 3:16 |
| 15 | Authorization for AI | `ai-eval-security/intermediate/authorization` | AI Assistant Permissions: Whose Keys Does It Use? | 3:09 |
| 16 | Tenant isolation | `ai-eval-security/intermediate/tenant-isolation` | Tenant Isolation: Prove That No Customer Data Leaks | 3:04 |

## Facts to check before the upload
- **`multi-tenancy`:** a table's owner normally skips row-level security, against the PostgreSQL docs.
- **`llm-gateways`:** an `OpenAI(...)` client still accepts a changed base address, against the official OpenAI Python library.
- **`production-saas`** names Next.js, FastAPI, PostgreSQL, pgvector and Redis.
- **`cost-optimization`:** providers still offer a discount for a repeated prompt start, and cheaper batch processing for work that can wait.

If something is wrong, ask the owner before uploading that video.

## Notes for this phase
- The AI Evaluation & Security playlist is new. It is created with its first video, as public.
- `prompt-injection`, `jailbreaks` and `indirect-prompt-injection` explain attacks in order to defend against them. If YouTube restricts one, don't upload it again: tell the owner, who can appeal in YouTube Studio.
- After this phase, AI Application Engineering is complete on YouTube and in the app.

## Tasks
1. **Check** the list, the texts and the facts (steps 1 to 3 of the guide).
2. **Upload** with `node videos/_ai-quest/youtube-batch.mjs 16 --public`, from `C:\Users\Zeeshan\.explainroo`.
3. **Link** with `node videos/_ai-quest/link-videos.mjs`.
4. **Check in the app:** one new lesson of each level in this batch, on desktop and at 375px.
5. **Push and check the live site**, as the guide describes.

## Acceptance criteria
- All 16 videos meet the criteria in the guide, or are listed as carry-overs with the reason.
- The checks above are recorded in the handoff notes, with their date.

## End of session
Run `/end-phase`, and record what the guide asks for. Set **Next up** in `status.md` to Phase 52.
