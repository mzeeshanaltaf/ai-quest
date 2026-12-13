# Phase 16: AI Application Engineering, Intermediate level

**Goal:** all **5 Intermediate lessons** (async processing, background jobs, caching, semantic caching, rate limiting), each with its explanation, animation and game, plus the Intermediate review. Also the engine pieces they need: a **simulator** on a simulated clock, a **job queue**, an exact **cache**, a **semantic cache** and **rate limiters**.

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): the Phase 15 handoff notes (product data, fixed "now", `lib/appeng/` API, `lib/latency.ts`) and the Phase 2 checklists.
- [docs/curriculum/ai-app-engineering.md](../curriculum/ai-app-engineering.md): "The running example", "The product engine", "General game rules", the whole **Intermediate** section and the `data/facts.ts` additions.
- One Phase 15 lesson with its animation and game, to match structure and tone.
- `lib/agents/retry.ts` and `lib/agents/workflow.ts` (Phase 13: backoff, seeded failure schedules and a simulated clock, which `sim.ts` and `jobs.ts` should reuse rather than copy), `lib/rag/toyEmbed.ts` and `lib/rag/vectors.ts` (the semantic cache's embedding), and `components/games/retry-tuner/` (the model for tuning rounds with targets).
- Plan the session so the engine modules are done and tested before the games.

## Scope
**In scope:** `lib/appeng/sim.ts`, `jobs.ts`, `cache.ts`, `semanticCache.ts`, `ratelimit.ts`; the traffic and data they need; `FACTS.queues`, `FACTS.batchApis`, `FACTS.redis`, `FACTS.rateLimits`, and a re-check of `FACTS.webStack`'s async clients; Intermediate content, animations, games and review.

**Out of scope:** Advanced content; tenancy, routing, gateway, cost and launch modules; engine changes beyond small logged fixes.

## Tasks
1. **Facts first:** `FACTS.queues`, `FACTS.batchApis`, `FACTS.redis` and `FACTS.rateLimits`, checked against official docs, with `asOf` and docs URLs. Re-check the async client names in `FACTS.webStack`. Record anything unconfirmed in Known issues.
2. **Data** (`data/topics/ai-app-engineering/`):
   - `traffic.ts`: the burst of 40 requests for Concurrency Lab; the 30 ingestion jobs with their failure and crash schedule; the request logs for Cache Key (3 endpoints, including requests from several tenants and users); the 7-day help-centre log with the policy change on day 4; the simulated day of 30 users for Limit Setter. All seeded and fixed.
   - `cacheQuestions.ts`: the stored and incoming questions for semantic caching, with toy vectors in the RAG embedding's dimensions, tenant tags and "same answer" labels; the 6 pairs for round 1.
3. **Engine** (`lib/appeng/`, pure, tested):
   - `sim.ts`: discrete-event simulator; sync workers and async with a cap; the simulated provider's latency (from `lib/latency.ts`), concurrency limit and failures. Tests that an async setting meets all three Concurrency Lab targets, that no sync setting meets the latency target, and that async with no cap gets provider `429`s.
   - `jobs.ts`: queue, workers, visibility timeout, retries with backoff from `lib/agents/retry.ts`, max attempts, dead-letter queue, idempotent and non-idempotent writes. Tests that a setting meets all three Job Board targets and that non-idempotent writes duplicate chunks after the crash.
   - `cache.ts`: key builder, TTL, LRU limit, version invalidation, log replay with hit rate, savings, stale answers and leaks. Tests for each Cache Key endpoint's best key, that a key without the tenant leaks, and that only invalidation meets both freshness targets.
   - `semanticCache.ts`: embedding with `lib/rag/toyEmbed.ts`, nearest neighbour, threshold, tenant scope, bypass rules. Tests that a threshold meets the round 2 target, that the lowest setting serves a wrong answer, and that a `t-books` question never hits a `t-acme` entry.
   - `ratelimit.ts`: fixed window, sliding window, token bucket; request and LLM-token limits; `429` with Retry-After and limit headers; day replay. Tests that a setting meets all three Limit Setter targets, that a request-only limit lets the huge-prompt user exceed the quota, and the fixed-window edge burst.
4. **Content:** 5 MDX lessons in `content/ai-app-engineering/intermediate/`: `06-async-processing`, `07-background-jobs`, `08-caching`, `09-semantic-caching`, `10-rate-limiting`. Library, command and header names come from `data/facts.ts`. The semantic-caching lesson carries RAG's toy-embedding note.
5. **Animations:** `EventLoopJuggle`, `JobConveyor`, `CacheShelf`, `MeaningMatch`, `TokenBucket`. Stale entries and wrong answers use a line-through and an icon, not fading; the dead-letter bin has a label as well as a color.
6. **Games**
   - `concurrency-lab`: round 2 targets computed by `sim.ts`.
   - `job-board`: round 2 targets computed by `jobs.ts`.
   - `cache-key`: leaks, hit rates and staleness computed by `cache.ts`, with the leaked answer shown.
   - `close-enough`: cosines and round 2 outcomes computed by `semanticCache.ts`.
   - `limit-setter`: predictions and targets computed by `ratelimit.ts`.
   - Tuning rounds give the same result for the same setting every time (fixed seeds).
7. **Manifest:** flip the Intermediate lessons to `available: true` and add their loaders.
8. **Review:** `data/topics/ai-app-engineering/reviews/intermediate.ts`, 10 questions as the curriculum describes, including one `match` question.

## Acceptance criteria
- All 5 Intermediate lessons can be completed on desktop and at 375px, each with its explanation, animation and playable game. The hub shows the level as available, with correct progress.
- Every latency, job outcome, hit rate, leak, wrong answer and rate-limit verdict a learner sees is computed, and tests prove the authored expectations match.
- Facts carry an `asOf` date and a docs URL. Simulated parts (traffic, the provider, prices) are labelled.
- The tuning rounds' sliders and toggles work by keyboard and touch at 360px, with no horizontal scroll.
- The Intermediate review works and saves its best score.
- Regression: one Phase 15 lesson, one lesson from each earlier topic, and one AI Agents game that uses `retry.ts`. No hydration warnings.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. Record:
- the simulator, jobs, cache, semantic cache and rate limiter APIs, and what Phase 17's `gateway.ts`, `cost.ts` and `launch.ts` can reuse,
- the facts that were hard to confirm, in Known issues,
- Intermediate inventory: slug, animation, GameId, max.
