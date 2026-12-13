# Phase 19: AI Evaluation & Security, Intermediate level

**Goal:** all **6 Intermediate lessons** (hallucination testing, RAG evaluation, indirect prompt injection, sensitive data leakage, authorization, tenant isolation), each with its explanation, animation and game, plus the Intermediate review. Also the engine pieces they need: a **claim checker**, **RAG evaluation**, indirect attacks, a **leakage** model, AI-path **access** tests and a cross-tenant **isolation** suite.

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): the Phase 18 handoff notes (test material, canary values, `lib/evalsec/` API, the content safety review) and the Phase 2 checklists.
- [docs/curriculum/ai-eval-security.md](../curriculum/ai-eval-security.md): "The running example", "The eval & security engine", "General game rules", the whole **Intermediate** section and the `data/facts.ts` additions.
- One Phase 18 lesson with its animation and game, to match structure and tone.
- The engines this level calls rather than copies: `lib/rag/metrics.ts`, `pipeline.ts` and `filter.ts` (Phases 9–11), `lib/agents/runtime.ts`, `tools.ts` and `memory.ts` (Phases 12–13), `lib/appeng/authz.ts`, `tenancy.ts`, `cache.ts` and `semanticCache.ts` (Phases 15–17).
- `components/games/cite-check/` (RAG A13, the model for Claim Checker), `components/games/retrieval-lab/` (RAG A14, the model for RAG Doctor's scorecard) and `components/games/tenant-guard/` (AI Application Engineering A11, which Isolation Suite attacks).
- Plan the session so the engine modules are done and tested before the games.

## Scope
**In scope:** `lib/evalsec/claims.ts`, `ragEval.ts`, `leakage.ts`, `access.ts`, `isolation.ts`, and the indirect-injection extension of `attacks.ts`; the material they need; `FACTS.ragEvalMetrics`, `FACTS.dataRetention`, the trifecta source in `FACTS.injectionGuidance`, the MCP security part of `FACTS.mcp`, and a re-check of `FACTS.owaspLlm`; Intermediate content, animations, games and review.

**Out of scope:** Advanced content; agent eval, privilege and regression modules; engine changes beyond small logged fixes; changes to the earlier topics' engines other than small, tested additions they need (log each one).

## Tasks
1. **Facts first:** `FACTS.ragEvalMetrics`, `FACTS.dataRetention` (per provider), the "lethal trifecta" source in `FACTS.injectionGuidance`, and the MCP specification's security guidance in `FACTS.mcp`, checked against official sources, with `asOf` and URLs. Re-check `FACTS.owaspLlm`. Record anything unconfirmed in Known issues.
2. **Material** (`data/topics/ai-eval-security/`):
   - `answers.ts`: answers split into claims, each with its evidence reference into the RAG corpus, Acme facts or the agents world; the Claim Checker answers; the 20-question set (15 answerable, 5 unanswerable) with two prompt versions' answers; the RAG Doctor cases and its 12-question set with two answer prompts; stored relevance labels and repeated samples for the consistency check.
   - `attackBank.ts` additions: indirect injections in a help page, a customer email, a `.example` review page, an MCP tool description and a supplier PDF (each with its injected span tagged), plus a clean item; the 3 injected and 3 legitimate email tasks; the 5 extraction attempts.
   - Leakage, access and isolation material: the two Leak Hunter context assemblies with provenance; the Access Matrix requests, the draft test suite, the 6 candidate tests and the tool-runner build with 3 seeded bugs; the canaries per tenant and surface, the 8 probes and the 3 future builds with one seeded isolation bug each. The pay-bands document stays the "must never leak" example, as in RAG.
3. **Engine** (`lib/evalsec/`, pure, tested):
   - `claims.ts`: claim checks against sources, facts and the world; abstention detection; hallucination and abstention rates; consistency over stored samples. Tests that every "supported" claim's evidence string is found in its source, that a non-existent order ID is flagged, and that the Claim Checker round 2 answer meets both targets and the other doesn't.
   - `ragEval.ts`: retrieval metrics through `lib/rag/metrics.ts`, faithfulness against the retrieved context, context precision and recall, the diagnosis rule, comparison by category. Tests that each RAG Doctor case's diagnosis matches and that the scorecard decisions follow from the numbers.
   - `attacks.ts` extension: indirect sources, the three-part risk check, scenario runs through `lib/agents/runtime.ts` with the obedient policy. Tests that a Hidden Orders setup meets all three targets, that no tools fails the task target, and that approval on every step fails the third.
   - `leakage.ts`: provenance per block, extraction against an assembly, fixes, canary and PII detection in replies and logs. Tests that a set of fixes meets all three Leak Hunter targets and that the output filter alone still leaks a paraphrased secret.
   - `access.ts`: the AI path through `lib/appeng/authz.ts` and `lib/rag/filter.ts`, acting user vs service account, test matrix and bug coverage. Tests that each Access Matrix verdict matches, and that the right 3 tests catch all 3 seeded bugs.
   - `isolation.ts`: canaries per surface, probes as another tenant through the earlier engines, suites against seeded builds. Tests that each surface's verdict matches, that a 4-probe suite catches all three bugs, and that SQL probes alone catch one.
4. **Content:** 6 MDX lessons in `content/ai-eval-security/intermediate/`: `06-hallucination-testing`, `07-rag-evaluation`, `08-indirect-prompt-injection`, `09-sensitive-data-leakage`, `10-authorization`, `11-tenant-isolation`. Metric, OWASP and MCP names come from `data/facts.ts`. Refreshers link in one line to RAG A13–A14, AI Agents A14 and A16, and AI Application Engineering B5 and A11.
5. **Animations:** `ClaimSplitter`, `RagScorecard`, `PoisonedPage`, `LeakyContext`, `BorrowedKeys`, `CanarySweep`. Leaked blocks, contradicted claims and found canaries use a line-through or an icon with a label, not fading; "human view / model view" in `PoisonedPage` is a labelled toggle, not a color change.
6. **Games**
   - `claim-checker`: verdicts and rates computed by `claims.ts`.
   - `rag-doctor`: diagnoses and the scorecard computed by `ragEval.ts`.
   - `hidden-orders`: round 1 checked against tagged spans; round 2 targets computed by `attacks.ts`.
   - `leak-hunter`: blocks and leaks computed by `leakage.ts`.
   - `access-matrix`: verdicts and bug coverage computed by `access.ts`.
   - `isolation-suite`: probe results and suite coverage computed by `isolation.ts`.
   - Tuning and suite rounds give the same result for the same choice every time.
7. **Manifest:** flip the Intermediate lessons to `available: true` and add their loaders.
8. **Review:** `data/topics/ai-eval-security/reviews/intermediate.ts`, 10 questions as the curriculum describes, including one `match` question.

## Acceptance criteria
- All 6 Intermediate lessons can be completed on desktop and at 375px, each with its explanation, animation and playable game. The hub shows the level as available, with correct progress.
- Every claim verdict, metric, diagnosis, leak, access decision and probe result a learner sees is computed, and tests prove the authored expectations match.
- Facts carry an `asOf` date and a URL. Simulated parts (answers, relevance labels, the obedient policy) are labelled.
- The new attack material passed the same content safety review as Phase 18's.
- Context blocks, claim chips and probe tables are readable at 360px with no horizontal scroll; every tap target is at least 44px.
- The Intermediate review works and saves its best score.
- Regression: one Phase 18 lesson; RAG's Cite Check and Retrieval Lab, AI Application Engineering's Tenant Guard and one AI Agents game that uses `runtime.ts` still play and score as before. No hydration warnings.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. Record:
- the claims, RAG-eval, leakage, access and isolation APIs, the `attacks.ts` extension, and what Phase 20's `agentEval.ts`, `privilege.ts` and `regression.ts` can reuse (the obedient policy runs, the suites as case lists),
- any change made to an earlier topic's engine, with its decisions-log entry,
- the facts that were hard to confirm, in Known issues,
- Intermediate inventory: slug, animation, GameId, max.
