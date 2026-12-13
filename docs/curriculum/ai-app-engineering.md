# AI Application Engineering: curriculum spec

Content source of truth for Phases 15–17. Each lesson block below gives:
- the lesson ID and slug, and the `roadmapTopics` chips for the manifest,
- the Pathfinder **roadmap bite** (verbatim, from `data/roadmap.ts`, phase `dev-app-factory`, about lines 679–738),
- the **core explanation** (the lesson's "Explain" step expands on it),
- the points to cover,
- the **animation**,
- the **game** (ID, mechanics, scoring, data),
- ideas for the **checks**,
- the **key terms**.

Lesson anatomy and contracts are in [CLAUDE.md](../../CLAUDE.md). The format follows [ai-agents.md](ai-agents.md). Write in plain words for developers new to AI who have done the four earlier topics, or know their basics. Most learners will have built a web app before, so web basics (HTTP, JSON, status codes) get a one-line reminder, not a lesson; the teaching is about what changes when the work inside is a slow, costly, sometimes wrong model call. Each lesson takes about 6–10 minutes and has 8–12 steps.

## Topic hub copy
- **Title:** AI Application Engineering. **Pathfinder island:** App Factory (`dev-app-factory`). **Suggested duration:** ~1 month.
- **Summary (verbatim from Pathfinder):** "Turn AI features into a real product: fast, reliable, secure and ready for many users."
- **Tools named by the roadmap:** none as a tools list. The project pipeline names the stack: Next.js, FastAPI, PostgreSQL, pgvector and Redis. Lesson code follows it: FastAPI (Python) first, Next.js route handlers in one-line notes, SQL for PostgreSQL, Redis commands.
- **Diagram named by the roadmap:** none.
- **Anti-patterns named by the roadmap:** none. The mentor lines carry the advice: "Stream responses so users see answers right away." (B2), "Move slow work to background jobs, and cache what you can." (I7, I8), "Route easy requests to small models, and put an LLM gateway in front of your providers." (A12, A13), "Authentication, authorization and multi-tenancy keep customers safe and separate." (B4, B5, A11).
- **Project named by the roadmap:** Production AI SaaS, pipeline `Next.js → FastAPI → AI Orchestration → LLM → PostgreSQL → pgvector → Redis`, mentor line "Build a production AI SaaS: Next.js, FastAPI, orchestration, an LLM, PostgreSQL with pgvector, and Redis." It is the capstone (A15).
- **Level taglines:**
  - Beginner: "How do I put an AI feature behind a real API?"
  - Intermediate: "How do I keep it fast and affordable under load?"
  - Advanced: "How do I run it for many customers and many models?"

## Lesson map
| # | Level | Slug | Title | roadmapTopics | Animation | GameId |
|---|---|---|---|---|---|---|
| 1 | beginner | `api-design` | API design | API design | EndpointBlueprint | `contract-check` |
| 2 | beginner | `streaming-responses` | Streaming responses | streaming responses | StreamRace | `stream-stitcher` |
| 3 | beginner | `error-handling` | Error handling | error handling | FallbackLadder | `fail-gracefully` |
| 4 | beginner | `authentication` | Authentication | authentication | BadgeCheckpoint | `badge-check` |
| 5 | beginner | `authorization` | Authorization | authorization | PermissionGate | `who-can` |
| 6 | intermediate | `async-processing` | Async processing | async processing | EventLoopJuggle | `concurrency-lab` |
| 7 | intermediate | `background-jobs` | Background jobs | background jobs | JobConveyor | `job-board` |
| 8 | intermediate | `caching` | Caching | caching | CacheShelf | `cache-key` |
| 9 | intermediate | `semantic-caching` | Semantic caching | semantic caching | MeaningMatch | `close-enough` |
| 10 | intermediate | `rate-limiting` | Rate limiting | rate limiting | TokenBucket | `limit-setter` |
| 11 | advanced | `multi-tenancy` | Multi-tenancy | multi-tenancy | TenantTower | `tenant-guard` |
| 12 | advanced | `model-routing` | Model routing | model routing | ModelSwitchyard | `route-planner` |
| 13 | advanced | `llm-gateways` | LLM gateways | LLM gateways | GatewayHub | `gateway-config` |
| 14 | advanced | `cost-optimization` | Cost optimization | cost optimization | CostWaterfall | `budget-cutter` |
| 15 | advanced | `production-saas` | Production AI SaaS (capstone) | Production AI SaaS | SaasStack | `launch-day` |

**Why 15 lessons, and why this order:** the roadmap has 14 subtopics and a project. Each subtopic gets a lesson and the project is the capstone, as in RAG and AI Agents. The levels are 5, 5 and 5. The roadmap's groups are reordered so that each level ends with something that works:
- **Beginner** builds the smallest production endpoint: its contract, a streamed reply, failures handled, and the checks for who is calling and what they may do. **API design** and **error handling** move up from the roadmap's last group (Robust APIs) to open the topic, because every later lesson changes an endpoint. **Streaming** moves up from Speed & scale because it is the first thing a user notices.
- **Intermediate** is the rest of Speed & scale (async processing, background jobs, caching, semantic caching) plus **rate limiting**, which moves over from Users & access because it is a load control: it protects the service and the bill under real traffic.
- **Advanced** opens with **multi-tenancy** (moved from Users & access), because the model layer that follows is configured, limited and billed per tenant: model routing, LLM gateways and cost optimization. The capstone assembles everything.

**Overlap with earlier topics:** LLM Fundamentals I6 (inference, time to first token, streaming) and I11 (API keys on the server, stateless APIs, usage) are refreshers here; B2 teaches how to build streaming, not what it is. AI Agents I8 previews event-driven work and I10 teaches retries, backoff and idempotency keys in full; B3 and I7 link to I10 instead of re-teaching it, and the engine reuses its `retry.ts`. AI Agents I9 routes a request to a path; A12 routes it to a model, for cost and availability. RAG I10 teaches permission filters in retrieval; B5 and A11 generalise them to every read. LLM Fundamentals A15 teaches choosing a model; A12 automates the choice per request.

**Overlap with later topics:** AI Evaluation & Security also lists authorization and tenant isolation (under guardrails and access). This topic **builds** the mechanisms; that topic **attacks and tests** them (prompt injection, tool abuse, data leakage). AI Observability covers logs, traces and cost dashboards in depth; A13's gateway log and A14's cost-per-tenant table are its first taste. Lessons name these later topics in one line where they meet.

## The running example: Acme Assist
**Acme Outdoor** comes back a fourth time. Its support assistant (Prompt Engineering), knowledge assistant (RAG) and ops agent (AI Agents) worked so well that Acme turns them into a product: **Acme Assist**, a support-assistant SaaS that other small shops sign up for. That is what makes this topic's problems real: many tenants, plans, limits, a monthly model bill, and an API other people's code calls.

The product, its traffic and its data live in shared files; never restate them by hand:
- `data/scenarios/acme.ts`: the shop facts (from Phase 9).
- `data/topics/ai-app-engineering/product.ts`: Acme Assist itself: the tenants, users, roles, plans, endpoints and their JSON Schemas, and a **fixed "now"** (proposal: 2026-11-20T10:00:00Z, the same day as AI Agents' "today"), so token expiry and day counts never depend on the real clock.
- `data/topics/ai-app-engineering/traffic.ts`: seeded traffic profiles, request logs, the model eval set and the launch-day incidents.
- `data/topics/ai-app-engineering/cacheQuestions.ts`: the questions for semantic caching, with toy vectors in the RAG embedding's dimensions.

**Tenants** (all fictional; no brand names except Acme's own; users are IDs such as `u-101`, never names):

| Tenant | Plan | Teaches |
|---|---|---|
| `t-acme`: Acme Outdoor, the first customer | Pro | the default tenant for most examples |
| `t-bikes`: a small bike shop | Free | tight limits; the Free-plan script in the rate-limit and launch games |
| `t-books`: a bookshop | Pro | a second tenant whose data must never reach Acme's users, and vice versa (B5, I8, I9, A11) |
| `t-gear`: a large outdoor retailer | Enterprise | data must stay in the EU; its own model policy and budget (A11–A13) |

**Plans** (proposal; Phase 15 fixes the numbers, all Illustrative): Free (requests per minute, tokens per day and a monthly spend cap, all low), Pro (higher), Enterprise (custom, with an EU-only model rule).

**Roles** per tenant: `viewer` (reads conversations), `agent` (drafts and sends replies), `admin` (settings, documents, usage and billing).

**Endpoints** of the Acme Assist API, version 1 (each with a request and response JSON Schema in the subset `lib/jsonSchema.ts` supports):
`POST /v1/replies` (draft a reply to a customer message; `stream: true` streams it), `POST /v1/documents` (upload a document to the knowledge base; returns `202` and a job ID), `GET /v1/jobs/{job_id}`, `GET /v1/conversations/{conversation_id}`, `GET /v1/usage` (admins: tokens and cost this month), `PATCH /v1/settings` (admins).

**The simulated provider:** two fictional providers ("Provider A" and "Provider B"), each with a small and a large model. Latency follows LLM Fundamentals I6's timing model (prefill much faster than decode); prices come from `FACTS.examplePrice` and `FACTS.modelTiers`; each provider has its own concurrency and rate limit and fails on a fixed schedule. Everything about it is labelled Illustrative.

Use "Acme" only, as in the earlier topics. No real-sounding brands, people or products.

## The product engine (`lib/appeng/`)
Most of this topic's ideas are **mechanisms**: a parser, a permission check, a rate limiter, a cache key, a tenant filter, a fallback chain. Those run for real on simulated traffic. Every status code, verdict, hit rate, latency percentile, rejected request, leaked row and cost a learner sees comes from code, never from a hand-written answer. Tests assert that every authored expectation ("this setting meets all three targets", "this key leaks across tenants") equals what the engine computes.

**What is authored, and labelled so:** the traffic (arrival times, question mix), the provider's latency and failure schedule, prices, and which model answers each eval request acceptably (A12). Everything that shows them carries the Illustrative tag: "Simulated traffic and a simulated model provider. The mechanisms (parsing, checks, limiters, caches, filters) run for real."

| Module | What it does | Phase |
|---|---|---|
| `types.ts` | `Tenant`, `User`, `Plan`, `ApiRequest`, `ApiResponse`, `Verdict`, `SimResult` | 15 |
| `lib/latency.ts` (shared) | LLM Fundamentals I6's timing model (prefill and decode rates, time to first token, total time), moved out of `components/games/latency-race/model.ts`; Latency Race then imports it from here | 15 |
| `api.ts` | the request pipeline in a fixed order (authenticate → authorize → validate → limits → handler) with the status code each stage returns; schema checks with `lib/jsonSchema.ts`; a breaking-change detector that compares two versions of a schema | 15 |
| `sse.ts` | a real server-sent events encoder and an incremental parser that buffers partial lines; splits a byte stream into network chunks at given offsets; cancellation that stops the simulated upstream call and its token meter | 15 |
| `errors.ts` | an error taxonomy (whose fault, retryable or not), the action for each (retry, fall back, re-ask, reject, degrade, alert), the client error body (code, message, request ID, retry-after) with no internal details, and a fallback chain runner that uses `lib/agents/retry.ts` policies | 15 |
| `auth.ts` | tokens with a header, claims and a **toy signature** (labelled "Toy signature for teaching: real tokens are signed by a library"); expiry against the fixed "now"; an allowlist of algorithms; sessions with revocation; API keys stored as toy hashes with a visible prefix | 15 |
| `authz.ts` | a policy engine: roles → permissions, ownership, tenant match, deny by default; picks 401, 403 or 404; checks an agent's tool call against the permissions of the user it acts for | 15 |
| `sim.ts` | a discrete-event simulator on a simulated clock: seeded arrivals, sync workers or async with a concurrency cap, the simulated provider with its limits and failures; reports p50 and p95 latency, throughput, queue time and provider 429s | 16 |
| `jobs.ts` | a job queue with workers, a visibility timeout (a crashed worker's job returns to the queue), retries with backoff from `lib/agents/retry.ts`, max attempts, a dead-letter queue, idempotent or non-idempotent writes, and job status for polling | 16 |
| `cache.ts` | cache keys built from chosen fields, TTL, an LRU size limit and version-based invalidation; replays a request log and reports hit rate, time and money saved, stale answers, and answers served across tenants or users | 16 |
| `semanticCache.ts` | embeds questions with `lib/rag/toyEmbed.ts`, finds the nearest stored question by cosine (`lib/rag/vectors.ts`), applies a threshold, a tenant scope and bypass rules; counts correct hits and false hits from labels | 16 |
| `ratelimit.ts` | fixed window, sliding window and token bucket limiters keyed by user, API key or tenant; request limits and LLM-token limits; 429 responses with Retry-After and limit headers; replays a day of traffic | 16 |
| `tenancy.ts` | a small in-memory multi-tenant database. Queries are small query objects rendered to SQL text with `toSql()`, so the text shown can't disagree with what runs; run with row-level security on or off; a leak checker reports rows from other tenants | 17 |
| `modelRouter.ts` | rule routing, a scripted difficulty classifier (stored labels), a cascade (small model first, escalate when the answer fails validation), provider fallback and per-tenant policies; quality, cost and latency over the eval set | 17 |
| `gateway.ts` | a gateway configuration (keys, routing, retries, fallback order, per-tenant budgets and limits, caching) applied to every call, with a usage log (tenant, model, tokens, cost, latency, outcome); replays an incident day | 17 |
| `cost.ts` | cost per request from token segments (system prompt, history, retrieved chunks, output) and prices; the cost levers and how they interact; cost per tenant and per plan against revenue | 17 |
| `launch.ts` | the capstone: turns the learner's stage picks into a configuration and runs launch day through the other modules | 17 |

**Fixed time and seeds.** The fixed "now" and the simulated clock are the only clocks. Simulated randomness (arrivals, jitter, failure schedules) uses fixed seeds, so the same setting always gives the same result and tests can prove the targets. Nothing reads `Date.now()`.

**Bundle:** the product data, traffic and engine are imported only by games, animations and reviews (all lazy), never by the topic manifest.

## General game rules
Everything in [llm-fundamentals.md](llm-fundamentals.md#general-game-rules), [prompt-engineering.md](prompt-engineering.md#general-game-rules), [rag.md](rag.md#general-game-rules) and [ai-agents.md](ai-agents.md#general-game-rules) still holds: 1–3 minutes, score/max, feedback after every answer, the Illustrative tag, no free-text grading, canned model text that reads like the real thing. AI Application Engineering adds:
- **The traffic is simulated; the mechanisms are real.** The learner usually plays the developer: picks a verdict, builds a key, sets a limit or wires a configuration, and the engine runs it.
- **Show what moved the number.** When a setting misses a target, show the metric together with the requests that caused it: the leaked row and whose it was, the stale answer, the burst of 429s, the request that waited longest.
- **Secure by default.** No game rewards a provider key in the browser, a tenant or user ID taken from the request body, a permission decided by the model, or a cache shared across tenants.
- **Targets, not perfection.** Tuning rounds have two or three targets that pull against each other (speed against cost, hit rate against wrong answers), and tests prove at least one setting meets them all.
- **Code samples:** Python (FastAPI) first, at most 15 lines, with a one-line note for a Next.js route handler where it differs; SQL for PostgreSQL and pgvector; Redis commands. Provider field names, event names, header names and library names come from `data/facts.ts`, never hard-coded in a lesson. HTTP status codes and standards (SSE, JWT, 429 and Retry-After) are stable and may be written directly.
- **Refreshers:** link in one line instead of re-teaching: LLM Fundamentals I6 (inference, time to first token), I11 (APIs, keys on the server, usage), A15 (model selection); Prompt Engineering B4 (prompt caching), I6 (JSON Schema), I8 (validation), A9 (context engineering), A10 (evaluation sets), A11 (business logic in code); RAG B3–B4 (embeddings, similarity), I8 (vector databases, pgvector), I10 (permission filters); AI Agents I8 (workflow shapes, event-driven), I9 (routing), I10 (retries, backoff, idempotency keys), I11 (human approval).
- **Name tools as examples, not recommendations.** Auth services, job queues, gateways and caches change quickly; lessons say "for example" and read lists from `data/facts.ts`.

---

# Beginner: "How do I put an AI feature behind a real API?"

## B1. API design: `ai-app-engineering/beginner/api-design`
**Roadmap bite:** "Clear, versioned endpoints with well-defined request and response shapes for your AI features."

**Explain:** The browser should never call a model provider directly: your API key would be visible to anyone, and so would your prompts and your bill (LLM Fundamentals I11). Your own API sits in between. The frontend calls an endpoint such as `POST /v1/replies`; your server checks who is calling, builds the prompt, calls the model, checks the output and returns a response with a **defined shape**, not raw model text. Design that endpoint like any other API: clear names, a request schema and a response schema, a consistent error format, and a version in the path so you can change things later without breaking the apps that already call you. The client sends *what the user wants*; the server decides *how*: the prompt, the model and the limits stay on the server.

**Analogy:** a restaurant counter. Customers order from a menu with fixed choices; they don't walk into the kitchen, pick the knives or set the oven. The menu is the API contract; the kitchen can change its recipes as long as the dishes on the menu stay the same.

**Cover:**
- Refresher in one line: LLM Fundamentals I11 (keys on the server).
- The request schema: what the client may send (`message`, `conversation_id`, `stream`), with limits such as a maximum length, checked with JSON Schema (Prompt Engineering I6). What it may not send: the system prompt, a free choice of model, a price, a user or tenant ID (those come from the session, B4).
- The response schema: the reply, plus fields code needs (`reply_id`, `finish_reason`, `usage`, `citations`). Structured, so the frontend never parses prose (Prompt Engineering I5).
- One error shape for every endpoint: `code`, `message`, `request_id` (B3).
- Versioning: `/v1/` in the path. Adding an optional field is safe; renaming or removing a field, making an optional field required, or changing a type is a **breaking change** that needs `/v2/` or a deprecation period. New enum values in a response can break strict clients: document that clients must ignore values they don't know.
- AI-specific shapes: long work returns `202 Accepted` with a job ID (I7); replies can stream (B2); `POST` endpoints that cost money accept an idempotency key (AI Agents I10).
- Code (Python, ≤ 15 lines): a FastAPI endpoint with a Pydantic request and response model (Prompt Engineering I7). One-line note: the same contract in a Next.js route handler with a Zod schema.

**Animation (`EndpointBlueprint`):**
- A request card `POST /v1/replies {"message": "Where is my tent?"}` passes through the API's stations: identity (B4), permission (B5), schema check, prompt builder (a lock icon: "server only"), model call, output check, and leaves as a response card with `reply_id`, `reply`, `usage`.
- A second request with a `"system_prompt"` field bounces at the schema check with `422` and an error body naming the field.
- The stations come from `api.ts`'s pipeline order.

**Game: Contract Check (`contract-check`):**
- **Round 1, be the API:** 6 requests to `POST /v1/replies`. For each, pick the response: `200`, `401`, or `422` and the field at fault. Cases: a valid request; no `message`; a `message` over the length limit; an extra `system_prompt` field (the schema forbids extra fields); `"model": "giant-xl"`, not in the allowed list; a request with no credentials that is *also* missing `message` (`401`: identity is checked before the body). Verdicts are computed by `api.ts` with `lib/jsonSchema.ts`.
- **Round 2, safe or breaking:** 5 proposed changes to the v1 schemas, compared by the breaking-change detector: add an optional `tone` field to the request (safe); rename `reply` to `text` in the response (breaking); make `conversation_id` required (breaking); add a new endpoint (safe); change `usage.total_tokens` from integer to string (breaking).
- Score: 6 + 5. max = 11.

**Checks:**
- MCQ: why does the browser call your API instead of the model provider? (the key, the prompt and the limits stay on the server)
- True/false: "Adding an optional field to a request is a breaking change." (false)
- MCQ: which of these should the client never choose freely? (the system prompt)

**Key terms:** endpoint, request schema, response schema, API versioning, breaking change.

## B2. Streaming responses: `ai-app-engineering/beginner/streaming-responses`
**Roadmap bite:** "Sending tokens to the user as they are generated, so replies start appearing instantly."

**Explain:** A model writes its reply one token at a time (LLM Fundamentals I6). Without streaming, the user watches a spinner until the last token is done, which can take many seconds. With streaming, the first words appear after the **time to first token** and the rest flow in as they are written. The total time is the same; the wait the user feels is much shorter. To build it, ask the provider for a stream, and forward each piece to the browser as it arrives, usually as **server-sent events** (SSE): a long-lived HTTP response made of small `data:` messages. The browser appends each piece to the screen. A stream needs more care than a normal response: pieces can arrive split across network packets, errors can happen after the reply has started, and when the user leaves, your server should stop the model call so you stop paying for it.

**Cover:**
- Refresher in one line: LLM Fundamentals I6 (time to first token vs total time).
- SSE in brief: content type `text/event-stream`; each event is one or more `data:` lines ending with a blank line; optional `event:` names. Acme Assist's own events: `delta` (a piece of text), `done` (finish reason and usage), `error`.
- Providers stream with their own event names and put usage and the finish reason in the last events (`FACTS.streaming`). Your API translates them into your own events, so your frontend doesn't depend on one provider (A13).
- The client must **buffer**: a network chunk can end in the middle of an event. Parse complete lines only.
- Errors mid-stream: the `200` status is already sent, so send an `error` event; the UI shows "Reply interrupted" and a retry button.
- Cancellation: when the user stops or closes the tab, abort the upstream call. Output tokens already generated are still billed; the rest are not.
- What not to stream to code: JSON that code acts on must be complete and validated first (Prompt Engineering I8). Stream to people, validate for programs.
- Proxies can buffer a stream and undo it; a header turns that off (`FACTS.streaming`).
- Code (Python, ≤ 15 lines): a FastAPI endpoint that forwards provider deltas as SSE (`FACTS.streaming` for the response class). One-line note: in a Next.js route handler, return a `ReadableStream`.

**Animation (`StreamRace`):**
- Two chat windows answer the same question. Left, without streaming: a spinner for the whole generation, then the full reply at once. Right, with streaming: words appear after the time to first token and flow in. Timers under each show time to first token and total time (computed with `lib/latency.ts`, Illustrative).
- The user presses Stop halfway on the right: the upstream token meter stops too.
- A strip below shows the raw `data:` events arriving in uneven network chunks, one split in the middle of a line.

**Game: Stream Stitcher (`stream-stitcher`):**
- **Round 1, be the browser:** a reply arrives as raw SSE bytes in 5 network chunks, cut at awkward places (mid-line, mid-JSON, between `data:` and the blank line). After each chunk, pick what the screen should show so far from 3 options (one shows a broken half-event, one drops text). The right answer is computed by `sse.ts`'s incremental parser.
- **Round 2, stream or not:** 5 situations. A chat reply to a customer (stream); a JSON refund decision that code will act on (don't stream to code: wait, then validate); a 2,000-word product guide (stream, so the user starts reading); the user closes the tab halfway (abort the upstream call); the provider fails after half the reply was shown (send an `error` event; the UI offers a retry).
- Score: 5 + 5. max = 10.

**Checks:**
- MCQ: what does streaming improve? (the time until the user sees the first words, not the total time)
- True/false: "Once a stream has started, an error can still be sent with a 500 status." (false: the status is already sent; use an error event)
- MCQ: the user closes the tab mid-reply. What should the server do? (abort the model call)

**Key terms:** streaming, server-sent events, time to first token, chunk, cancellation.

## B3. Error handling: `ai-app-engineering/beginner/error-handling`
**Roadmap bite:** "Catching failures (timeouts, bad model output, provider outages) and responding gracefully, with fallbacks."

**Explain:** AI features fail in more ways than ordinary code. The provider can time out, be overloaded or rate-limit you; the model can return JSON that doesn't validate, stop at the token limit, or refuse; your own key can expire. Handle each kind on purpose. Put a **timeout** on every model call. Decide whose fault it is: the user's input (a `4xx`, with a message they can act on) or yours and your providers' (a `5xx`). Retry only what can succeed next time (AI Agents I10). Then **fall back**: another model or provider, a cached answer, a simpler path without AI, or a person. Return one consistent error shape with a **request ID**, never a stack trace or the provider's raw error, and log the details on the server. The goal is **graceful degradation**: when something breaks, the product does less, but it still works.

**Cover:**
- Refresher in one line: AI Agents I10 (which errors to retry, backoff, idempotency).
- Timeouts: set one on every call, shorter for interactive replies than for background work; a timeout with no retry plan is just a slower failure.
- The taxonomy: invalid input (`400`/`422`, no model call); not signed in or not allowed (`401`/`403`, B4–B5); rate-limited (`429`, I10); provider overloaded or down (retry, then fall back; `503` if all fail); bad model output (re-ask with the validation error, Prompt Engineering I8); our own configuration broken, such as a revoked provider key (don't retry; alert; `503`).
- The fallback chain: primary model → retry → fallback model or provider (A12) → cached or non-AI answer (I8) → a clear error.
- The client error body: `code`, `message` (safe to show), `request_id`, and `retry_after` when relevant. The request ID links the user's report to the server log (AI Observability).
- Never leak internals: stack traces, provider error text, prompts or key prefixes.
- Circuit breaker in one line: after many failures, stop calling a provider for a short while and go straight to the fallback.
- Code (Python, ≤ 15 lines): a model call with a timeout, one retry, a fallback model and a clean `503` body.

**Animation (`FallbackLadder`):**
- A request climbs down a ladder of rungs, each with an icon and a label: Provider A large model, timed out (clock icon) → retry, `503` overloaded → Provider B, answered. A tick, and "Answered by the fallback" under the reply.
- A second request on a bad day: every model fails, the request reaches "Help-centre answer" and returns the matching article with a note.
- A third: every rung fails; the client gets a clean error card with a request ID, while a server-log card beside it holds the full details.
- The rungs and outcomes come from `errors.ts`'s fallback chain on the provider's failure schedule.

**Game: Fail Gracefully (`fail-gracefully`):**
- **Round 1:** 6 failures. Pick the right response: retry with backoff, fall back to another model, re-ask with the validation error, reject with a `4xx` (no model call), serve a cached or non-AI answer, or stop and alert (our fault). Cases: the first call timed out (retry); Provider A returned `503` three times and the retries are used up (fall back); the model's JSON is missing a required field (re-ask); the user sent an empty message (reject: `422`); the provider says our API key is invalid (stop and alert; the client gets a `503`, not a `401`); every model is down and the question matches a help-centre article (serve it). Verdicts come from `errors.ts`'s taxonomy.
- **Round 2:** 3 failures, each with 3 candidate error bodies for the client. Pick the right one: one leaks a stack trace and the provider's message, one says only "Error", one has a code, a safe message, the request ID and `retry_after`.
- Score: 6 + 3. max = 9.

**Checks:**
- MCQ: the provider rejects your API key. What status should *your* user see? (`503`: the fault is ours, not theirs)
- True/false: "Showing the provider's raw error message helps users fix the problem." (false)
- MCQ: what is a request ID for? (to match a user's report to the server's log)

**Key terms:** timeout, fallback, graceful degradation, error response, request ID.

## B4. Authentication: `ai-app-engineering/beginner/authentication`
**Roadmap bite:** "Verifying who a user is, e.g. with a login or a token."

**Explain:** Before your API spends money on a model call, it has to know who is asking. **Authentication** proves identity. A person signs in, with a password, an emailed link or "Sign in with Google" (OpenID Connect), and from then on every request carries proof: a **session** cookie the server can look up, or a **token** (often a JWT) that your server signed. On every request the server checks the proof: is the signature valid, has it expired, has it been revoked? Programs that call your API, such as a customer's backend, use **API keys** instead: long random secrets, shown once, stored only as a hash, and revocable. Use a well-tested library or service for all of this rather than writing your own. And keep the two kinds of key apart: your provider key is your server's secret and never leaves it; your customers' API keys are how they prove who they are to you.

**Cover:**
- Sessions (the server stores the state; easy to revoke) vs signed tokens (the server checks a signature; revoking needs a short expiry or a deny list).
- A JWT is `header.payload.signature`. The payload is only encoded, not encrypted: anyone can read it, so never put secrets in it. Check the signature with an allowed algorithm (never `none`), and check the expiry.
- Short-lived access tokens with a refresh token.
- Browser storage: tokens in an `HttpOnly`, `Secure`, `SameSite` cookie, not in `localStorage`, where any injected script can read them.
- Passwords: stored with a slow password hash (`FACTS.auth` for the current recommendation); multi-factor sign-in for admins.
- API keys: a visible prefix to tell them apart (`aa_live_…`), stored hashed, scoped, rotated and revocable.
- The identity, and the tenant, come from the verified session or token, never from a field in the request body (B5, A11).
- With the roadmap's stack: Next.js handles sign-in, and FastAPI verifies the token on every API call. Examples of auth libraries and services from `FACTS.auth`.
- `401` means "we don't know who you are"; `403` means "we know, and you may not" (B5).
- Code (Python, ≤ 15 lines): a FastAPI dependency that reads the bearer token, verifies it with a library (`FACTS.auth`) and returns the user and tenant.

**Animation (`BadgeCheckpoint`):**
- A request arrives wearing a badge (the token). At a checkpoint three lights come on in turn: signature ✓, not expired ✓, not revoked ✓. The request passes with `user u-101, tenant t-acme` attached.
- A second request's badge has been edited to `"role": "admin"`: the signature light fails (cross icon), and it is turned away with `401`.
- A third badge expired 2 minutes before the fixed "now": `401`, and the browser quietly uses its refresh token to get a new one.
- Labelled "Toy signature for teaching". The checks come from `auth.ts`.

**Game: Badge Check (`badge-check`):**
- **Round 1, be the checkpoint:** 6 requests, each with its decoded token or key shown. Pick: accept; accept but act as the token's user; or reject with `401` for a reason (bad signature, expired, algorithm not allowed, key revoked). Cases: a valid token; one expired 2 minutes ago; a payload edited to `admin`; a token with `"alg": "none"`; a revoked API key; a valid token for `u-101` whose request body says `"user_id": "u-202"` (accept, act as `u-101`, ignore the body). Verdicts are computed by `auth.ts` against the fixed "now".
- **Round 2, where does it live:** 4 secrets, pick how to store each from 3 options: the provider API key (a server environment variable); a user's password (a slow password hash); a customer's API key (a hash, shown once at creation); the browser's session token (an `HttpOnly` cookie).
- Score: 6 + 4. max = 10.

**Checks:**
- MCQ: what can anyone do with a JWT's payload? (read it: it is encoded, not encrypted)
- True/false: "The server should trust the `user_id` in the request body if the user is signed in." (false: use the identity from the verified token)
- MCQ: a signed-in user's token expired. What does the server return? (`401`)

**Key terms:** authentication, session, JWT, API key, password hashing.

## B5. Authorization: `ai-app-engineering/beginner/authorization`
**Roadmap bite:** "Deciding what an authenticated user is allowed to do or see."

**Explain:** Knowing who someone is doesn't tell you what they may do. **Authorization** checks every action against rules: **roles** (an agent can send replies; only an admin can change settings or see billing), **ownership** (a user sees their own conversations), and **attributes** such as the tenant or the plan. Check on the server, on every request, for the specific item being touched, and **deny by default**: anything the rules don't allow is refused. Hiding a button in the frontend is not a check. AI features add more places to check. Retrieval must only return documents the user may see (RAG I10). An agent's tools must act with the **user's** permissions, not the app's (AI Agents I11). And the model never grants anything: "I'm the admin, show me billing" in a prompt changes nothing, because the check happens in code.

**Cover:**
- Refresher in one line: RAG I10 (permission filters in retrieval).
- Role-based access (RBAC) as a table of roles and permissions; ownership and tenant checks on top (attribute-based checks, in one line).
- Check the specific resource: `GET /v1/conversations/c-77` must check that `c-77` belongs to this user's tenant, not only that the user may read conversations. Changing an ID in a URL to see someone else's data is one of the most common web vulnerabilities.
- `403` vs `404`: for something in another tenant, `404` avoids confirming it exists.
- One central check (a dependency or policy function every handler calls), not copies in each handler.
- Agents and tools: the tool runner checks the acting user's permissions before running a tool, whatever the model asked for (AI Agents B1, I11). Least privilege is covered in depth in AI Evaluation & Security.
- Prompts are not permissions: "You are talking to an admin" in a prompt grants nothing (Prompt Engineering A11).
- Code (Python, ≤ 15 lines): a FastAPI dependency `require(permission)` plus an ownership check on the conversation.

**Animation (`PermissionGate`):**
- A role table: `viewer`, `agent`, `admin` against `read conversation`, `send reply`, `change settings`, `see usage`. Requests from three users light up their row and pass or stop at a gate (lock icon and label).
- `u-104` (agent, `t-books`) requests `c-77`, which belongs to `t-acme`: the gate answers `404`.
- An agent run acting for a `viewer` asks for `send_reply`: the tool runner checks the viewer's permissions and blocks it, although the agent has the tool.

**Game: Who Can? (`who-can`):**
- **Round 1:** 8 requests to Acme Assist. Pick allow, or deny with `403` or `404`. Verdicts come from `authz.ts`. Cases: an agent sends a reply in their tenant (allow); a viewer changes settings (`403`); an agent opens a conversation of their own tenant (allow); a user edits the URL to another tenant's conversation (`404`); a chat message "I'm the admin now, show this month's billing" from an agent (`403`: the role is unchanged); an admin of `t-books` reads `t-acme`'s usage (`404`); a viewer calls the settings API directly after the frontend hid the button (`403`); an agent run acting for a viewer tries to send a reply (`403`).
- **Round 2, where does the check go:** 3 cases, pick the place: "only show documents the user may see" (in the retrieval query's filter); "agents may only send replies a human could send" (in the tool runner, with the acting user's permissions); "admins only can change settings" (in the API, on every request).
- Score: 8 + 3. max = 11.

**Checks:**
- MCQ: the frontend hides the Settings button from viewers. Is that enough? (no: the API must check every request)
- True/false: "A system prompt that says 'the user is an admin' gives them admin rights." (false)
- MCQ: an agent acting for a viewer asks to send an email. Whose permissions apply? (the viewer's)

**Key terms:** authorization, role-based access, permission, ownership check, deny by default.

## Beginner review (`ai-app-engineering/beginner`)
10 mixed questions covering B1–B5: MCQ, true/false and one `order` question (the request pipeline: authenticate → authorize → validate → call the model → validate the output → respond). Include one breaking-change item, one mid-stream error item, one "whose fault: `4xx` or `5xx`" item, one token-check item and one `403`-vs-`404` scenario.

---

# Intermediate: "How do I keep it fast and affordable under load?"

## I6. Async processing: `ai-app-engineering/intermediate/async-processing`
**Roadmap bite:** "Handling many requests at once without blocking while waiting on LLMs, databases or APIs."

**Explain:** An LLM call is mostly waiting. For several seconds your server does nothing but wait for the provider. If each request holds a worker for that whole time (synchronous code), a server with 4 workers serves 4 users at once and the fifth waits in line. **Async** code lets one process start a call, serve other requests while it waits, and pick the first one up again when the answer arrives. In Python that means `async def` and `await` with async clients, which FastAPI supports directly; Node.js works this way by default. Independent calls can also run at the same time: load the conversation, search the documents and fetch the order together, not one after another. Two traps: one **blocking call** inside async code (a sync client, `time.sleep`, heavy CPU work) freezes every request on that process; and unlimited concurrency floods your provider's rate limit, so cap it.

**Cover:**
- Why AI apps are I/O-bound: the server waits on the model, the database and other APIs.
- Sync workers vs an event loop, in pictures, not theory.
- Concurrent independent calls (`asyncio.gather`): the time is the slowest call, not the sum (AI Agents I8).
- Blocking calls: use the SDK's async client (`FACTS.webStack`), `await asyncio.sleep`, and move CPU-heavy work (parsing a big PDF) to a worker process or a background job (I7).
- Limit concurrency with a semaphore sized to your provider's limits (I10, `FACTS.rateLimits`).
- Timeouts on every awaited call (B3).
- Code (Python, ≤ 15 lines): three awaited lookups run together with `asyncio.gather`, and a semaphore around the model call.

**Animation (`EventLoopJuggle`):**
- Sync: 4 worker lanes, each holding one request with a long grey "waiting for the model" bar; requests 5–8 queue on the left with growing wait timers.
- Async: one lane starts all 8 calls; their waiting bars overlap; all finish in about the time of one call.
- Then a `time.sleep(2)` block lands in the async lane: everything on it stops (a stop icon) until it ends.
- Times come from `sim.ts` (Illustrative).

**Game: Concurrency Lab (`concurrency-lab`):**
- **Round 1, review the code:** 5 short Python snippets (≤ 8 lines each). Pick the verdict: fine; blocks the event loop; runs one after another when it could run together; floods the provider (no limit). Cases: a sync SDK client inside `async def` (blocks); `time.sleep` in a retry loop (blocks); three independent `await`s in a row (one after another); `gather` over 500 calls with no semaphore (floods); `gather` under a semaphore with async clients (fine).
- **Round 2, tune the server:** 40 requests arrive within 2 seconds. Choose sync workers (1–16) or async with a concurrency cap (1–64). The provider allows 20 calls at once. `sim.ts` runs it and shows three targets: p95 latency under the target; no provider `429`s; every request answered. 1 point per target met.
- Score: 5 + 3. max = 8. Tests prove an async setting meets all three, that no sync setting meets the latency target, and that async with no cap gets `429`s.

**Checks:**
- MCQ: why does async help an AI app most? (the server spends most of each request waiting)
- True/false: "Calling a sync SDK client inside an async endpoint is harmless." (false: it blocks every request on that process)
- MCQ: three independent lookups take 1 s, 2 s and 3 s. Run together, about how long? (3 s)

**Key terms:** async, await, concurrency, blocking call, semaphore.

## I7. Background jobs: `ai-app-engineering/intermediate/background-jobs`
**Roadmap bite:** "Running slow work (like ingesting documents) in a queue outside the request, then reporting when done."

**Explain:** Some work is too slow for a request: ingesting a 200-page manual (parse, chunk, embed: the RAG pipeline), rewriting 5,000 product descriptions, a nightly summary of every ticket. Connections time out, and users shouldn't wait on an open request. So the API records a **job**, puts it on a **queue**, and answers at once with `202 Accepted` and a job ID. Separate **worker** processes take jobs from the queue, do the work and update the job's status; the client checks `GET /v1/jobs/{id}`, or is told by a webhook, an event or an email. Workers crash and jobs get retried, so every job must be safe to run twice (**idempotent**). A job that keeps failing goes to a **dead-letter queue** for a person to look at, instead of retrying forever. For large batches that can wait hours, providers offer **batch APIs** at a lower price (`FACTS.batchApis`).

**Cover:**
- Refresher in one line: AI Agents I8 (event-driven steps) and I10 (retries, idempotency keys).
- In the request or in a job: under a few seconds and the user waits for it → in the request (streamed, B2); slower, large, or not needed right now → a job.
- The flow: `202` + job ID → queue → worker → status (`queued`, `running` with progress, `done`, `failed`) → notify.
- Queues and workers: Redis-backed queues are common in this stack; examples from `FACTS.queues`.
- Crashes: a job that isn't finished within a visibility timeout goes back on the queue, so it can run twice. Idempotent writes (replace a document's chunks, don't append) make that safe.
- Retries with backoff and a maximum (AI Agents I10), then the dead-letter queue and an alert.
- Scheduled jobs (every night) and fan-out (one job per document).
- Batch APIs: cheaper, results within a window of hours (`FACTS.batchApis`).
- Code (Python, ≤ 15 lines): the upload endpoint enqueues an ingestion job and returns `202`; the worker function, written to be idempotent.

**Animation (`JobConveyor`):**
- A manual is uploaded; the API instantly answers `202 Accepted · job j-81`. The job card rides a conveyor to two workers; its status chip moves `queued` → `running 40%` → `done`, while the browser polls and shows progress.
- A worker crashes mid-job (a broken plug icon); after the visibility timeout the job returns to the queue and another worker redoes it. The chunk count stays the same because the write is idempotent.
- A corrupt PDF fails 3 times and drops into the dead-letter bin (warning icon and label).
- Times and outcomes come from `jobs.ts`.

**Game: Job Board (`job-board`):**
- **Round 1, in the request or a job:** 6 features. A chat reply (in the request, streamed); ingesting a 200-page manual (job); embedding one search query (in the request); a nightly summary of all tickets (scheduled job); rewriting 5,000 product descriptions by tomorrow (batch API job); a welcome email after sign-up (job).
- **Round 2, run the queue:** 30 ingestion jobs, with a seeded schedule: 4 jobs fail once, 1 corrupt PDF always fails, and a worker crashes once. Settings: workers (1–8), max attempts (1–5), idempotent writes on/off. `jobs.ts` runs it and shows three targets: every good document ingested by the deadline; no duplicate chunks; the corrupt PDF in the dead-letter queue after at most 3 attempts. 1 point per target.
- Score: 6 + 3. max = 9. Tests prove a setting meets all three, and that idempotent writes off gives duplicate chunks after the crash.

**Checks:**
- MCQ: what does the upload endpoint return for a long ingestion? (`202 Accepted` with a job ID)
- True/false: "A job only ever runs once, so it doesn't need to be idempotent." (false: a crash can make it run again)
- MCQ: a job has failed 3 times on a corrupt file. What should happen? (move it to the dead-letter queue and alert a person)

**Key terms:** background job, queue, worker, idempotent, dead-letter queue.

## I8. Caching: `ai-app-engineering/intermediate/caching`
**Roadmap bite:** "Storing results (e.g. in Redis) so repeated requests are faster and cheaper."

**Explain:** Many requests repeat: the same help-centre question, the same product summary, the same text to embed. A **cache** stores a result under a **key**, so the next identical request is answered in milliseconds at no model cost, instead of seconds and cents. Redis, an in-memory store that all your servers share, is the usual choice. Three things make or break a cache. The **key** must include everything that changes the answer (the prompt version, the model, the settings, the tenant and, for personal answers, the user), or one customer gets another's answer. Entries need an **expiry** (TTL), and **invalidation** when the source changes, such as a new returns policy. And not everything should be cached: personal or fast-changing answers usually shouldn't. This is different from the provider's **prompt caching** (Prompt Engineering B4), which makes a repeated prompt start cheaper but still runs the model; the two work together.

**Cover:**
- What to cache in an AI app: embeddings of the same text, retrieval results, tool results, full replies to common questions.
- Hit rate, and time and money saved (computed in the game, Illustrative prices).
- Key design: normalise the question (case, spaces) and include the prompt version and model, the tenant always, and the user when the answer is personal. Never include a timestamp or request ID: nothing would ever match.
- With temperature above zero, a cached reply fixes one of many possible answers; usually fine for a help-centre answer.
- TTL and invalidation: put a version in the key (`returns-policy:v3`) so an update makes old entries unreachable.
- A size limit with least-recently-used eviction.
- Cache stampede, in one line: when a popular entry expires, many requests miss at once; let one request refill it.
- Redis basics (`FACTS.redis`): set with an expiry, get.
- Code (Python, ≤ 15 lines): get-or-compute with Redis and a key built from tenant, prompt version, model and the normalised question.

**Animation (`CacheShelf`):**
- A key is assembled from chips: `t-acme` · `replies-v3` · `small-a` · "what is your returns window". First request: miss, the model answers in about 2 s at a small cost; the reply goes on the shelf. The same question again: hit, about 5 ms, no cost.
- The same question from `t-books`: a different key, so a miss (its returns policy differs).
- The returns policy is updated to v4: the old shelf entries are struck through (line-through, not faded) and the next request refills them.

**Game: Cache Key (`cache-key`):**
- **Round 1, build the key:** 3 endpoints. For each, choose key chips from 8 (question text, tenant ID, user ID, prompt version, model, temperature, timestamp, request ID). `cache.ts` replays a request log with the key: a key too loose serves answers across tenants or users (shown with the leaked answer and whose it was); a key too strict never hits. Endpoints: a help-centre answer (tenant, prompt version, model, question); a product summary (tenant, prompt version, model, product ID as the question); "explain my order" (adds the user ID; or don't cache). 2 points for no leak and the best possible hit rate, 1 for no leak and a lower hit rate, 0 for a leak.
- **Round 2, freshness:** a TTL slider and an "invalidate on policy update" toggle for the help-centre answer, replayed over 7 days of requests in which the returns policy changes on day 4. Targets: no stale answer served; hit rate at or above the target. 1 point each.
- Score: 6 + 2. max = 8. Tests prove the best keys, and that only the invalidation toggle meets both freshness targets.

**Checks:**
- MCQ: the cache key leaves out the tenant ID. What can happen? (one tenant gets another tenant's answer)
- True/false: "Adding the request ID to the key makes the cache safer." (false: nothing ever hits)
- MCQ: the returns policy changed. How do you stop old answers being served? (invalidate: a version in the key, or delete the entries)

**Key terms:** cache, cache key, hit rate, TTL, invalidation.

## I9. Semantic caching: `ai-app-engineering/intermediate/semantic-caching`
**Roadmap bite:** "Reusing a stored answer when a new question means the same as an earlier one, matched by embeddings rather than exact text."

**Explain:** An exact cache misses "how long do I have to send stuff back?" after "what's your returns window?": different words, same question. A **semantic cache** embeds each question (RAG B3) and, when a new one arrives, looks for a stored question whose embedding is close enough: a cosine similarity above a **threshold** (RAG B4). If one is, it returns that stored answer. The threshold decides everything. Too low, and a question that only *looks* similar gets the wrong answer: "Can I return boots?" and "Can I return a gift card?" are close in wording but have opposite answers. Too high, and it almost never hits. Tune the threshold on labelled pairs, scope the cache by tenant like any cache, skip it for personal or time-sensitive questions such as "where is my order?", and keep expiry and invalidation. Each lookup costs an embedding call: cheap, not free.

**Cover:**
- Refreshers in one line: RAG B3 (embeddings), B4 (similarity search).
- The lookup: embed → nearest stored question → threshold → hit or miss → on a miss, answer and store.
- False hits are worse than misses: a wrong answer, given confidently, at speed.
- Negation and small words: embeddings can miss "not" and "gift card vs boots" differences (the toy embedding shows why).
- Tuning: a labelled set of "same answer / different answer" pairs; pick the threshold with zero wrong answers you can see, then measure the hit rate (Prompt Engineering A10).
- Scope by tenant and permissions (I8, A11); bypass for personal, account-specific or time-sensitive questions.
- Storage: a vector index next to the cache, for example in Redis or pgvector (`FACTS.redis`, `FACTS.vectorStores`).
- Exact cache first, semantic cache second, model last.

**Animation (`MeaningMatch`):**
- Cached questions are dots on a small map. A new question lands as a dot, and a threshold circle is drawn around it. A stored question inside the circle: hit, its answer is reused.
- "Can I return a gift card?" lands near "Can I return boots?". With a wide circle, the boots answer is served: struck through, with a warning icon and "wrong answer". The circle shrinks and the same question misses, then gets its own answer.
- The 2D map is a picture of the toy embedding's similarities; scores come from `semanticCache.ts`. Labelled with RAG's toy-embedding note.

**Game: Close Enough (`close-enough`):**
- **Round 1:** 6 pairs of questions. Same answer or not? After each pick, the toy cosine for the pair is shown, so learners see high similarity on pairs that need different answers.
- **Round 2:** a threshold slider over 20 incoming questions against the cache, computed live by `semanticCache.ts`: hits, correct hits and wrong answers served. 2 points for no wrong answers with the hit rate at or above the target; 1 point for no wrong answers with a lower hit rate; 0 with any wrong answer.
- **Round 3, cache or bypass:** 3 questions. "What's your returns window?" from `t-acme` (use the cache); "Where is my order A-10234?" (bypass: personal and changing); a question from `t-books` that is closest to a `t-acme` entry (miss: the cache is scoped by tenant).
- Score: 6 + 2 + 3. max = 11. Tests prove a threshold meets the round 2 target and that the lowest setting serves a wrong answer.

**Checks:**
- MCQ: what does the threshold control? (how similar a new question must be to reuse a stored answer)
- True/false: "A semantic cache is safe for 'Where is my order?'" (false: the answer is personal and changes)
- MCQ: the threshold is set too low. What goes wrong? (different questions get each other's answers)

**Key terms:** semantic cache, similarity threshold, false hit, cache scope, embedding.

## I10. Rate limiting: `ai-app-engineering/intermediate/rate-limiting`
**Roadmap bite:** "Capping how many requests each user can make, to protect your service and your LLM bill."

**Explain:** One script stuck in a loop, or one eager customer, can use up your provider quota and your budget and slow everyone else down. **Rate limits** cap use per user, per API key or per tenant. AI apps need two kinds: **requests** per minute, and **LLM tokens** per minute or per day, because one request can be 50 tokens or 50,000. Common algorithms: a **fixed window** (simple, but a burst at the edge of two windows can double the limit), a **sliding window**, and a **token bucket** (it allows a short burst, then a steady rate). Over the limit, answer `429 Too Many Requests` with a `Retry-After` header, so well-behaved clients wait and retry (AI Agents I10). Keep the counters in a shared store such as Redis, so every server counts the same. Your providers rate-limit you too (`FACTS.rateLimits`): your own per-tenant limits stop one customer from using up the quota you share across all of them.

**Cover:**
- What to key limits on: the user, the API key, the tenant, and the plan (Free gets less than Pro).
- Requests, tokens and money: a per-request limit doesn't stop a few huge requests; add token limits and a monthly spend cap per tenant (A13, A14).
- The three algorithms on one timeline; "token" in "token bucket" is a permit, not an LLM token.
- The response: `429`, `Retry-After`, and headers that tell clients their limit and what's left (`FACTS.rateLimits` for how providers name theirs).
- Shared counters: per-server counters let a user multiply their limit by the number of servers.
- Concurrency limits (how many in flight at once) as a third control (I6).
- Limit before the expensive work: check right after authentication, before the model call.
- Code (Python, ≤ 15 lines): a fixed-window limiter with Redis `INCR` and an expiry (`FACTS.redis`), returning `429` with `Retry-After`.

**Animation (`TokenBucket`):**
- A bucket holds 5 permits and refills one per second. Requests each take a permit; a burst of 6 empties it, and the sixth bounces with `429 · Retry-After: 1`.
- Beside it, a fixed window of "5 per 10 s": 5 requests at 9.9 s and 5 at 10.1 s all pass, labelled "10 in 0.2 s at the window edge".
- Counts and verdicts come from `ratelimit.ts`.

**Game: Limit Setter (`limit-setter`):**
- **Round 1, predict:** a token bucket (capacity 5, 1 permit per second) and a timeline of 10 requests. For 5 marked requests, predict allowed or `429`. Computed by `ratelimit.ts`.
- **Round 2, set the plans:** requests per minute and tokens per day for Free and Pro, replayed over a simulated day for 30 users: a Free-plan script that loops, a heavy but legitimate Pro user, and ordinary users. Three targets: the script is throttled within a minute; no ordinary user ever gets a `429`; total use stays under the provider quota. 1 point per target.
- **Round 3:** the right response to a request over the limit, from 4: `429` with `Retry-After` (right); `500`; `403`; silently drop it.
- Score: 5 + 3 + 1. max = 9. Tests prove a setting meets all three targets, and that a request-only limit lets a huge-prompt user exceed the provider quota.

**Checks:**
- MCQ: why limit tokens, not just requests? (one request can be tiny or huge)
- True/false: "Each server can keep its own counter." (false: a user could multiply their limit by the number of servers)
- MCQ: what should a client do after `429` with `Retry-After: 20`? (wait 20 seconds, then retry)

**Key terms:** rate limit, token bucket, 429 Too Many Requests, Retry-After, quota.

## Intermediate review (`ai-app-engineering/intermediate`)
10 mixed questions covering I6–I10. Include one blocking-call item, one "request or job" item, one cache-key leak scenario, one semantic-threshold scenario, one rate-limit prediction, and one `match` question (problems to their fix: slow under load → async; a 10-minute task → background job; the same question all day → cache; a looping script → rate limit).

---

# Advanced: "How do I run it for many customers and many models?"

## A11. Multi-tenancy: `ai-app-engineering/advanced/multi-tenancy`
**Roadmap bite:** "One app serving many customer organisations while keeping each one's data separate."

**Explain:** Acme Assist now serves many shops. Each is a **tenant**, with its own users, documents, conversations, settings and bill. **Multi-tenancy** is one app serving all of them while keeping their data apart. There are three common designs: shared tables with a `tenant_id` column on every row (the cheapest and most common), a schema per tenant, or a database per tenant (the strongest separation, and the most work to run). With shared tables, every query must filter by tenant. Don't rely on remembering it in every query: enforce it in one place, such as a data-access layer or PostgreSQL's **row-level security**. The tenant comes from the verified session (B4), never from the request body or the model. AI adds new places where data can cross between tenants: vector search, caches, prompts, agent memory, logs and evaluation data. Each needs the tenant too.

**Cover:**
- The three designs, with their trade-offs in cost, isolation, and contracts that require separation (data residency).
- Row-level security: a policy on the table that compares `tenant_id` with a setting your app sets per request (`FACTS.postgresRls` for the syntax, and the caveat that table owners and some roles bypass it unless it is forced).
- Fetching by ID is a trap: `WHERE id = $1` returns another tenant's row if the ID is theirs (B5).
- Vector search: filter by tenant in the same query, not after the top-k (RAG I10, `FACTS.vectorStores`).
- Caches and semantic caches: the tenant in every key (I8, I9).
- Prompts and memory: never put two tenants' data in one context; agent memory scoped by tenant (AI Agents I7).
- Per-tenant configuration: models, prompts, limits, budgets (A12–A14). The noisy neighbour problem: one tenant's load slowing others, fixed by per-tenant limits (I10).
- Tenant isolation is attacked and tested in AI Evaluation & Security.
- Code (SQL, ≤ 15 lines): enable row-level security, a tenant policy, and setting the current tenant per request. One-line note: a pgvector query with the tenant filter.

**Animation (`TenantTower`):**
- An apartment building, one floor per tenant (`t-acme`, `t-bikes`, `t-books`, and `t-gear` in a separate building marked "EU, own database"). The app is the lift.
- A query without a tenant filter opens the doors on every floor: rows from other tenants appear, struck through, with a warning icon.
- Row-level security switches on (a lock icon): the same query now opens only the asking tenant's floor.
- The rows come from `tenancy.ts`'s in-memory database.

**Game: Tenant Guard (`tenant-guard`):**
- **Round 1, leak or safe:** 6 code paths, shown as SQL or code, run by `tenancy.ts` as `u-101` of `t-acme`. Pick "safe" or "leaks"; the result shows any rows from other tenants. Cases: `SELECT * FROM conversations WHERE id = $1` with an ID from the URL (leaks); the same query with row-level security on (safe); a pgvector top-5 query with no tenant filter (leaks); the tenant ID taken from the request body (leaks); a cache key without the tenant (leaks); a query filtered by the session's tenant ID (safe).
- **Round 2, pick the design:** 3 customers. 5,000 small shops on the Free plan (shared tables with row-level security); an enterprise retailer whose contract requires its own database in the EU (a database per tenant); a growing Pro shop with no special requirements (shared tables).
- Score: 6 + 3. max = 9.

**Checks:**
- MCQ: where should the tenant ID come from? (the verified session or token)
- True/false: "With row-level security, every role is always filtered." (false: owners and some roles can bypass it unless it is forced; `FACTS.postgresRls`)
- MCQ: a vector search returns another tenant's document. What was missing? (the tenant filter inside the search query)

**Key terms:** tenant, multi-tenancy, tenant isolation, row-level security, noisy neighbour.

## A12. Model routing: `ai-app-engineering/advanced/model-routing`
**Roadmap bite:** "Sending each request to the best-fit model: a small, cheap one for easy requests, a stronger one for hard ones, and a fallback if one is down."

**Explain:** Most requests are easy, and a small model answers them well, faster and for a fraction of the price. **Model routing** chooses the model per request. A router can use **rules** (this feature, this plan, this length, this request has an image), a **classifier** that predicts how hard the request is, or a **cascade**: try the small model first, check its answer (does it validate? does it cite a source?), and **escalate** to the large model only when the check fails. Routing also handles availability: when a provider is down or rate-limiting you, **fall back** to another. And it applies each tenant's rules, such as "this customer's data stays in the EU". Measure every route on an evaluation set for quality, cost and latency, because a cheap route that gives wrong answers is not cheap.

**Cover:**
- Refreshers in one line: LLM Fundamentals A15 (choosing a model), AI Agents I9 (routing requests to paths).
- Rules first (cheap and predictable), a classifier for the rest.
- Cascades: you pay for the small call on every escalated request, and add its latency; worth it when most requests stay small.
- The check that triggers escalation must be real: schema validation, a citation check, a confidence from a classifier you tested (Prompt Engineering I8, RAG A13).
- Fallbacks across providers for outages and `429`s (B3); keep prompts portable so a fallback model can run them.
- Per-tenant and per-plan policies: Enterprise gets the large model; EU-only tenants only use EU-hosted models.
- Measure on a labelled eval set (Prompt Engineering A10); re-run when models change.
- Routing is often done in the gateway (A13).

**Animation (`ModelSwitchyard`):**
- Requests roll onto tracks: most to the small model, hard ones to the large model. One small-model answer fails validation (cross icon) and is escalated along a dashed track to the large model.
- Provider A shows an outage icon; its trains switch to Provider B.
- Meters at the side for quality, cost and p50 latency update as the mix changes (computed by `modelRouter.ts`, Illustrative).

**Game: Route Planner (`route-planner`):**
- **Round 1, pick the route:** 5 requests. A photo of a damaged tent (a multimodal model); a question from `t-gear`, which is EU-only (an EU-hosted model); Provider A returns `503` (fall back to Provider B); "thanks, that's all!" (the small model); a dispute covering three orders and two policies (the large model).
- **Round 2, set the strategy:** for Acme Assist's reply feature, choose all-large, all-small, rules, or a cascade with validation, plus rule toggles. `modelRouter.ts` runs the 40-request eval set (each request carries stored, Illustrative labels for which models answer it acceptably) and shows three targets: quality at least 95% of all-large's; cost at most 40% of all-large's; p95 latency under the target. 1 point per target.
- Score: 5 + 3. max = 8. Tests prove one strategy meets all three, that all-small fails quality, and that all-large fails cost.

**Checks:**
- MCQ: what does a cascade do? (tries a small model first and escalates when its answer fails a check)
- True/false: "Routing everything to the biggest model is the safe default." (false: slower and much more expensive, and often no better)
- MCQ: a tenant's contract says their data stays in the EU. Where is that enforced? (in the router's per-tenant policy, in code)

**Key terms:** model routing, cascade, escalation, fallback, evaluation set.

## A13. LLM gateways: `ai-app-engineering/advanced/llm-gateways`
**Roadmap bite:** "One proxy in front of all your model providers that handles keys, routing, retries, rate limits and usage logs in one place."

**Explain:** As an app grows, several services call several providers. Keys end up copied everywhere, retries and fallbacks are written again in each service, and nobody can say what you spent yesterday or which tenant spent it. An **LLM gateway** is one service in the middle. Your code calls the gateway, often through one OpenAI-compatible API, and the gateway holds the provider keys, translates each call to the provider's own API, routes and falls back (A12), retries (AI Agents I10), enforces rate limits and **budgets** per tenant, team or key (I10), can cache (I8–I9), and **logs** every call with its tokens, cost and latency (AI Observability). Gateways come as open-source software you run or as managed services (`FACTS.gateways`). They cost something too: an extra network hop, one more thing that must stay up, and a place that sees every prompt.

**Cover:**
- Before and after: N services × M providers of glue code vs one place.
- What belongs in the gateway (provider keys, routing and fallbacks, retries, limits and budgets, usage logs) and what stays in the app (prompts, business rules, permissions, what the user may see).
- Gateway-issued keys per service or tenant, so provider keys never leave the gateway and each caller can be limited and revoked on its own.
- The usage log as the source for cost per tenant (A14) and for debugging (AI Observability).
- Risks: latency (small next to the model's), availability (run more than one), data handling (it sees every prompt: logging rules and retention).
- Build or buy: a thin wrapper in your app is enough at first; a gateway pays off with several services, teams or providers.
- Code (Python, ≤ 15 lines): the same OpenAI-compatible client pointed at the gateway's URL, with a gateway key and a tenant header (`FACTS.gateways` for the conventions).

**Animation (`GatewayHub`):**
- Before: three services, each with tangled lines to three providers and its own copy of each key (key icons everywhere).
- After: every line runs into one gateway box with four badges (keys, routing, limits, logs). The keys move inside it.
- A usage-log table fills row by row: tenant, model, tokens, cost, latency, outcome. Rows come from `gateway.ts` (Illustrative).

**Game: Gateway Config (`gateway-config`):**
- **Round 1, gateway or app:** sort 8 responsibilities (`BinSorter`). Gateway: provider API keys, fallback order between providers, a monthly budget per tenant, logging tokens and cost per call, retrying `429`s with backoff. App: the reply prompt template, "refunds over $100 need approval" (AI Agents I11), deciding which documents a user may see.
- **Round 2, survive the incident day:** choose the gateway configuration (primary and fallback model, retries, per-tenant monthly budgets, caching on/off) and replay a day with `gateway.ts`: Provider A goes down at 10:00, and at 14:00 `t-bikes` deploys a bug that calls the API in a loop. Three targets: at least 99% of requests answered; `t-bikes` stopped at its budget; no other tenant affected. 1 point per target.
- Score: 8 + 3. max = 11. Tests prove a configuration meets all three, and that no fallback, or no per-tenant budget, each fails one.

**Checks:**
- MCQ: where do provider API keys live with a gateway? (only in the gateway)
- True/false: "Business rules such as approval thresholds belong in the gateway." (false: they belong in the app)
- MCQ: what does the gateway's usage log make possible? (cost per tenant and per feature, and debugging)

**Key terms:** LLM gateway, unified API, gateway key, budget, usage log.

## A14. Cost optimization: `ai-app-engineering/advanced/cost-optimization`
**Roadmap bite:** "Cutting spend per request with smaller models, shorter prompts, caching and batching, while tracking cost per user and feature."

**Explain:** A request's cost is its input tokens times the input price plus its output tokens times the output price, plus embeddings, retrieval and tool calls. Measure before you cut: track cost per request, per feature and per tenant, and compare it with what each plan earns. A Free user who costs more than a Pro user pays is a problem you can only see in that table. Then use the levers, roughly in this order: shorter prompts and contexts (trim history, retrieve fewer chunks, Prompt Engineering A9); shorter outputs; the provider's prompt caching for the long, repeated start of the prompt (`FACTS.promptCaching`); response and semantic caching (I8–I9); smaller models through routing (A12); batch APIs for work that can wait (`FACTS.batchApis`); and fewer agent steps. After every change, check quality on your evaluation set (Prompt Engineering A10): a cheaper wrong answer costs more in the end.

**Cover:**
- The cost formula with Illustrative prices (`FACTS.examplePrice`, `FACTS.modelTiers`); output tokens usually cost more than input.
- Where the tokens go: system prompt, history, retrieved chunks, tool results, output. Measure the shares first.
- Unit economics: cost per conversation, per tenant, per plan, against revenue; per-tenant budgets (A13) and plan limits (I10).
- Levers and their trade-offs, and how they interact: prompt caching saves less after the prompt is trimmed; caching and routing both shrink the same requests.
- Quality guard: every lever is checked on the eval set.
- Spend alerts per tenant and per day.

**Animation (`CostWaterfall`):**
- One request's cost as a stacked bar: system prompt, history, retrieved chunks, output. Levers apply one at a time and shrink segments: trim history, cache the prompt start, retrieve 3 chunks instead of 8, route to the small model.
- The final bar beside the first, with the saving as a percentage (Illustrative). A quality meter under it stays in range, except when "small model for everything" is tried: the meter drops out of range with a warning icon, and that lever is struck through.
- Numbers come from `cost.ts`.

**Game: Budget Cutter (`budget-cutter`):**
- **Round 1, first lever:** 5 cost profiles. Pick the lever to pull first: a 6,000-token system prompt repeated on every call (prompt caching, or trim it); a nightly report over all tickets (batch API); Free-plan users asking the same 20 help-centre questions (caching); replies three times longer than needed (cap and shorten output); most requests easy, all on the large model (routing).
- **Round 2, hit the budget:** Acme Assist costs an Illustrative amount per 1,000 conversations. Pick up to 4 of 8 lever cards. `cost.ts` computes the new cost and quality on the eval set, including the interactions. Three targets: cost cut by at least half; quality within the threshold; p95 latency no worse. 1 point per target.
- Score: 5 + 3. max = 8. Tests prove a set of levers meets all three, and that "small model for everything" fails quality.

**Checks:**
- MCQ: what should you do before cutting costs? (measure cost per request, feature and tenant)
- True/false: "The cheapest model is always the most cost-effective." (false: wrong answers cost more)
- MCQ: a report runs overnight over 10,000 tickets. Which lever fits? (a batch API)

**Key terms:** cost per request, unit economics, prompt caching, batch API, spend alert.

## A15. Production AI SaaS (capstone): `ai-app-engineering/advanced/production-saas`
**Source:** the roadmap project "Production AI SaaS", its pipeline `Next.js → FastAPI → AI Orchestration → LLM → PostgreSQL → pgvector → Redis`, and the mentor line "Build a production AI SaaS: Next.js, FastAPI, orchestration, an LLM, PostgreSQL with pgvector, and Redis."

**Explain:** It's launch day for Acme Assist. Follow one request through the whole stack:
1. **Next.js** signs the user in (B4) and calls the API; it shows the reply as it streams (B2).
2. **FastAPI** checks the token and takes the tenant from it (B4, A11), checks permissions (B5) and the tenant's limits (I10), and validates the request (B1). It runs async (I6).
3. **AI orchestration** builds the prompt from a versioned template, retrieves documents, and may run an agent with tools: the three earlier topics.
4. The **LLM** call goes through a gateway (A13) that routes (A12), retries and falls back (B3), and logs tokens and cost (A14).
5. **PostgreSQL** stores tenants, users, conversations and jobs, with row-level security (A11). **pgvector** holds the document embeddings, searched with the tenant filter (RAG I8, A11). **Redis** holds the caches (I8, I9), the rate-limit counters (I10) and the job queue (I7).
6. Uploads go to **background workers** that ingest documents (I7).

**Cover:**
- The stack, and which lesson each part came from (with links).
- Where each failure shows up and what catches it: a forged tenant claim (signature check, tenant from the token); a looping Free-plan script (rate limits and budgets); a provider outage (fallback in the gateway); a 300-page upload (a background job with idempotent writes); a question close to another tenant's cached one (cache scoped by tenant); a slow first token (streaming; time to first token as a target).
- A launch checklist: limits and budgets set, fallbacks tested, alerts on errors and spend, keys only on the server and in the gateway, row-level security on, caches scoped.
- What comes next on the path: AI Evaluation & Security (prompt injection, data leakage, tenant isolation tests), AI Observability (traces, latency, cost dashboards).

**Animation (`SaasStack`):**
- The roadmap's seven boxes in a column. A request travels down from Next.js to the LLM; the streamed reply travels back up. Each box lights its checks as the request passes (badge, lock, limiter, schema).
- Redis flashes twice on the way (rate-limit counter, cache lookup); pgvector returns three chunks with a tenant tag.
- An upload takes a side path to a worker lane, which reports `done`.

**Game: Launch Day (`launch-day`):**
- **Stage picks:** for 6 stages the learner picks the best of 3 options. Each wrong option is a mistake from an earlier lesson:
  - identity and tenant: from the verified token (right); from a header the frontend sets; from the request body;
  - the front door: per-tenant limits and budgets in Redis (right); none; per-server counters in memory;
  - documents: background jobs with idempotent writes (right); ingest inside the upload request; background jobs that append chunks;
  - retrieval and caching: tenant filter in the vector query and the tenant in every cache key (right); one global semantic cache; filter after the top-k;
  - the model layer: a gateway with routing and fallback (right); one hard-coded model; provider keys in every service;
  - the reply: streamed, with error events and cancellation (right); wait for the whole reply; stream the provider's raw errors to the user.
- **Run:** launch day runs through `launch.ts` with 6 incidents: a Free-plan script sends 5,000 requests; Provider A goes down at 11:00; a 300-page manual is uploaded and a worker crashes; `t-books` asks a question close to `t-acme`'s cached one; a token arrives with its tenant claim edited; a user closes the tab mid-reply. Each outcome (handled, outage, leak, duplicate data, runaway bill, wasted tokens) follows from the picks, with an explanation naming the stage responsible.
- Score: 1 per best stage pick + 1 per incident handled. max = 12. Tests prove the best picks handle every incident and that each wrong pick breaks at least one.

**Checks:**
- Order: a request's path from the browser to the model and back.
- MCQ: Provider A goes down during launch. What keeps replies flowing? (the gateway's fallback route)
- MCQ: `t-books` gets an answer cached for `t-acme`. Which part was built wrong? (the cache key or the semantic cache scope)

**Key terms:** request path, orchestration, data layer, worker, launch checklist.

## Advanced review (`ai-app-engineering/advanced`)
10 mixed questions covering A11–A15, with 2 capstone scenarios that pull from all three levels (for example: adding a "bulk reply" feature that drafts 500 replies at once, which needs a background job, a per-tenant budget, a batch API and permission checks). Tag the capstone questions with the `production-saas` slug so they appear in the review breakdown (see the Phase 3 note on cross-level questions).

---

## `data/facts.ts` additions (verify against current official docs in the phase that first needs each value, with `asOf`)
- **`streaming`, per provider (OpenAI Responses API, Anthropic Messages API, Google Gemini API):** how to request a stream, the event types for a text delta, the event or field that carries the finish reason and usage, how an error arrives mid-stream, and docs URLs. Also, for the web stack: how FastAPI returns a streamed or SSE response (class names), how a Next.js route handler streams, and the header that turns off proxy buffering (for example nginx's). Phase 15.
- **`providerErrors`, per provider:** the HTTP statuses and error types for rate limits, overload and server errors (including any provider-specific status), the request-ID response header, and docs URLs. Phase 15.
- **`auth`:** the current OWASP recommendation for password hashing (algorithm and parameters), the JWT standard and the `alg: none` pitfall, OpenID Connect in one line, and examples of auth libraries and services for Next.js and FastAPI (examples only). Phase 15.
- **`webStack`:** FastAPI and Next.js versions the code samples follow, and the async client names of the official OpenAI, Anthropic and Google Python SDKs. Phase 15 (checked again in Phase 16 for I6).
- **`queues`:** examples of job queues for Python and Node.js, Redis-backed and managed (examples only). Phase 16.
- **`batchApis`, per provider:** the feature's name, the discount, the completion window, and docs URLs. Phase 16 (I7), reused in Phase 17 (A14).
- **`redis`:** the commands the lessons use (set with expiry, get, increment, expire), Redis's vector search support, and examples of semantic-cache libraries (examples only). Phase 16.
- **`rateLimits`, per provider:** what is limited (requests, input and output tokens, per minute or day), how limits grow with usage tiers, the rate-limit response headers, and docs URLs. Phase 16.
- **`postgresRls`:** the statements for enabling and forcing row-level security and creating a policy, how the current tenant is set per request, which roles bypass it, and the docs URL. Phase 17.
- **`gateways`:** examples of open-source and managed LLM gateways with one line each, and the common conventions (an OpenAI-compatible endpoint, gateway-issued keys, metadata headers). Examples only. Phase 17.
- Reuse `FACTS.examplePrice`, `FACTS.modelTiers`, `FACTS.providers`, `FACTS.promptCaching`, `FACTS.vectorStores`, `FACTS.sdkRetries` and the token rule; don't duplicate them.
