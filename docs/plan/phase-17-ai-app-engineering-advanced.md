# Phase 17: AI Application Engineering, Advanced level & topic finish

**Goal:** all **5 Advanced lessons** (multi-tenancy, model routing, LLM gateways, cost optimization), ending in the **Production AI SaaS** capstone, plus the Advanced review. That completes AI Application Engineering. Then run the **quality bar for a new topic** over the whole topic.

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): the Phase 15 and 16 handoff notes, and the **quality bar for each new topic** in the Phase 5 notes.
- [docs/curriculum/ai-app-engineering.md](../curriculum/ai-app-engineering.md): "The running example", "The product engine", "General game rules", the whole **Advanced** section and the `data/facts.ts` additions.
- `components/games/research-builder/` (the AI Agents capstone game, the model for `launch-day`), `components/games/filter-first/` (RAG I10, whose tenant and permission filters A11 builds on) and `components/learn/TopicComplete.tsx`.
- `lib/rag/filter.ts` (filters inside the query) and the `lib/appeng/` modules from Phases 15–16, which the gateway and the capstone call.

## Scope
**In scope:** `lib/appeng/tenancy.ts`, `modelRouter.ts`, `gateway.ts`, `cost.ts`, `launch.ts`; the data they need; `FACTS.postgresRls` and `FACTS.gateways`, and a re-check of `FACTS.batchApis`; Advanced content, animations, games and review; the topic-complete experience; the quality pass for the whole topic; README and `CONTENT_UPDATED`.

**Out of scope:** the next topic (AI Evaluation & Security), deployment (Phase X), engine redesigns, running real PostgreSQL, Redis or gateway software in the browser.

## Tasks
1. **Facts:** `FACTS.postgresRls` (checked against the PostgreSQL docs) and `FACTS.gateways` (examples with docs URLs), with `asOf`. Re-check `FACTS.batchApis` for A14. Unconfirmed items go in Known issues.
2. **Data:** the in-memory multi-tenant tables for Tenant Guard (conversations, documents with embeddings, a cache); the 40-request eval set with stored, Illustrative per-model acceptability labels, difficulty labels and modality; the gateway incident day (Provider A outage, the `t-bikes` loop); the cost profiles and the traffic profile for Budget Cutter (token segments per request, cache and routing effects); the launch-day incidents.
3. **Engine** (`lib/appeng/`, pure, tested):
   - `tenancy.ts`: query objects rendered with `toSql()`, run with row-level security on or off; the leak checker. Tests that each Tenant Guard case's verdict matches, and that the shown SQL comes from the object that runs.
   - `modelRouter.ts`: rules, the scripted classifier, the cascade with a validation check, provider fallback, per-tenant policy; quality, cost and p95 latency over the eval set. Tests that one strategy meets all three Route Planner targets, all-small fails quality and all-large fails cost.
   - `gateway.ts`: configuration, routing through `modelRouter.ts`, retries with `lib/agents/retry.ts`, per-tenant budgets and limits through `ratelimit.ts`, caching through `cache.ts`, the usage log; incident replay. Tests that a configuration meets all three Gateway Config targets, and that no fallback, or no per-tenant budget, each fails one.
   - `cost.ts`: cost per request from segments and prices, the levers and their interactions, cost per tenant and plan. Tests that a set of levers meets all three Budget Cutter targets, "small model for everything" fails quality, and prompt caching saves less after trimming.
   - `launch.ts`: stage picks → configuration → the 6 incidents through the other modules. Tests that the best picks handle every incident and each wrong pick breaks at least one.
4. **Content:** 5 MDX lessons in `content/ai-app-engineering/advanced/`: `11-multi-tenancy`, `12-model-routing`, `13-llm-gateways`, `14-cost-optimization`, `15-production-saas`. SQL and gateway conventions come from `FACTS.postgresRls` and `FACTS.gateways`. Lesson 15 is the capstone: it walks the whole stack and names the lesson each part came from (linking to it).
5. **Animations:** `TenantTower`, `ModelSwitchyard`, `GatewayHub`, `CostWaterfall`, `SaasStack`. Rows, routes, log lines and costs come from the engine. Leaked rows and dropped levers use a line-through and an icon.
6. **Games**
   - `tenant-guard`: verdicts and leaked rows from `tenancy.ts`.
   - `route-planner`: round 2 targets computed by `modelRouter.ts`, the quality labels marked Illustrative.
   - `gateway-config`: round 1 uses `BinSorter`; round 2 targets computed by `gateway.ts`.
   - `budget-cutter`: cost, quality and latency computed by `cost.ts`.
   - `launch-day`: 6 stage picks, then 6 incidents whose outcomes follow from the picks through `launch.ts`.
7. **Manifest and review:** flip the Advanced lessons to available. Add `reviews/advanced.ts` (10 questions, including 2 capstone scenarios tagged `production-saas`).
8. **Topic complete:** the hub shows "Topic complete" after all 15 lessons, with "Up next: AI Evaluation & Security (coming soon)". Check the AI Agents card points to AI Application Engineering as live.
9. **Quality pass over all 15 lessons** (the Phase 5 quality bar):
   - Accuracy: every provider, standard and library claim against official docs; `data/facts.ts` values with `asOf`; simulated parts labelled (traffic, the provider, timings, prices, quality labels, the toy signature); every "correct" answer in a game really correct. Record anything a human expert should check in Known issues, especially the security advice in B4, B5 and A11.
   - Safety in content: no game rewards a key in the browser, a tenant or user ID from the request body, a permission decided by the model, or a cache shared across tenants.
   - Keyboard: every game playable to the end, including the tuning rounds; move-on buttons carry `data-focus-next`; feedback goes through `Feedback`.
   - Color never the only signal (pass/fail states, leaks, wrong answers, dead letters); AA contrast (audit with reduced motion on); struck through, not faded.
   - Reduced motion: static frames under both settings.
   - Mobile: no horizontal scroll at 360–414px, 44px targets, a tap alternative for every drag; SSE bytes, SQL, tokens and log tables readable on a phone (code blocks scroll inside their box).
   - Performance: games lazy; product data, traffic and engine only in game and animation chunks; Lighthouse Performance and Accessibility ≥ 90 on an AI Application Engineering lesson.
   - SEO: lessons have title, description and canonical and no `openGraph`; the sitemap and share cards include the topic.
10. **Finish:** bump `CONTENT_UPDATED` in `lib/seo.ts`; update the README's topic list; update the landing copy that names the live topics.
11. **Tests:** the engine modules, the five games' logic, the review references, and the full-topic manifest checks (all 15 available).

## Acceptance criteria
- All 15 AI Application Engineering lessons and 3 reviews can be completed, ending in "Topic complete". Each lesson has its explanation, animation and playable game.
- The capstone's outcomes follow from the learner's stage picks, and its explanations name the responsible stage.
- Every verdict, rate, leak, route, log line and cost in the topic is computed by `lib/appeng/`, and the tests prove the authored expectations match.
- The quality bar's items are all ticked for this topic, with exceptions recorded in Known issues.
- `/progress` and the arcade cover all five topics; the arcade plays all 15 AI Application Engineering games and records best scores.
- Regression on one lesson from each level of AI Agents, and one lesson from each earlier topic. No hydration warnings.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. In the handoff notes, include the complete AI Application Engineering inventory (lessons, animations, games, IDs, max scores) and the final `lib/appeng/` API. Set "Next up" to Phase 18, [AI Evaluation & Security: setup & Beginner](phase-18-ai-eval-security-beginner.md); its curriculum and plans are already written.
