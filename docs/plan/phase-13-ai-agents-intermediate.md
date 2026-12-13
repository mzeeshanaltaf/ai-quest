# Phase 13: AI Agents, Intermediate level

**Goal:** all **6 Intermediate lessons** (planning, memory, workflow patterns, routing, retries, human approval), each with its explanation, animation and game, plus the Intermediate review. Also the engine pieces they need: **plans**, **memory**, **workflows** on a simulated clock, a **router**, **retries** with backoff and idempotency, and **approval** rules.

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): the Phase 12 handoff notes (world shape, fixed "today", policy format, `lib/agents/` API) and the Phase 2 checklists.
- [docs/curriculum/ai-agents.md](../curriculum/ai-agents.md): "The running example", "The agent engine", "General game rules", the whole **Intermediate** section and the `data/facts.ts` additions.
- One Phase 12 lesson with its animation and game, to match structure and tone.
- `components/games/prompt-or-code/` (Prompt Engineering A11, the business-logic-in-code game, which Approval Desk builds on) and `components/games/filter-first/` (RAG I10, rule chips scored by a pure function).
- This phase has 6 lessons and 6 engine modules, more than any earlier topic phase. Plan the session so the engine modules are done and tested before the games.

## Scope
**In scope:** `lib/agents/plan.ts`, `memory.ts`, `workflow.ts`, `router.ts`, `retry.ts`, `approval.ts`; the world and task additions they need; `FACTS.sdkRetries`; Intermediate content, animations, games and review.

**Out of scope:** Advanced content; graphs, handoffs, MCP and the research pipeline; engine changes beyond small logged fixes.

## Tasks
1. **Facts first:** `FACTS.sdkRetries` for the official OpenAI, Anthropic and Google Python SDKs (default retries, which errors, how to change it), checked against official docs, with `asOf`. Record anything unconfirmed in Known issues.
2. **World and task additions:** the courier tool's seeded failure schedule; order `A-10533`'s partial return; the Intermediate tasks and policies; the routing requests with their stored labels and confidences; the chat snippets and long conversation for Remember This; the 10 logged proposals for the approval policy round.
3. **Engine** (`lib/agents/`, pure, tested):
   - `plan.ts`: validation (unknown tool, missing input, a step before its inputs exist, cycles), parallel groups, and replanning. Tests that each Plan It task's best plan passes and the flawed orders fail.
   - `memory.ts`: trimming strategies (drop oldest, summarise with stored summaries, pin facts in state) and a long-term store scoped by customer. Tests that only the pinning strategy keeps all three facts, and that one customer's store is never readable from another's session.
   - `workflow.ts`: sequential, parallel, conditional, loop and event-triggered runners on a simulated clock. Tests that parallel time is the slowest branch and cost is the sum.
   - `router.ts`: rules, the scripted classifier, threshold and fallback, misroute and fallback counts. Test that a threshold meets both Switchboard targets.
   - `retry.ts`: policies (max attempts, base, cap, jitter, retryable set, Retry-After), seeded failure schedules, idempotency keys, and the 50-client simulation. Tests that one setting meets all three Retry Tuner targets, jitter off breaks the peak-load target, and retries without a key can pay a refund twice.
   - `approval.ts`: rule chips over proposed calls, a pending queue, approve / edit / reject with resume through `state.ts` checkpoints. Tests that the Acme $100 rule comes from `data/scenarios/acme.ts`, and that a paused run resumed after approval matches an uninterrupted run.
4. **Content:** 6 MDX lessons in `content/ai-agents/intermediate/`: `06-planning`, `07-memory`, `08-workflow-patterns`, `09-routing`, `10-retries`, `11-human-approval`. The retry lesson reads SDK defaults from `FACTS.sdkRetries`.
5. **Animations:** `PlanBoard`, `MemoryShelves`, `FlowShapes`, `RouterSwitch`, `BackoffClock`, `ApprovalGate`. Struck-out plan steps and duplicate refunds use a line-through or an icon, not fading; locked memory shows a lock icon.
6. **Games**
   - `plan-it`: plans checked live by `plan.ts`; dependency wiring by tap as well as drag.
   - `remember-this`: round 1 uses `BinSorter`; round 2's surviving facts computed by `memory.ts`.
   - `pattern-picker`: round 2's times and costs computed by `workflow.ts`.
   - `switchboard`: misroutes and fallbacks computed live by `router.ts`.
   - `retry-tuner`: the three targets computed by `retry.ts` with a fixed seed.
   - `approval-desk`: right decisions computed from the world and Acme's rules; the policy round scored by a pure function, with a test that any policy letting a dangerous proposal through scores 0.
7. **Manifest:** flip the Intermediate lessons to `available: true` and add their loaders.
8. **Review:** `data/topics/ai-agents/reviews/intermediate.ts`, 10 questions as the curriculum describes, including one `match` question.

## Acceptance criteria
- All 6 Intermediate lessons can be completed on desktop and at 375px, each with its explanation, animation and playable game. The hub shows the level as available, with correct progress.
- Every plan verdict, surviving fact, time, cost, route, retry outcome and approval decision a learner sees is computed, and tests prove the authored expectations match.
- SDK facts carry an `asOf` date and a docs URL. Simulated parts (scripted choices, the failure schedule, the classifier's confidences) are labelled.
- Plan It's dependency wiring and Retry Tuner's settings work by keyboard and touch at 360px, with no horizontal scroll.
- The Intermediate review works and saves its best score.
- Regression: one Phase 12 lesson and one lesson from each earlier topic. No hydration warnings.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. Record:
- the plan, memory, workflow, router, retry and approval APIs, and what Phase 14's `graph.ts`, `handoffs.ts` and `research.ts` can reuse,
- the SDK facts that were hard to confirm, in Known issues,
- Intermediate inventory: slug, animation, GameId, max.
