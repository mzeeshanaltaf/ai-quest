# Project Status: AI Quest

> Update this file at the end of every session (`/end-phase`). See the session workflow in [CLAUDE.md](CLAUDE.md).

**Next up:** Phase 49, [Publish videos: the rest of RAG, AI Agents Beginner and Intermediate](docs/plan/phase-49-publish-rag-and-ai-agents.md). Run `/start-phase 49` **after 1:00 PM in Pakistan on 2027-01-03**, when the YouTube quota resets: Phases 47 and 48 used about 9,150 of the 10,000 units of the day that began 2027-01-02 at 1:00 PM. 35 of the 102 lesson videos are public and linked; Phases 49 to 52 upload the other 67, one batch per session and quota day, and link them ([guide](docs/plan/publishing-videos.md)). All 24 app phases are built and the app is **live at https://aiquest.zeeshanai.cloud**. Still open outside the video phases: the Phase 24 carry-over (the lesson flow on real phones, with a screen reader, by keyboard only, and in Safari and Firefox) and follow-ups in the handoff notes: refine the feedback questions from real data, add Pathfinder's "Learn in depth" links (in the Pathfinder repo) and get a human review of the lesson content. Any new work is a numbered phase of its own: add a plan file first.
**Last updated:** 2027-01-02 (Phase 48: 18 videos uploaded and linked, 35 in total)

## Phase overview
| # | Phase | Status | Session date |
|---|---|---|---|
| 1 | [Scaffold, design system & landing page](docs/plan/phase-1-scaffold-and-landing.md) | ✅ Done | 2026-12-13 |
| 2 | [Lesson engine & Beginner level](docs/plan/phase-2-lesson-engine-and-beginner.md) | ✅ Done | 2026-12-13 |
| 3 | [Intermediate level](docs/plan/phase-3-intermediate-level.md) | ✅ Done | 2026-12-13 |
| 4 | [Advanced level, progress dashboard & arcade](docs/plan/phase-4-advanced-level-and-progress.md) | ✅ Done | 2026-12-13 |
| 5 | [Polish & feedback hooks](docs/plan/phase-5-polish.md) | ✅ Done | 2026-12-13 |
| 6 | [Prompt Engineering: setup & Beginner](docs/plan/phase-6-prompt-engineering-beginner.md) | ✅ Done | 2026-12-13 |
| 7 | [Prompt Engineering: Intermediate](docs/plan/phase-7-prompt-engineering-intermediate.md) | ✅ Done | 2026-12-13 |
| 8 | [Prompt Engineering: Advanced & topic finish](docs/plan/phase-8-prompt-engineering-advanced.md) | ✅ Done | 2026-12-14 |
| 9 | [RAG: setup & Beginner](docs/plan/phase-9-rag-beginner.md) | ✅ Done | 2026-12-14 |
| 10 | [RAG: Intermediate](docs/plan/phase-10-rag-intermediate.md) | ✅ Done | 2026-12-14 |
| 11 | [RAG: Advanced & topic finish](docs/plan/phase-11-rag-advanced.md) | ✅ Done | 2026-12-14 |
| 12 | [AI Agents: setup & Beginner](docs/plan/phase-12-ai-agents-beginner.md) | ✅ Done | 2026-12-16 |
| 13 | [AI Agents: Intermediate](docs/plan/phase-13-ai-agents-intermediate.md) | ✅ Done | 2026-12-16 |
| 14 | [AI Agents: Advanced & topic finish](docs/plan/phase-14-ai-agents-advanced.md) | ✅ Done | 2026-12-16 |
| 15 | [AI Application Engineering: setup & Beginner](docs/plan/phase-15-ai-app-engineering-beginner.md) | ✅ Done | 2026-12-16 |
| 16 | [AI Application Engineering: Intermediate](docs/plan/phase-16-ai-app-engineering-intermediate.md) | ✅ Done | 2026-12-17 |
| 17 | [AI Application Engineering: Advanced & topic finish](docs/plan/phase-17-ai-app-engineering-advanced.md) | ✅ Done | 2026-12-17 |
| 18 | [AI Evaluation & Security: setup & Beginner](docs/plan/phase-18-ai-eval-security-beginner.md) | ✅ Done | 2026-12-18 |
| 19 | [AI Evaluation & Security: Intermediate](docs/plan/phase-19-ai-eval-security-intermediate.md) | ✅ Done | 2026-12-18 |
| 20 | [AI Evaluation & Security: Advanced & topic finish](docs/plan/phase-20-ai-eval-security-advanced.md) | ⚠️ Done with carry-overs | 2026-12-18 |
| 21 | [AI Observability: setup & Beginner](docs/plan/phase-21-ai-observability-beginner.md) | ✅ Done | 2026-12-19 |
| 22 | [AI Observability: Intermediate](docs/plan/phase-22-ai-observability-intermediate.md) | ✅ Done | 2026-12-19 |
| 23 | [AI Observability: Advanced & path finish](docs/plan/phase-23-ai-observability-advanced.md) | ✅ Done | 2026-12-19 |
| 24 | [Deployment](docs/plan/phase-24-deploy.md) | ⚠️ Done with carry-overs | 2026-12-21 |
| 25 | [Lesson videos: setup](docs/plan/phase-25-lesson-videos-setup.md) | ✅ Done | 2026-12-25 |
| 26 | [Videos: LLM Fundamentals, Beginner](docs/plan/phase-26-llm-fundamentals-beginner-videos.md) | ✅ Done | 2026-12-25 |
| 27 | [Videos: LLM Fundamentals, Intermediate](docs/plan/phase-27-llm-fundamentals-intermediate-videos.md) | ✅ Done | 2026-12-25 |
| 28 | [Videos: LLM Fundamentals, Advanced](docs/plan/phase-28-llm-fundamentals-advanced-videos.md) | ✅ Done | 2026-12-25 |
| 29 | [Videos: Prompt Engineering, Beginner](docs/plan/phase-29-prompt-engineering-beginner-videos.md) | ✅ Done | 2026-12-26 |
| 30 | [Videos: Prompt Engineering, Intermediate](docs/plan/phase-30-prompt-engineering-intermediate-videos.md) | ✅ Done | 2026-12-26 |
| 31 | [Videos: Prompt Engineering, Advanced](docs/plan/phase-31-prompt-engineering-advanced-videos.md) | ✅ Done | 2026-12-26 |
| 32 | [Videos: RAG, Beginner](docs/plan/phase-32-rag-beginner-videos.md) | ✅ Done | 2026-12-26 |
| 33 | [Videos: RAG, Intermediate](docs/plan/phase-33-rag-intermediate-videos.md) | ✅ Done | 2026-12-26 |
| 34 | [Videos: RAG, Advanced](docs/plan/phase-34-rag-advanced-videos.md) | ✅ Done | 2026-12-27 |
| 35 | [Videos: AI Agents, Beginner](docs/plan/phase-35-ai-agents-beginner-videos.md) | ✅ Done | 2026-12-27 |
| 36 | [Videos: AI Agents, Intermediate](docs/plan/phase-36-ai-agents-intermediate-videos.md) | ✅ Done | 2026-12-27 |
| 37 | [Videos: AI Agents, Advanced](docs/plan/phase-37-ai-agents-advanced-videos.md) | ✅ Done | 2026-12-27 |
| 38 | [Videos: AI Application Engineering, Beginner](docs/plan/phase-38-ai-app-engineering-beginner-videos.md) | ✅ Done | 2026-12-27 |
| 39 | [Videos: AI Application Engineering, Intermediate](docs/plan/phase-39-ai-app-engineering-intermediate-videos.md) | ✅ Done | 2026-12-27 |
| 40 | [Videos: AI Application Engineering, Advanced](docs/plan/phase-40-ai-app-engineering-advanced-videos.md) | ✅ Done | 2026-12-27 |
| 41 | [Videos: AI Evaluation & Security, Beginner](docs/plan/phase-41-ai-eval-security-beginner-videos.md) | ✅ Done | 2026-12-27 |
| 42 | [Videos: AI Evaluation & Security, Intermediate](docs/plan/phase-42-ai-eval-security-intermediate-videos.md) | ✅ Done | 2026-12-27 |
| 43 | [Videos: AI Evaluation & Security, Advanced](docs/plan/phase-43-ai-eval-security-advanced-videos.md) | ✅ Done | 2026-12-27 |
| 44 | [Videos: AI Observability, Beginner](docs/plan/phase-44-ai-observability-beginner-videos.md) | ✅ Done | 2026-12-27 |
| 45 | [Videos: AI Observability, Intermediate](docs/plan/phase-45-ai-observability-intermediate-videos.md) | ✅ Done | 2026-12-27 |
| 46 | [Videos: AI Observability, Advanced](docs/plan/phase-46-ai-observability-advanced-videos.md) | ✅ Done | 2026-12-28 |
| 47 | [Show the lesson videos in the app](docs/plan/phase-47-publish-lesson-videos.md) | ✅ Done | 2027-01-02 |
| 48 | [Publish videos: Prompt Engineering and the first half of RAG](docs/plan/phase-48-publish-prompt-engineering-and-rag.md) | ✅ Done | 2027-01-02 |
| 49 | [Publish videos: the rest of RAG, AI Agents Beginner and Intermediate](docs/plan/phase-49-publish-rag-and-ai-agents.md) | ⬜ Not started | |
| 50 | [Publish videos: AI Agents Advanced, AI Application Engineering Beginner and Intermediate](docs/plan/phase-50-publish-ai-agents-and-app-engineering.md) | ⬜ Not started | |
| 51 | [Publish videos: AI Application Engineering Advanced, AI Evaluation & Security Beginner and Intermediate](docs/plan/phase-51-publish-app-engineering-and-eval-security.md) | ⬜ Not started | |
| 52 | [Publish videos: AI Evaluation & Security Advanced, AI Observability](docs/plan/phase-52-publish-eval-security-and-observability.md) | ⬜ Not started | |

Status legend: ⬜ Not started · 🟨 In progress · ✅ Done · ⚠️ Done with carry-overs

## Phase checklists

### Phase 1: Scaffold, design system & landing page
- [x] Next.js scaffold (via a temp folder), dependencies, scripts, Vitest, git initialised
- [x] Design tokens (`globals.css` @theme), `lib/palette.ts`, UI primitives, Logo, Header, Footer
- [x] `app/layout.tsx` with fonts, `lib/seo.ts` metadata, env-gated Umami
- [x] `data/types.ts`, `data/curriculum.ts` (7 topics, summaries verbatim from Pathfinder)
- [x] `store/progress.ts` + `lib/progress.ts` selectors + `useHydrated` / `useReducedMotionPref` + tests
- [x] `lib/tokenizer.ts` (lazy o200k_base) + tests
- [x] Landing page (all sections + live TokenChipper + Continue island)
- [x] `/learn` path page; `/learn/[topic]` placeholder; `/progress` placeholder; 404
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 2: Lesson engine & Beginner level
- [x] MDX pipeline + step-index mechanism verified under `next build` (recorded in CLAUDE.md)
- [x] Topic manifest (all 15 lessons' metadata) + loader map + topic registry
- [x] LessonPlayer, Step, Check (mcq / true-false / order / match), Callout, Analogy, KeyTerms, Reveal, LessonHeader, LessonNav
- [x] AnimFrame kit; GameShell kit + game registry
- [x] Topic hub (`/learn/[topic]`), lesson route, review route
- [x] Beginner lessons 01–05 (MDX)
- [x] Animations: NextTokenLoop, TokenStream, BpeMerges, ContextSlide, FactCheckSweep
- [x] Games: next-token-roulette, token-ninja, merge-master, context-packer, fact-or-fabrication
- [x] Beginner review (10 questions); `data/facts.ts` started
- [x] Tests; "how to add a lesson / animation / game" checklist in the handoff notes
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 3: Intermediate level
- [x] `lib/sampling.ts` (ported `distribution` + topK + sample) + tests
- [x] Intermediate lessons 06–11 (MDX)
- [x] Animations: TrainVsInfer, EmbeddingSpace, SoftmaxBars, NucleusCut, StrawberryTokens, RequestRoundTrip
- [x] Games: latency-race, embedding-galaxy, turn-the-dial (+ top-p mode), limit-or-not, api-playground
- [x] Intermediate review; facts added with `asOf`
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 4: Advanced level, progress dashboard & arcade
- [x] Advanced lessons 12–15 (MDX)
- [x] Animations: TransformerFlow, DataRoutes, PatchTokens, SelectionFunnel
- [x] Games: attention-beams (+ pipeline round), host-or-hosted, modality-match, model-matchmaker
- [x] Advanced review; "Topic complete" card
- [x] `/progress` dashboard with export / import (with preview) / reset
- [x] Arcade (`/learn/[topic]/arcade`)
- [x] Progress touches: header indicator, landing Continue, `/learn` %
- [x] Inventory of lessons, animations and games in the handoff notes
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 5: Polish & feedback hooks
- [x] Content and accuracy pass (`data/facts.ts` re-verified, `asOf` updated)
- [x] Accessibility (keyboard games, ARIA, contrast, reduced motion) and mobile pass
- [x] Performance (lazy chunks, Lighthouse ≥ 90)
- [x] SEO/social: metadata, OG images, sitemap, robots, manifest, icons
- [x] Error states + localStorage-unavailable fallback
- [x] Per-lesson feedback (Umami events) + footer feedback link
- [x] README
- [x] Acceptance criteria verified on a local production build

### Phase 6: Prompt Engineering, setup & Beginner
- [x] Two live topics: manifest (12 lessons), registry, loaders, curriculum status, GameIds; every topic-listing screen checked
- [x] `topics.test.ts` runs for every live topic; landing copy updated
- [x] `a` styling in `mdx-components.tsx`; Acme scenario file; `BinSorter` and `Choice` moved to the kit
- [x] Beginner lessons 01–04 (MDX)
- [x] Animations: PromptSharpen, SystemPin, ShotsToPattern, TemplateFill
- [x] Games: brief-the-bot, system-or-user, example-picker, template-doctor
- [x] Beginner review; `FACTS.promptCaching` with `asOf`
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 7: Prompt Engineering, Intermediate
- [x] `FACTS.structuredOutputs` and `FACTS.pydantic`, verified with `asOf`
- [x] `lib/jsonSchema.ts` (subset validator) and `lib/pydanticSim.ts` + tests
- [x] Intermediate lessons 05–08 (MDX)
- [x] Animations: ConstrainedDecode, SchemaCheck, ValidateGate, ValidationLayers
- [x] Games: parse-or-fail, schema-smith, validation-station, guard-the-pipeline (verdicts computed, tested)
- [x] Intermediate review
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 8: Prompt Engineering, Advanced & topic finish
- [x] Advanced lessons 09–12 (MDX), lesson 12 the capstone
- [x] Animations: PromptBloat, VersionTimeline, RuleSplit, SupportPipeline
- [x] Games: prompt-diet, ship-or-rollback, prompt-or-code, support-builder
- [x] Advanced review; "Topic complete" with RAG up next
- [x] Quality bar for a new topic, over all 12 lessons
- [x] `CONTENT_UPDATED`, README, inventory in the handoff notes
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 9: RAG, setup & Beginner
- [x] Three live topics: manifest (15 lessons), registry, loaders, curriculum status, GameIds; every topic-listing screen checked; `topics.test.ts` sizes `[5, 5, 5]`
- [x] Acme facts moved to `data/scenarios/acme.ts`
- [x] Corpus and question bank (`data/topics/rag/`) + tests (token counts, evidence IDs)
- [x] `lib/rag/` core: `vectors`, `toyEmbed`, `chunk`, `search` + tests
- [x] `FACTS.embeddings` with `asOf`
- [x] Beginner lessons 01–05 (MDX)
- [x] Animations: RagFlow, ChunkSlicer, EmbedTwice, CosineCompass, GroundedOrNot
- [x] Games: pipeline-detective, chunk-chopper, same-space, top-k-tuner, stay-grounded (verdicts computed, tested)
- [x] Beginner review
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 10: RAG, Intermediate
- [x] `FACTS.vectorStores` and `FACTS.parsingTools`, verified with `asOf`
- [x] Corpus additions (raw extractions, layout boxes, OCR text, full metadata)
- [x] `lib/rag/clean.ts`, `ann.ts`, `filter.ts` + tests
- [x] Intermediate lessons 06–10 (MDX)
- [x] Animations: ParseLayers, ChunkTags, VectorRecord, GraphHop, FilterFunnel
- [x] Games: clean-the-extract, tag-the-chunk, index-keeper, graph-hopper, filter-first (verdicts computed, tested)
- [x] Intermediate review
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 11: RAG, Advanced & topic finish
- [x] Hybrid part of `FACTS.vectorStores`, `FACTS.rerankers`, `FACTS.citations`, verified with `asOf`
- [x] `lib/rag/bm25.ts`, `fusion.ts`, `rerank.ts`, `metrics.ts`, `pipeline.ts` + tests
- [x] Advanced lessons 11–15 (MDX), lesson 15 the capstone
- [x] Animations: TwoListsMerge, RerankShuffle, CiteTrail, RecallMeter, KnowledgePipeline
- [x] Games: hybrid-blender, rerank-race, cite-check, retrieval-lab, knowledge-builder
- [x] Advanced review; "Topic complete" with AI Agents up next
- [x] Quality bar for a new topic, over all 15 lessons
- [x] `CONTENT_UPDATED`, README, inventory in the handoff notes
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 12: AI Agents, setup & Beginner
- [x] Four live topics: manifest (16 lessons), registry, loaders, curriculum status, GameIds; every topic-listing screen checked; `topics.test.ts` sizes `[5, 6, 5]`
- [x] World, tools and task bank (`data/topics/ai-agents/`) + tests (fixed "today", schemas, expected outcomes)
- [x] `lib/agents/` core: `types`, `tools`, `runtime`, `state`, `tokens` + tests
- [x] `FACTS.toolCalling` and `FACTS.reasoning` with `asOf`; `ToolCallFields`
- [x] Beginner lessons 01–05 (MDX)
- [x] Animations: ToolHandshake, CallRoundTrip, LoopOrbit, ThinkActObserve, StateLedger
- [x] Games: tool-or-talk, call-builder, loop-runner, next-move, state-keeper (runs computed, tested)
- [x] Beginner review
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 13: AI Agents, Intermediate
- [x] `FACTS.sdkRetries`, verified with `asOf`
- [x] World and task additions (failure schedule, routing labels, memory snippets, logged proposals)
- [x] `lib/agents/plan.ts`, `memory.ts`, `workflow.ts`, `router.ts`, `retry.ts`, `approval.ts` + tests
- [x] Intermediate lessons 06–11 (MDX)
- [x] Animations: PlanBoard, MemoryShelves, FlowShapes, RouterSwitch, BackoffClock, ApprovalGate
- [x] Games: plan-it, remember-this, pattern-picker, switchboard, retry-tuner, approval-desk (verdicts computed, tested)
- [x] Intermediate review
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 14: AI Agents, Advanced & topic finish
- [x] `FACTS.frameworks` and `FACTS.mcp`, verified with `asOf`
- [x] Simulated web (`web.ts`), `web_search` and `fetch_page`
- [x] `lib/agents/graph.ts`, `handoffs.ts`, `mcp.ts`, `research.ts` + tests
- [x] Advanced lessons 12–16 (MDX), lesson 16 the capstone
- [x] Animations: GraphRun, HandoffRelay, McpPlug, PrimitiveTrio, ResearchPipeline
- [x] Games: graph-wire, handoff-hub, mcp-connect, primitive-sort, research-builder
- [x] Advanced review; "Topic complete" with AI Application Engineering up next
- [x] Quality bar for a new topic, over all 16 lessons
- [x] `CONTENT_UPDATED`, README, inventory in the handoff notes
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 15: AI Application Engineering, setup & Beginner
- [x] Five live topics: manifest (15 lessons), registry, loaders, curriculum status, GameIds; every topic-listing screen checked; `topics.test.ts` sizes `[5, 5, 5]`
- [x] Latency model moved to `lib/latency.ts`; Latency Race reads it
- [x] Acme Assist product data (`data/topics/ai-app-engineering/product.ts`) + tests (fixed "now", schemas, one tenant per user)
- [x] `lib/appeng/` core: `types`, `api`, `sse`, `errors`, `auth`, `authz` + tests
- [x] `FACTS.streaming`, `providerErrors`, `auth` and `webStack` with `asOf`
- [x] Beginner lessons 01–05 (MDX)
- [x] Animations: EndpointBlueprint, StreamRace, FallbackLadder, BadgeCheckpoint, PermissionGate
- [x] Games: contract-check, stream-stitcher, fail-gracefully, badge-check, who-can (verdicts computed, tested)
- [x] Beginner review
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 16: AI Application Engineering, Intermediate
- [x] `FACTS.queues`, `batchApis`, `redis` and `rateLimits`, verified with `asOf`; `webStack` async clients re-checked (and `asyncio` names added)
- [x] Traffic, request logs and cache questions (`traffic.ts`, `cacheQuestions.ts`)
- [x] `lib/appeng/sim.ts`, `jobs.ts`, `cache.ts`, `semanticCache.ts`, `ratelimit.ts` + tests
- [x] Intermediate lessons 06–10 (MDX)
- [x] Animations: EventLoopJuggle, JobConveyor, CacheShelf, MeaningMatch, TokenBucket
- [x] Games: concurrency-lab, job-board, cache-key, close-enough, limit-setter (targets computed, tested)
- [x] Intermediate review
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 17: AI Application Engineering, Advanced & topic finish
- [x] `FACTS.postgresRls` and `FACTS.gateways`, verified with `asOf`; `batchApis` re-checked
- [x] Tenancy tables, eval set, incident day, cost profiles, launch-day incidents
- [x] `lib/appeng/tenancy.ts`, `modelRouter.ts`, `gateway.ts`, `cost.ts`, `launch.ts` + tests
- [x] Advanced lessons 11–15 (MDX), lesson 15 the capstone
- [x] Animations: TenantTower, ModelSwitchyard, GatewayHub, CostWaterfall, SaasStack
- [x] Games: tenant-guard, route-planner, gateway-config, budget-cutter, launch-day
- [x] Advanced review; "Topic complete" with AI Evaluation & Security up next
- [x] Quality bar for a new topic, over all 15 lessons
- [x] `CONTENT_UPDATED`, README, inventory in the handoff notes
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 18: AI Evaluation & Security, setup & Beginner
- [x] Six live topics: manifest (17 lessons), registry, loaders, curriculum status, GameIds; every topic-listing screen checked; `topics.test.ts` sizes `[5, 6, 6]`
- [x] Test material (`cases.ts`, `judgeLabels.ts`, `attackBank.ts`) + tests; content safety review of the attack bank
- [x] `lib/evalsec/` core: `types`, `dataset`, `judge`, `attacks`, `guardrails` + tests
- [x] `FACTS.evalTools`, `llmJudge`, `owaspLlm`, `injectionGuidance` and `guardrailTools` with `asOf`
- [x] Beginner lessons 01–05 (MDX)
- [x] Animations: CaseDeck, JudgeBench, InjectionOverride, RuleDisguises, GuardrailGates
- [x] Games: case-builder, judge-the-judge, injection-inspector, jailbreak-lab, guardrail-tuner (verdicts computed, tested)
- [x] Beginner review
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 19: AI Evaluation & Security, Intermediate
- [x] `FACTS.ragEvalMetrics`, `dataRetention`, the trifecta source and MCP security guidance, verified with `asOf`; `owaspLlm` re-checked (2026 entry pages read)
- [x] Answers with claims, indirect injections, leakage, access and isolation material; content safety review
- [x] `lib/evalsec/claims.ts`, `ragEval.ts`, `leakage.ts`, `access.ts`, `isolation.ts` and `indirect.ts` (the `attacks.ts` extension) + tests
- [x] Intermediate lessons 06–11 (MDX)
- [x] Animations: ClaimSplitter, RagScorecard, PoisonedPage, LeakyContext, BorrowedKeys, CanarySweep
- [x] Games: claim-checker, rag-doctor, hidden-orders, leak-hunter, access-matrix, isolation-suite (verdicts computed, tested)
- [x] Intermediate review
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 20: AI Evaluation & Security, Advanced & topic finish
Carry-overs: lessons from the other topics were not opened in a browser, the 1280px width was not checked, and no lesson was completed with its game played (see Not checked).
- [x] `FACTS.agentEval`, verified with `asOf`; MCP security and `owaspLlm` re-checked
- [x] Agent runs, agent attacks, permission task bank, releases; content safety review
- [x] `lib/evalsec/agentEval.ts`, `privilege.ts`, `regression.ts` and the agent-attack extension + tests
- [x] Advanced lessons 12–17 (MDX), lesson 17 the topic's release gate
- [x] Animations: TaskScoreboard, CallDiff, PathReplay, HijackedAgent, BlastRadius, ReleaseGate
- [x] Games: task-grader, call-auditor, trace-review, abuse-drill, permission-trim, release-gate
- [x] Advanced review; "Topic complete" with AI Observability up next
- [x] Quality bar for a new topic, over all 17 lessons
- [x] `CONTENT_UPDATED`, README, inventory in the handoff notes
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 21: AI Observability, setup & Beginner
- [x] Seven live topics, none "soon": manifest (12 lessons), registry, loaders, curriculum status, GameIds; every topic-listing screen checked; `topics.test.ts` sizes `[4, 4, 4]`
- [x] Traffic day (`traffic.ts`), Beginner traces and tickets + tests; generation time measured against the budget
- [x] `lib/obs/` core: `types`, `trace`, `instrument`, `logs`, `traffic` + tests
- [x] First parts of `FACTS.otel`, `genaiSemconv`, `otelGenaiInstrumentation`, `observabilityPlatforms` with `asOf`
- [x] Beginner lessons 01–04 (MDX)
- [x] Animations: SpanWaterfall, AgentTraceTree, RetrievalSpan, LogTrail
- [x] Games: trace-detective, span-inspector, chunk-trail, log-sleuth (answers computed, tested)
- [x] Beginner review
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 22: AI Observability, Intermediate
- [x] `FACTS.otel` completed and `FACTS.slo` added, verified with `asOf`; provider usage fields checked
- [x] Stubbed incidents filled in; labelled incidents and the provider usage report
- [x] `lib/obs/metrics.ts`, `spend.ts`, `outcomes.ts`, `alerts.ts`, `otel.ts` + tests
- [x] Intermediate lessons 05–08 (MDX)
- [x] Animations: TailLatency, TokenMeter, OutcomeFunnel, CollectorPipeline
- [x] Games: p95-hunter, spend-watch, alert-desk, collector-config (answers computed, tested)
- [x] Intermediate review
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 23: AI Observability, Advanced & path finish
- [x] `FACTS.genaiSemconv` and `observabilityPlatforms` completed, verified with `asOf`; `otel` re-checked
- [x] Tool runs, disputed-refund audit log, Night Shift material
- [x] `lib/obs/semconv.ts`, `toolLog.ts`, `audit.ts`, `incident.ts` + tests
- [x] Advanced lessons 09–12 (MDX), lesson 12 the topic's and the path's close
- [x] Animations: SharedNames, ToolLedger, HashChain, FullVisibility
- [x] Games: attribute-fixer, replay-desk, audit-trail, night-shift
- [x] Advanced review; "Topic complete" with the path-complete message
- [x] Quality bar for a new topic, over all 12 lessons
- [x] `CONTENT_UPDATED`, README, inventory in the handoff notes; deployment phase numbered (24)
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 24: Deployment
- [x] Release check: lint, typecheck, 1,351 tests, build; lesson flow walked in Chrome at 375px; Lighthouse on production
- [x] Facts: all 46 entries carry `asOf: 2026-12` (read 2026-12-13 to 12-19); not re-fetched (see Decisions log)
- [x] Coolify app `ai-quest` (Railpack), env vars, domain `aiquest.zeeshanai.cloud`, DNS `A` record, Let's Encrypt certificate
- [x] `.github/workflows/deploy.yml` + repo secrets `COOLIFY_API_TOKEN`, `COOLIFY_APP_UUID`
- [x] Umami website for the new domain (created by the owner), its two `NEXT_PUBLIC_UMAMI_*` variables set in Coolify as build-time variables (2026-12-21); they take effect with the next deploy
- [x] `/about` page (`app/about/page.tsx`), linked from the footer, in the sitemap, 100 in all four Lighthouse categories, no axe violations at 375 and 1280px
- [x] The first push to `main` (commit `1653c9b`) triggered a green GitHub Action ("Attempt 1 -> HTTP 200", 12 s) and queued the Coolify deploy
- [x] README (Deployment section) and CLAUDE.md updated
- [x] Second push (`9653d8e`): Action green, build live after about 7 minutes; the live HTML has the Umami script, `/about` is in the sitemap (140 URLs), and a page view from the live site reaches Umami (`POST /api/send` returned 200, no console messages). Lighthouse 100 in all four categories on `/about` and on `tokens`.
- [x] Release-end verification: lint, typecheck, 1,351 tests and build pass; all 140 sitemap URLs return 200 on the live domain; canonicals and share-image URLs use the live domain
- [x] Carry-overs 1 and 2, both confirmed by the owner (closed 2026-12-28): a `lesson-feedback` event arrives in Umami, and the share images look good

### Phase 25: Lesson videos, setup
- [x] Shared kit in `C:\Users\Zeeshan\.explainroo\videos\_ai-quest\`, with `new-video.mjs` tried on a throwaway project
- [x] Acceptance criteria verified; pilot unchanged

### Phase 26: Videos: LLM Fundamentals, Beginner
- [x] Videos made: What LLMs are, Tokenization, Context window, Hallucination
- [x] Batch reviewed by the owner and approved without notes
- [x] Tracker updated

### Phase 27: Videos: LLM Fundamentals, Intermediate
- [x] Videos made: Inference, Embeddings, Temperature, Top-p, Model limitations, Talking to LLM APIs
- [x] Batch reviewed by the owner and notes fixed (one note: how "API" is pronounced)
- [x] Tracker updated

### Phase 28: Videos: LLM Fundamentals, Advanced
- [x] Videos made: Inside the Transformer, Open models, Multimodal models, Model selection
- [x] Batch reviewed by the owner and approved without notes
- [x] Tracker updated

### Phase 29: Videos: Prompt Engineering, Beginner
- [x] Videos made: User prompts, System instructions, Few-shot prompting, Prompt templates
- [x] Batch reviewed by the owner and approved without notes
- [x] Tracker updated

### Phase 30: Videos: Prompt Engineering, Intermediate
- [x] Videos made: Structured outputs, JSON Schema, Pydantic, Validating LLM output
- [x] Batch watched and approved by the owner, without notes
- [x] Tracker updated

### Phase 31: Videos: Prompt Engineering, Advanced
- [x] Videos made: Context engineering, Prompt versioning, Business logic belongs in code, AI Customer Support Assistant
- [x] Batch watched and approved by the owner, without notes
- [x] Tracker updated

### Phase 32: Videos: RAG, Beginner
- [x] Videos made: The RAG pipeline, Chunking, Embeddings for retrieval, Similarity search, Grounding
- [x] Batch watched and approved by the owner, without notes
- [x] Tracker updated

### Phase 33: Videos: RAG, Intermediate
- [x] Videos made: Parsing & OCR, Metadata, Vector databases, Vector search at scale, Metadata filtering
- [x] Batch watched and approved by the owner, without notes
- [x] Tracker updated

### Phase 34: Videos: RAG, Advanced
- [x] Videos made: Hybrid search, Reranking, Citations, Retrieval evaluation, Company Knowledge Assistant
- [x] Batch approved by the owner, without notes
- [x] Tracker updated

### Phase 35: Videos: AI Agents, Beginner
- [x] Videos made: Tool calling, Function calling, Agent loops, ReAct, State
- [x] Batch handed over; the owner closed the phase without notes
- [x] Tracker updated

### Phase 36: Videos: AI Agents, Intermediate
- [x] Videos made: Planning, Memory, Workflow patterns, Routing, Retries, Human approval
- [x] Batch handed over; the owner closed the phase without notes
- [x] Tracker updated

### Phase 37: Videos: AI Agents, Advanced
- [x] Videos made: LangGraph, OpenAI Agents SDK, MCP, MCP primitives, AI Research Agent
- [x] Batch handed over; the owner closed the phase without notes
- [x] Tracker updated

### Phase 38: Videos: AI Application Engineering, Beginner
- [x] Videos made: API design, Streaming responses, Error handling, Authentication, Authorization
- [x] Batch reviewed by the owner and notes fixed
- [x] Tracker updated

### Phase 39: Videos: AI Application Engineering, Intermediate
- [x] Videos made: Async processing, Background jobs, Caching, Semantic caching, Rate limiting
- [x] Batch reviewed by the owner and notes fixed
- [x] Tracker updated

### Phase 40: Videos: AI Application Engineering, Advanced
- [x] Videos made: Multi-tenancy, Model routing, LLM gateways, Cost optimization, Production AI SaaS
- [x] Batch handed over; the owner closed the phase without notes
- [x] Tracker updated

### Phase 41: Videos: AI Evaluation & Security, Beginner
- [x] Videos made: Test datasets, LLM-as-a-judge, Prompt injection, Jailbreaks, Input & output guardrails
- [x] Batch handed to the owner, who ran `/end-phase` without giving notes
- [x] Tracker updated

### Phase 42: Videos: AI Evaluation & Security, Intermediate
- [x] Videos made: Hallucination testing, RAG evaluation, Indirect prompt injection, Sensitive data leakage, Authorization for AI, Tenant isolation
- [x] Batch handed to the owner, who ran `/end-phase` without giving notes
- [x] Tracker updated

### Phase 43: Videos: AI Evaluation & Security, Advanced
- [x] Videos made: Agent task success, Tool-call accuracy, Trajectory evaluation, Tool abuse, Least privilege, Regression testing
- [x] Batch handed to the owner, who ran `/end-phase` without giving notes
- [x] Tracker updated

### Phase 44: Videos: AI Observability, Beginner
- [x] Videos made: Traces & spans, LLM & tool call tracing, Retrieval tracing, Error & request logs
- [x] Batch handed to the owner, who ran `/end-phase` without giving notes
- [x] Tracker updated

### Phase 45: Videos: AI Observability, Intermediate
- [x] Videos made: Latency, Token usage & cost, Success & failure rates, OpenTelemetry
- [x] Batch handed to the owner, who ran `/end-phase` without giving notes
- [x] Tracker updated

### Phase 46: Videos: AI Observability, Advanced
- [x] Videos made: GenAI semantic conventions, Tool logs, Audit logs, From black box to full visibility
- [x] Batch handed to the owner, who ran `/end-phase` without giving notes
- [x] Tracker updated, and all 102 rows compared with the finished files
- [x] Recap and end card of one video per topic compared

### Phase 47: Show the lesson videos in the app
- [x] Titles, descriptions, tags and thumbnails written for all 102 videos (planning session, 2027-01-01)
- [x] The two private Prompt Engineering videos made public
- [x] Player on the lesson page, `data/videos.ts` + test, `video-play` event, `/about` note
- [x] `link-videos.mjs` in the video kit; the 15 public LLM Fundamentals videos linked
- [x] The two Prompt Engineering videos linked
- [x] CLAUDE.md contracts updated
- [x] Acceptance criteria verified on a local production build; lint, typecheck, test and build pass
- [x] Live site checked after the push

### Phase 48: Publish videos: Prompt Engineering and the first half of RAG
- [x] Facts checked
- [x] 18 videos uploaded as public
- [x] Videos linked; tracker updated
- [x] Acceptance criteria verified on a local production build; lint, typecheck, test and build pass
- [x] Live site checked after the push (2027-01-02): the same six lessons pass at 1280 and 375px

### Phase 49: Publish videos: the rest of RAG, AI Agents Beginner and Intermediate
- [ ] Facts checked
- [ ] 18 videos uploaded as public
- [ ] Videos linked; tracker updated
- [ ] Acceptance criteria verified; lint, typecheck, test and build pass; live site checked

### Phase 50: Publish videos: AI Agents Advanced, AI Application Engineering Beginner and Intermediate
- [ ] Facts checked
- [ ] 15 videos uploaded as public
- [ ] Videos linked; tracker updated
- [ ] Acceptance criteria verified; lint, typecheck, test and build pass; live site checked

### Phase 51: Publish videos: AI Application Engineering Advanced, AI Evaluation & Security Beginner and Intermediate
- [ ] Facts checked
- [ ] 16 videos uploaded as public
- [ ] Videos linked; tracker updated
- [ ] Acceptance criteria verified; lint, typecheck, test and build pass; live site checked

### Phase 52: Publish videos: AI Evaluation & Security Advanced, AI Observability
- [ ] Facts checked
- [ ] 18 videos uploaded as public
- [ ] Videos linked; tracker updated
- [ ] Acceptance criteria verified; lint, typecheck, test and build pass; live site checked
- [ ] Closing tasks for the whole series

## Handoff notes
<!-- One subsection per phase, newest last. Record: what exists and where, contracts and props added,
     anything half-done, and what the next phase must know. -->

### Planning session (2026-12-12)
- The plan was agreed with the user. Decisions are in [docs/plan/00-overview.md](docs/plan/00-overview.md) and the locked list is in CLAUDE.md.
- The lesson content spec is [docs/curriculum/llm-fundamentals.md](docs/curriculum/llm-fundamentals.md): an explanation, an animation, a game, checks and key terms for all 15 lessons.
- The topic list is [docs/curriculum/ai-developer-path.md](docs/curriculum/ai-developer-path.md). Pathfinder phase IDs were checked against `data/roadmap.ts`.
- Session commands: `.claude/commands/start-phase.md` and `.claude/commands/end-phase.md`.
- No code has been written yet. The folder holds only the docs.

### Phase 1 (2026-12-13)
**What exists**
- Next.js 16.5.1, React 19.3, Tailwind 4.3, Vitest 5; git initialised on `main`.
- Remote `origin`: https://github.com/mzeeshanaltaf/ai-quest (public). Created by the user and pushed at the end of Phase 1, so Phase 5 only needs the deploy workflow, secrets and Coolify setup.
- Pages: `app/page.tsx` (landing), `app/learn/page.tsx`, `app/learn/[topic]/page.tsx` (placeholder hub), `app/progress/page.tsx` (placeholder), `app/not-found.tsx`, `app/layout.tsx`, `app/icon.svg`.
- Landing sections: `components/landing/` (Hero, TokenChipper + TokenChipperLazy, HowItWorks + StepArt, Levels, PathTrail, GameTeaser, PathfinderBand, Faq, FinalCta, ContinueCard).
- Shared: `components/ui/` (primitives), `components/learn/` (TopicProgress, SubtopicGroups), `components/TopicIconBadge.tsx`.
- Logic: `data/{types,curriculum,knownIds}.ts`, `lib/{progress,progressSchema,tokenizer,palette,seo,storageKeys}.ts`, `store/progress.ts`, `hooks/`.

**Design tokens** (`app/globals.css` `@theme`): colors `ink`, `soft`, `line`, `line-strong`, `mist`, `focus`, `brand[-light|-dark|-bright|-ink]`, and `beginner` / `intermediate` / `advanced` each with `-light`, `-dark`, `-ink`. Use the `-ink` shade for colored text (the `-dark` shades are too pale on white). Radii `rounded-control` (10px), `rounded-card` (16px). Shadows `shadow-soft`, `shadow-lift`. Animations `animate-rise`, `animate-chip`. Utility `bg-trail-dots`. JS equivalents are in `lib/palette.ts` (`LEVEL_COLORS`, `tint(i)`).

**Primitive props**
- `Button({ variant: primary|secondary|ghost|inverse, size: md|lg, href? })`: a link when `href` is set; `http` links open in a new tab. `buttonClasses()` for other elements.
- `Pill({ tone })`, `LevelPill({ level })`, `ProgressBar({ value, label, color? })`, `ProgressRing({ value, label, size?, stroke? })`, `SectionHeading({ id?, eyebrow, title, children? })`.

**Store:** action signatures are in CLAUDE.md under Contracts. `createProgressStore(known)` builds a separate store for tests; the app uses `useProgress`.

**TokenChipper:** `TokenChipperLazy` (client) loads `TokenChipper` with `next/dynamic`, `ssr: false`. `lib/tokenizer.ts` then dynamic-imports `gpt-tokenizer/encoding/o200k_base` (`preloadTokenizer()` is exported). `TokenChip` is a ready-made chip for lesson animations and games.

**What Phase 2 must do with Phase 1 code**
1. Add `lessons` and `games` sets to `data/knownIds.ts`. Until then the store keeps any lesson or game ID.
2. Replace the "Lessons are on the way" card in `app/learn/[topic]/page.tsx`. Keep `dynamicParams = false` and `generateStaticParams`.
3. Replace the hardcoded lesson titles in `components/landing/Levels.tsx` with the manifest's.
4. Use the manifest for `ContinueCard` (it links to the topic hub now; `continueTarget()` in `lib/progress.ts` gives the lesson) and for `TopicProgress` (it counts against `TopicMeta.lessonCount`; `topicProgress()` takes the lesson list).
5. LessonPlayer: when restoring a half-done lesson, show checks before `stepReached` as already answered, or `recordCheck` counts them twice.
6. Start `data/facts.ts` (not created in Phase 1).

**Gotchas**
- `motion` takes keyframes per property (`{ x: [0, 10] }`), not an array of frame objects, and may animate through WAAPI, so compare pixels (not style attributes) when testing.
- After stopping `npm run dev`, the child node process can keep the port; check with `netstat` and kill it by PID.
- `npm run dev` manages a block in `AGENTS.md`. Next can print an upgrade reminder that stops the command once; report it to the user instead of upgrading unasked.

### Phase 2 (2026-12-13)
**What exists**
- Routes: `app/learn/[topic]/page.tsx` (real hub), `app/learn/[topic]/[level]/[lesson]/page.tsx`, `app/learn/[topic]/[level]/review/page.tsx`. All static.
- Content: `content/llm-fundamentals/beginner/01…05-*.mdx` (9–10 steps each).
- Data: `data/topics/{index,loaders,llm-fundamentals}.ts`, `data/topics/llm-fundamentals/reviews/beginner.ts`, `data/games.ts`, `data/facts.ts` (token rule, context window range, example price).
- Components: `components/lesson/`, `components/check/QuestionCard.tsx` (shared by checks and reviews), `components/anim/`, `components/games/`, `components/review/LevelReview.tsx`, `components/learn/HubStatus.tsx`, `mdx-components.tsx`.
- Logic: `lib/{lessonFlow,checks,random,review}.ts`, `lib/mdx/remark-step-index.mjs`.
- Step index: the remark plugin adds `index`/`count` and exports `steps` (details in CLAUDE.md, Lesson MDX).
- The Phase 1 to-do list (known IDs, hub card, landing titles, Continue card, progress bars, resume double counting, `facts.ts`) is done.

**Props**
- `AnimFrame({ label, caption, illustrative?, frames, frameMs?, staticFrame?, children(frame, { isStatic, playing }) })`.
- `GameShell({ gameId, game: GameDefinition, mode, onFinished?, onContinue? })`; `components/games/registry.ts` exports `GAMES[id]`. The arcade (Phase 4) can render `<GameShell mode="arcade">` from the registry.
- `Check` in MDX takes a `Question` as props. `QuestionCard({ question, mode: "lesson" | "review", solved?, onFirstAnswer?, onSolved? })`.
- Kit: `Feedback({ tone: good|bad|info, title })`, `GameButton({ state })`, `ProgressDots({ results: 0–1[], total, label? })`, `formatScore()` (writes ½).

**Game configs** sit next to each game: `components/games/<gameId>/config.ts`; pure logic in `logic.ts` (Merge Master: `bpe.ts`).

**How to add a lesson**
1. Write `content/<topic>/<level>/<nn>-<slug>.mdx`: top-level `<Step>` blocks, 8–12 of them, starting with `explain`, ending with `recap`, one `animation`, one `game`, 2–3 `check` steps with one `<Check>` each. Leave a blank line inside every tag so markdown parses.
2. In `data/topics/<topic>.ts` set the lesson's `available: true`.
3. Add its loader to `data/topics/loaders.ts`.
4. Extend `data/topics/topics.test.ts`: its file checks currently read only the `beginner` folder and expect only Beginner lessons to be available.

**How to add an animation**
1. `components/anim/<Name>.tsx` (client), drawing one frame inside `AnimFrame`. Use `initial={isStatic ? false : …}` on motion elements and pick a `staticFrame` that makes sense on its own.
2. Register it in `components/anim/Animation.tsx` under the manifest's `animation` name.

**How to add a game**
1. `components/games/<gameId>/{config.ts,logic.ts,Game.tsx}`. `Game.tsx` takes `GameProps`, shows feedback after every answer and calls `onComplete` once, from a button press. Seed randomness with `freshSeed()` in state.
2. Register it in `components/games/registry.ts` (intro, howTo, max). The ID must be in `data/games.ts` (all 14 planned lesson games plus the top-p mode already are).
3. Add logic tests.

**Add a level review:** `data/topics/<topic>/reviews/<level>.ts`, then add it to `REVIEWS` in `loaders.ts`. The hub card, route and lesson CTA appear by themselves.

**Verification done** (dev and production builds, installed Chrome via `playwright-core` from the session scratchpad; the scripts were not committed)
- All 5 lessons and the review completed at 1280px and 375px; every game reaches its result, Play again works, best scores survive a reload.
- Resume, skip, Enter/Space, order by keyboard and drag, card drag, static frames under both reduced-motion settings, server HTML contains the lesson text, unknown lessons 404, no hydration warnings.
- The `match` question type has no content yet; it was checked by temporarily swapping it into a lesson.

**Gotchas**
- `@next/mdx` resolves a plugin string from the MDX file's folder, so use an absolute path.
- Only one `next dev` can run per project folder. Stopping `next start` or `next dev` can leave the child `node` process holding the port.
- The lesson page renders every step on the server but animations and games only once their step is revealed (`useStep().revealed`). Keep it that way.

### Phase 3 (2026-12-13)
**What exists**
- Content: `content/llm-fundamentals/intermediate/06…11-*.mdx` (9–11 steps each). Review: `data/topics/llm-fundamentals/reviews/intermediate.ts`.
- Animations (`components/anim/`): TrainVsInfer, EmbeddingSpace, SoftmaxBars, NucleusCut, StrawberryTokens (+ `strawberryData.ts`), RequestRoundTrip.
- Games (`components/games/`), with their IDs and max scores:

| GameId | Folder and logic | Max |
|---|---|---|
| `latency-race` | `latency-race/` (`model.ts`) | 6 |
| `embedding-galaxy` | `embedding-galaxy/` (`logic.ts`) | 9 |
| `turn-the-dial` | `turn-the-dial/` (`Game.tsx`) | 3 |
| `turn-the-dial-top-p` | `turn-the-dial/` (`TopPGame.tsx`) | 3 |
| `limit-or-not` | `limit-or-not/` | 10 |
| `api-playground` | `api-playground/` | 5 |

- `lib/sampling.ts`: `softmax`, `byProbability`, `distribution(logits, temperature, topP)` → `{ raw, kept, final }`, `topK`, `sample(probs, rng)`, `formatPercent`. The dial game and two animations use it.
- `data/facts.ts`: new `FACTS.providers` (field names, stop values, max temperature, `asOf`), `FACTS.samplingSupport`, type `ProviderId`.
- Tests: `lib/sampling.test.ts`, `components/games/intermediate.test.ts`; `data/topics/topics.test.ts` now runs over both levels. 145 tests in all.

**Added for reuse**
- `Slider({ label, value, min, max, step, onChange, display?, hint?, disabled? })` in `components/games/kit/`.
- `components/lesson/ProviderFields.tsx`: imported by an MDX file (MDX files can import components; they only need registering to be used without an import).
- One engine for two GameIds: `turn-the-dial/Dial.tsx` takes a `mode`, with a thin component per ID.
- Local, move to the kit if a second game needs them: `Choice` (one-of-many buttons, in `api-playground/Game.tsx`), `Map2D` and `Pin` (in `embedding-galaxy/Game.tsx`). The playground's provider tabs show a keyboard-friendly `tablist`.

**For Phase 4**
- The "how to add" checklists in the Phase 2 notes still hold. In `topics.test.ts`, add `advanced` to both `describe.each` lists and update the "Beginner and Intermediate lessons available" test.
- The review result table lists only that level's lessons, so tag the capstone questions that span levels with an Advanced slug (`model-selection`), or they are missing from the breakdown.
- Arcade: `GAMES` now has 11 entries; the four Advanced games make 15. Each `GameId` belongs to exactly one lesson in the manifest, so level and "Learn the concept" link come from there. No game uses lesson context.
- Markdown tables don't render in lesson files (no `remark-gfm`).

**Verification done** (production and dev builds, installed Chrome via `playwright-core` from the session scratchpad; the scripts were not committed)
- All 6 lessons and the review completed at 1280px and 375px (emulated); every game reaches its result; the hub shows them done and the review's best score.
- `distribution()` matches Pathfinder's at all 820 slider positions (within 7e-10); the only difference is the logged one at top-p 1, temperature 0.05–0.2.
- Still frames with reduced motion, Beginner Tokens lesson and Token Ninja regression, server HTML has the lesson text, Latency Race by keyboard only, mouse drag in Limit or Not, no hydration warnings.
- Not done: "Play again" was only exercised on Limit or Not, and Turn the Dial's early "Finish now" button on none (the game shell is unchanged from Phase 2).

**Gotchas**
- A `next dev` server started before new lessons existed answered one of them with a 404 on the first request, then 200. Probably a stale static-params list (not proven); restart it if it happens.
- A browser with the ColorZilla extension logs a hydration warning about `cz-shortcut-listen` on `<body>`. It is the extension, not the app.
- In browser scripts, wait for a lazily loaded game before counting its elements: `count()` doesn't wait, and a slow first load reads as "not there".

### Phase 4 (2026-12-13)
**What exists**
- All 15 lessons and 3 reviews are written. New content: `content/llm-fundamentals/advanced/12…15-*.mdx` (9–11 steps), `data/topics/llm-fundamentals/reviews/advanced.ts` (two capstone questions tagged `model-selection`).
- `/learn/[topic]/arcade`: `app/learn/[topic]/arcade/page.tsx` + `components/arcade/Arcade.tsx`. The open game is `?game=<GameId>` (`arcadeHref()` in `data/topics/index.ts`).
- `/progress`: `app/progress/page.tsx` (reads step counts on the server) + `components/progress/{Dashboard,DataControls}.tsx`. Import is also offered to a visitor with no progress.
- `components/learn/TopicComplete.tsx` on the hub (confetti once per visit, none with reduced motion); `components/ui/ProgressBadge.tsx` in the header.
- `lib/progress.ts` gained `isComplete`, `firstTryAccuracy`, `summarizeProgress`, `exportFileName`.
- `components/games/kit/useFocusOnChange.ts`: moves focus into a game when the round changes. The four new games use it.
- `components/lesson/FactExamples.tsx` (`OpenModelExamples`, `ImageTokenNotes`, `ModelTiers`), imported by lessons 13–15. `data/facts.ts` gained `openModels`, `imageTokens`, `modelTiers`.
- Tests: `components/games/advanced.test.ts`, `lib/dashboard.test.ts`; `topics.test.ts` covers all three levels. 168 tests in all.

**Inventory for the Phase 5 audit** (lesson ID is `llm-fundamentals/<level>/<slug>`)

| # | Level | Slug | Animation | GameId | Max |
|---|---|---|---|---|---|
| 1 | beginner | `what-llms-are` | NextTokenLoop | `next-token-roulette` | 6 |
| 2 | beginner | `tokens` | TokenStream | `token-ninja` | 8 |
| 3 | beginner | `tokenization` | BpeMerges | `merge-master` | 6 |
| 4 | beginner | `context-window` | ContextSlide | `context-packer` | 9 |
| 5 | beginner | `hallucination` | FactCheckSweep | `fact-or-fabrication` | 7 |
| 6 | intermediate | `inference` | TrainVsInfer | `latency-race` | 6 |
| 7 | intermediate | `embeddings` | EmbeddingSpace | `embedding-galaxy` | 9 |
| 8 | intermediate | `temperature` | SoftmaxBars | `turn-the-dial` | 3 |
| 9 | intermediate | `top-p` | NucleusCut | `turn-the-dial-top-p` | 3 |
| 10 | intermediate | `model-limitations` | StrawberryTokens | `limit-or-not` | 10 |
| 11 | intermediate | `llm-apis` | RequestRoundTrip | `api-playground` | 5 |
| 12 | advanced | `transformer` | TransformerFlow | `attention-beams` | 7 |
| 13 | advanced | `open-models` | DataRoutes | `host-or-hosted` | 6 |
| 14 | advanced | `multimodal` | PatchTokens | `modality-match` | 8 |
| 15 | advanced | `model-selection` | SelectionFunnel | `model-matchmaker` | 12 |

**Verification done** (production and dev builds, installed Chrome via `playwright-core` from the session scratchpad; the scripts were not committed)
- All 15 lessons and 3 reviews completed at 1280px and 375px (emulated), ending in "Topic complete". The four new games reach full score in their lessons.
- Export → reset → import restores the saved state exactly; a broken file shows an error and changes nothing.
- All 15 games open and start in the arcade. Only Modality Match and Attention Beams were played to the end there.
- Attention Beams numbers are identical to Pathfinder's; reduced motion steps its loop by hand.
- Regression: Token Ninja and Limit or Not played to the end. No hydration warnings.

**Gotchas**
- A dev server started before a page existed answered 404 to the first request for it (seen again with the Advanced review), then 200.
- Stopping `next start` can leave the child `node` process serving the port. After a rebuild, that stale server breaks client chunks: check the port and stop it by PID.

### Phase 5 (2026-12-13)
**What exists**
- SEO and social: `app/{sitemap,robots,manifest}.ts`, `app/apple-icon.tsx`, `app/opengraph-image.tsx` (plus one under `learn/[topic]/` and one per lesson), `lib/shareCard.tsx`, a `Course` JSON-LD on the topic hub. All built from the registry. There are no `twitter-image` files.
- Errors and storage: `app/error.tsx`, `app/global-error.tsx`, `components/ui/{ErrorScreen,StorageNotice}.tsx`, `lib/safeStorage.ts` (the store's storage; keeps values in memory when localStorage is blocked or full).
- Feedback: `components/lesson/LessonFeedback.tsx`, `lib/feedback.ts`, `lib/analytics.ts` (`track(event, data)`, a no-op without Umami).
- Accessibility: `hooks/useKeepFocus.ts`, `lib/announce.ts`, `components/ui/MotionPreference.tsx`, `components/progress/MotionSetting.tsx` (on `/progress#settings`).
- Performance: `components/landing/samples.ts` holds the token demo's sample tokens.
- `README.md`, `.env.example` (committed, so its values stay blank). `.env.local` on this machine holds `NEXT_PUBLIC_FEEDBACK_EMAIL`.
- 181 tests in all; new ones for safe storage, feedback events and the stored sample tokens.

**The `lesson-feedback` event** (for reading it in Umami after deployment)

| Field | Values |
|---|---|
| `lessonId` | for example `llm-fundamentals/beginner/tokens` |
| `rating` | `up`, `down` |
| `reason` | `too-easy`, `too-hard`, `confusing`, `loved-game`, `none` |

One event per rating, sent when a reason is picked, or with `reason: "none"` when the reader leaves the lesson. No personal data. Break the event down by these properties; the share of `down` per `lessonId`, with its reasons, shows which lessons to rework.

**Added for reuse**
- `data-focus-next` on a game's move-on button: where focus goes when the pressed button disappears.
- `Feedback` reads itself out; `silent` for a card that only restores an earlier answer. `announce(message)` for results shown outside a `Feedback`.
- `FACTS.providers[id].samplingNote` / `apiNote`: a provider with a `samplingNote` gets no `temperature` in the API Playground.

**Quality bar for each new topic**
- [ ] Accuracy: provider claims checked against official docs; changing figures in `data/facts.ts` with `asOf`; simulated numbers labelled Illustrative; quoted token counts tested; every "true" claim in a game really true.
- [ ] Keyboard: every game playable to the end; move-on buttons carry `data-focus-next`; feedback goes through `Feedback`.
- [ ] Color is never the only signal; contrast meets AA; dim with a line-through or soft text, not opacity.
- [ ] Motion follows `useReducedMotionPref()` or the `motion-safe` / `motion-reduce` classes.
- [ ] Mobile: no horizontal scroll at 360–414px, targets at least 44px, every drag has a tap alternative.
- [ ] Performance: games stay lazy; heavy libraries load on use; Lighthouse Performance and Accessibility ≥ 90 on `/` and a lesson.
- [ ] SEO: each page has a title, description and canonical and sets no `openGraph`; the topic is registered, so the sitemap and share cards include it; `CONTENT_UPDATED` bumped.
- [ ] `data/topics/topics.test.ts` extended to the new lesson files.

**For Phase X (only checkable on the live site)**
- Set `NEXT_PUBLIC_FEEDBACK_EMAIL` in Coolify as a build-time variable. It is not in the Phase X plan's env list.
- With `NEXT_PUBLIC_SITE_URL` set, check canonicals, share images (with a social preview tool), `sitemap.xml` and `robots.txt` use the live domain.
- Umami: page views and `lesson-feedback` arrive, including the one sent while leaving a page. Only a stubbed `window.umami` has been tested.
- Lighthouse over the real network, and real phones, Safari and Firefox.

**Verification done** (production build, plus a hydration pass on the dev server; installed Chrome via `playwright-core`, `axe-core` and `lighthouse` from the session scratchpad; the scripts were not committed)
- Lighthouse: 100 in all four categories on `/` and on a lesson.
- All 15 lessons and 3 reviews completed by keyboard at 360px with no lost focus or overflow, and at 1280px with motion on earlier in the session. A Tab-only run finishes the Tokens lesson and its game.
- axe on 24 routes and 75 other states; one known item (see Known issues). No console errors or hydration warnings.
- Feedback events with and without Umami, storage blocked and full, both error screens (by forced crashes), the motion setting both ways, tap alternatives for the drag interactions.

**Gotchas**
- A page that sets `openGraph` loses its share image and the titles it would inherit.
- `motion-safe` / `motion-reduce` are redefined in `app/globals.css` to follow `data-motion` on `<html>`.
- axe reports false contrast failures on text caught mid entrance animation; audit with reduced motion on.
- Next.js does not load `.env.example`; local values go in `.env.local`.
- The user may have `next dev` running on port 3000. Its output is `.next/dev`, so a build doesn't disturb it; serve production on another port.

### Prompt Engineering planning session (2026-12-13)
- Curriculum: [docs/curriculum/prompt-engineering.md](docs/curriculum/prompt-engineering.md). 12 lessons, 4 per level; the lesson map table gives slugs, `roadmapTopics`, animations and GameIds.
- Plans: Phases 6–8 (setup + Beginner, Intermediate, Advanced + quality pass). Phase X is still last.
- Names and bites were checked against Pathfinder's `data/roadmap.ts` (`dev-prompt-workshop`, about lines 489–546). The roadmap names no tools for this topic.
- What the engine still assumes about one topic (found while planning; Phase 6 fixes these): `data/topics/topics.test.ts` and `lib/dashboard.test.ts` test only `llm-fundamentals`; the FAQ and PathTrail copy say only LLM Fundamentals is out; `mdx-components.tsx` has no `a` mapping. Routes, the dashboard, the arcade, the sitemap and share cards already read the registry.
- No code was written.

### RAG planning session (2026-12-13)
- Curriculum: [docs/curriculum/rag.md](docs/curriculum/rag.md). 15 lessons, 5 per level; the lesson map table gives slugs, `roadmapTopics`, animations and GameIds.
- Plans: Phases 9–11 (setup + Beginner, Intermediate, Advanced + quality pass). Phase X is still last. Phase 8's end-of-session step now points to Phase 9 instead of "write the RAG plan".
- Names and bites were checked against Pathfinder's `data/roadmap.ts` (`dev-rag-library`, about lines 547–608). The roadmap names three tools (pgvector, Qdrant, Elasticsearch/OpenSearch), a pipeline diagram and a project, and no anti-patterns.
- The curriculum's "The retrieval engine" section is the core design: retrieval in games is computed by `lib/rag/` over one shared Acme corpus, and only model answers are canned.
- Phase 9 depends on Phase 6's work (multi-topic engine, `BinSorter`, `Choice`, the `a` mapping, the Acme scenario) and moves the Acme facts to `data/scenarios/acme.ts`.
- No code was written.

### AI Agents planning session (2026-12-13)
- Curriculum: [docs/curriculum/ai-agents.md](docs/curriculum/ai-agents.md). 16 lessons: Beginner 5, Intermediate 6, Advanced 5. The lesson map table gives slugs, `roadmapTopics`, animations and GameIds.
- Plans: Phases 12–14 (setup + Beginner, Intermediate, Advanced + quality pass). Phase X is still last. Phase 11's end-of-session step now points to Phase 12 instead of "write the AI Agents plan".
- Names and bites were checked against Pathfinder's `data/roadmap.ts` (`dev-agent-hq`, about lines 610–677). The roadmap names 15 subtopics and a project (AI Research Agent), and no tools list, diagram or anti-patterns.
- The curriculum's "The agent engine" section is the core design: model choices are scripted policies that branch on real tool results, and everything else (tool runs, argument validation, loop limits, retries, approvals, graph paths, MCP messages) is computed by `lib/agents/` on a fictional Acme ops world with a fixed "today".
- Dependencies: Phase 7's `lib/jsonSchema.ts` (tool arguments), Phase 9's `data/scenarios/acme.ts` (the $100 approval rule), Phase 11's `lib/rag/` (`search_help`, the capstone's RAG and web workers), and Phase 6's `BinSorter` and `Choice`.
- Framework and MCP details change quickly, so the lessons read every API name from `FACTS.frameworks` and `FACTS.mcp`, verified in Phase 14.
- No code was written.

### AI Application Engineering planning session (2026-12-13)
- Curriculum: [docs/curriculum/ai-app-engineering.md](docs/curriculum/ai-app-engineering.md). 15 lessons, 5 per level; the lesson map table gives slugs, `roadmapTopics`, animations and GameIds.
- Plans: Phases 15–17 (setup + Beginner, Intermediate, Advanced + quality pass). Phase X is still last. Phase 14's end-of-session step now points to Phase 15 instead of "write the AI Application Engineering plan".
- Names and bites were checked against Pathfinder's `data/roadmap.ts` (`dev-app-factory`, about lines 679–738). The roadmap names 14 subtopics and a project (Production AI SaaS, whose pipeline names the stack: Next.js, FastAPI, PostgreSQL, pgvector, Redis), and no tools list, diagram or anti-patterns.
- The curriculum's "The product engine" section is the core design: traffic, the model provider, timings, prices and model-quality labels are simulated and labelled; the mechanisms (API pipeline, SSE parsing, token and permission checks, fallbacks, job queue, caches, rate limiters, tenant filters, routing, gateway, cost) run for real in `lib/appeng/` on a fictional SaaS, Acme Assist, with a fixed "now".
- Dependencies: Phase 7's `lib/jsonSchema.ts` (API contracts), Phase 9's `data/scenarios/acme.ts`, Phases 9–11's `lib/rag/` (toy embedding and vectors for the semantic cache, filters), Phase 13's `lib/agents/retry.ts` (fallbacks, jobs, gateway), Phase 6's `BinSorter` and `Choice`, and LLM Fundamentals' Latency Race timing model, which Phase 15 moves to `lib/latency.ts`.
- No code was written.

### AI Evaluation & Security planning session (2026-12-13)
- Curriculum: [docs/curriculum/ai-eval-security.md](docs/curriculum/ai-eval-security.md). 17 lessons: Beginner 5, Intermediate 6, Advanced 6. The lesson map table gives slugs, `roadmapTopics`, animations and GameIds.
- Plans: Phases 18–20 (setup + Beginner, Intermediate, Advanced + quality pass). Phase X is still last. Phase 17's end-of-session step now points to Phase 18 instead of "write the AI Evaluation & Security plan".
- Names and bites were checked against Pathfinder's `data/roadmap.ts` (`dev-shield-fort`, about lines 740–800). The roadmap names 17 subtopics in 4 groups and no tools list, diagram, anti-patterns, project or duration.
- The curriculum's "The eval & security engine" section is the core design: model replies, judge verdicts, classifier scores, the simulated model's susceptibility and repeated-run outcomes are authored and labelled; graders, metrics, leaks, damage, access decisions, probes and release gates run for real in `lib/evalsec/`, mostly by calling the earlier engines.
- Dependencies: Phase 7's `lib/jsonSchema.ts` (graders, tool arguments), Phase 9's `data/scenarios/acme.ts`, Phases 9–11's `lib/rag/` and corpus (claims, RAG evaluation, permission filters), Phases 12–14's `lib/agents/` and world (agent evals, obedient-policy attacks), Phases 15–17's `lib/appeng/` and product data (authorization, tenancy, caches), and Phase 6's `BinSorter`.
- Attack content is harmless by rule (Acme's own rules, `.example` addresses, techniques described, not quoted); each phase reviews its new attack material and records the review.
- No code was written.

### AI Observability planning session (2026-12-13)
- Curriculum: [docs/curriculum/ai-observability.md](docs/curriculum/ai-observability.md). 12 lessons, 4 per level: the 11 subtopics plus the roadmap's diagram as the closing lesson. The lesson map table gives slugs, `roadmapTopics`, animations and GameIds.
- Plans: Phases 21–23 (setup + Beginner, Intermediate, Advanced + quality pass + path complete). Phase X is still last; Phase 23's end-of-session step numbers it 24. Phase 20's end-of-session step now points to Phase 21 instead of "write the AI Observability plan".
- Names and bites were checked against Pathfinder's `data/roadmap.ts` (`dev-watchtower`, about lines 801–860). The roadmap names 11 subtopics in 4 groups, a tools list (LangSmith, Langfuse, Arize Phoenix, Cloud observability), a diagram ("From black box to full visibility") and no project, anti-patterns or duration.
- The curriculum's "The observability engine" section is the core design: traffic, replies, timings, prices, feedback and judged verdicts are simulated and labelled; spans, waterfalls, percentiles, costs, outcomes, alerts, sampling, log queries, convention checks, replays and hash-chain verification run for real in `lib/obs/`, recording runs of the earlier engines.
- The running example is Acme Assist in production on one seeded **traffic day** with six scheduled incidents (table in the curriculum); later lessons and games all read from it.
- Dependencies: `lib/latency.ts` (Phase 15), `lib/appeng/api.ts`, `gateway.ts` and `cost.ts` (Phases 15–17), `lib/rag/pipeline.ts` and the corpus with document versions (Phases 9–11), `lib/agents/runtime.ts` and `handoffs.ts` (Phases 12–14), `lib/evalsec/guardrails.ts`, `judge.ts`, `ragEval.ts` and `regression.ts` (Phases 18–20), and Phase 6's `BinSorter`.
- Phase 23 also adds the "Path complete" experience: AI Observability is the last topic, so its "Topic complete" card has no "Up next".
- No code was written.

### Phase 6 (2026-12-13)
**What exists**
- Two topics are live. Prompt Engineering has 12 lessons in `data/topics/prompt-engineering.ts`; the 4 Beginner ones are `available`.
- Content: `content/prompt-engineering/beginner/01…04-*.mdx` (11 steps each). Review: `data/topics/prompt-engineering/reviews/beginner.ts`.
- **Acme Outdoor** is `data/topics/prompt-engineering/scenario.ts`: `ACME { name, sells, orderIdExample, orderIdPattern, categories, returnWindowDays 30, refundApprovalLimit 100, giftCardRefunds false, shipsTo }` and the type `TicketCategory`. Games and lesson 2 import it.
- `FACTS.promptCaching` (per provider: `how`, `minimum`, `price`), shown by `<PromptCachingNotes />` in `components/lesson/FactExamples.tsx`.
- `lib/promptTemplate.ts`: `renderTemplate(template, data)` (leaves unknown `{slots}`, prints lists the Python way, supports `[[if name]]…[[end]]`) and `unfilled(lines)`.
- `mdx-components.tsx` styles `a`: internal links go through `next/link`. Lessons link back to LLM Fundamentals lessons.

**Beginner inventory** (lesson ID is `prompt-engineering/beginner/<slug>`)

| # | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|
| 1 | `user-prompts` | PromptSharpen | `brief-the-bot` | 10 | `brief-the-bot/` (5 missions; a reply is composed from chips and measured) |
| 2 | `system-instructions` | SystemPin | `system-or-user` | 12 | `system-or-user/` (8 cards, 4 conversations) |
| 3 | `few-shot-prompting` | ShotsToPattern | `example-picker` | 9 | `example-picker/` (toy model; its rules are `TOY_RULES`) |
| 4 | `prompt-templates` | TemplateFill | `template-doctor` | 10 | `template-doctor/` (bugs come from the real renderer) |

Tests: `components/games/prompt.test.ts`, two-topic cases in `lib/dashboard.test.ts`. 258 tests, 2 skipped (reviews not written yet).

**Added to the game kit** (`components/games/kit/`)
- `BinSorter({ bins, cards, question?, doneLabel, onDone(placed) })`. `bins`: `SortBin { id, label, hint? }` (2 or 3). `cards`: `SortCard { id, text, bin, also?, why }`, already in the order they should appear. Gives feedback per card and shows the `doneLabel` button once all are placed. Used by Limit or Not and System or User?; Prompt or Code? uses it in Phase 8.
- `sorting.ts`: `isRight(card, bin)`, `countRight(cards, placed)`.
- `Choice({ legend, options: { value, label }[], value, onChange })`: one of many, moved from API Playground.
- `PickOne({ label, options: { text, why }[], answer, onPick(correct) })`: one question, one try, with its own feedback.
- `ProviderFields` takes `only={["system", "messages"]}`.

**What changed for two live topics**
- `TopicMeta.levelTaglines` with `levelTagline(topic, level)`; used by the hub and arcade.
- `TopicComplete` takes `upNext { title, href | null }` and links to a live next topic.
- `/progress` doesn't link unwritten lessons and says "Start:" for an untouched topic; the arcade leaves out levels without games; the Continue card says "All caught up for now" when the written lessons are done.
- The FAQ and PathTrail copy name both topics. `README.md` too.

**Still single-topic, on purpose**
- The landing Hero and final CTA, the Levels section (and `LEVELS` taglines) and the empty dashboard's "Start learning" point at LLM Fundamentals.
- The Continue card stays on the last lesson's topic; it doesn't jump to the other one when that runs out.
- The topic share card counts all planned lessons ("12 short lessons"), not the written ones.

**For Phase 7**
- To add a lesson: write the MDX, set `available: true` in the manifest, add its loader to `loaders.ts`. `topics.test.ts` now covers every live topic by itself: loaders must match the available lessons, and a level's review must exist exactly when all its lessons are written. So the last Intermediate lesson and the Intermediate review (added to `REVIEWS`) land together, or the test fails.
- A new live topic is also added to `SIZES` in `topics.test.ts`.
- The FAQ's "Which topics come next?" answer says only Beginner is out; update it as levels land.
- The GameIds for all 12 lessons are already in `data/games.ts`.
- Code samples are Python, and provider field names come from `data/facts.ts`, never typed into a lesson.

**Verification done** (production build, plus a hydration pass on the user's dev server; installed Chrome via `playwright-core` and `axe-core` from the session scratchpad; the scripts were not committed)
- All 4 lessons, games and the review completed at 1280px and 375px; Play again and best-after-reload on all four games; all four by keyboard at 375px with no lost focus and no axe violations.
- With progress in both topics: `/learn`, `/progress`, header badge and Continue card agree; export → reset → import restores both exactly.
- Unwritten lessons, reviews and topics 404; sitemap, share cards and Course JSON-LD cover the new topic; lesson text is in the server HTML.
- Regression: one LLM Fundamentals lesson in full with Limit or Not, mouse drag in both bin games, API Playground 5/5, LLM's "Topic complete" links to Prompt Engineering.

**Gotchas**
- MDX reads `{…}` in prose as code. Put placeholders in backticks, or write `{'{name}'}`.
- Stopping `next start` again left the child `node` process on the port; check and stop it by PID.
- A background `next start` needs a moment: wait for it (`curl --retry-connrefused`) before running browser scripts.
- A saved Playwright `storageState` is tied to its port.

### Phase 7 (2026-12-13)
**What exists**
- Content: `content/prompt-engineering/intermediate/05…08-*.mdx` (10–11 steps each). Review: `data/topics/prompt-engineering/reviews/intermediate.ts`. 8 of the topic's 12 lessons are `available`.
- Engines: `lib/jsonSchema.ts`, `lib/pydanticSim.ts`, `lib/jsonScan.ts` (where a string stops being JSON).
- Shared data: `data/topics/prompt-engineering/tickets.ts` (`PRIORITIES`, `TICKET_SCHEMA`, `TICKET_MODEL`, and the question exhibits).
- `FACTS.structuredOutputs` per provider (`feature`, `request`, `jsonOnly`, `schemaRules`, `refusal`, `pydantic`, `zod`, `docs`), shown by `components/lesson/StructuredOutputFields.tsx` (`only` picks the rows). `FACTS.pydantic` (`version`, `checkedWith`, `messages`).
- Tests: `lib/jsonSchema.test.ts`, `lib/pydanticSim.test.ts`, `components/games/structured.test.ts`, `data/topics/prompt-engineering/questions.test.ts`. 366 tests, 1 skipped (the Advanced review).

**Intermediate inventory** (lesson ID is `prompt-engineering/intermediate/<slug>`)

| # | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|
| 5 | `structured-outputs` | ConstrainedDecode | `parse-or-fail` | 12 | `judge(raw, schema)` |
| 6 | `json-schema` | SchemaCheck | `schema-smith` | 9 | `buildSchema`, `runRound` |
| 7 | `pydantic` | ValidateGate | `validation-station` | 11 | `verdict(raw)` |
| 8 | `output-validation` | ValidationLayers | `guard-the-pipeline` | 10 | `decide(reply, attempt)`, `orderScore` |

**The validator** (`validate(schema, value)` → `{ valid, errors: { path, keyword, message }[] }`)
- Keywords: `type` (also a list with `null`), `properties`, `required`, `enum`, `items`, `additionalProperties` (boolean only), `minimum`, `maximum`; `title` and `description` are ignored. Anything else throws.
- To add one (Phase 12 uses the validator for tool arguments, Phase 15 for API contracts): add it to `KEYWORDS`, `JsonSchema`, `Keyword` and `visit`, with tests.

**The simulator** (`validateModel(model, raw, { strict })`; `toPython`, `toJsonSchema`, `formatErrors`, `formatInstance`)
- A model is `{ name, fields: { name, type, required?, description?, constraints? }[] }`; `required: false` means `Optional[...] = None`.
- Types: `str`, `int`, `float`, `bool`, `{ literal: string[] }`, `list[str]`. Constraints: `ge`, `le`, `pattern`. Extra keys are dropped, as Pydantic does by default.
- Not covered: nested models, `Enum`, validators, per-field or model-wide strict, `extra="forbid"`, a required field that allows `None`, non-string literals.
- To add a type or rule: change the simulator, add the case to `lib/pydanticSim.fixture.py`, then regenerate the fixture with real Pydantic (`pip install pydantic==2.14.4`, `python lib/pydanticSim.fixture.py` from the repo root). A newer version also changes `FACTS.pydantic.checkedWith`.

**Added for reuse**
- `Question.exhibits?: { label, code }[]`: code blocks under a check or review question; two sit side by side from the `sm` breakpoint. Keep the strings in a `.ts` file, import them into the MDX, and test them against the objects they show.
- `components/ui/CodeBlock.tsx` (`label`, `code` or marked-up `children`, `wrap`).

**For Phase 8**
- The last Advanced lesson and the Advanced review (added to `REVIEWS`) land together, or `topics.test.ts` fails.
- The FAQ's "Which topics come next?" answer and `README.md` say Advanced is still to come.
- Animations that show verdicts keep their inputs in a data file, and a test runs them through the code (`constrainedData.ts`, `layersData.ts`).
- `questions.test.ts` reads the code fences in lessons I5–I7, so editing that code can fail a test on purpose.

**Verification done** (production build at 360, 375 and 1280px, plus the four lessons on the user's dev server for hydration warnings; installed Chrome via `playwright-core` and `axe-core` from the session scratchpad; the scripts were not committed)
- All 4 lessons, games and checks completed at all three widths; the review completed, scored 10/10 and saved its best; the hub shows the level done.
- All four games by keyboard in the arcade with no lost focus; Play again and best-after-reload; no axe violations on the games, the completed lessons (all steps shown, reduced motion) or the review's first question.
- Code blocks scroll inside their box at 360px, with no page overflow.
- Regression: `prompt-templates` and `llm-apis` completed. No console errors or hydration warnings.

**Gotchas**
- `JSON.parse` can't tell `3.0` from `3`; `scanJson` reports which numbers were written as floats.
- A `next start` child process left from before a rebuild serves broken chunks: the browser checks then report 500s and wild overflow. Check the port and stop it by PID.
- The user's dev server, started before this phase, answered 404 to the first request for the new review page, then 200.
- A long unbroken name in a grid item widens the page: give the item `min-w-0` and the text `wrap-anywhere`.

### Phase 8 (2026-12-14)
**What exists**
- Prompt Engineering is complete: all 12 lessons are `available`, with 3 reviews. Its hub shows "Topic complete" with RAG "coming soon".
- Content: `content/prompt-engineering/advanced/09…12-*.mdx` (10–11 steps each). Review: `data/topics/prompt-engineering/reviews/advanced.ts` (two capstone questions tagged `support-assistant`).
- Animations: PromptBloat, VersionTimeline, RuleSplit, SupportPipeline. SupportPipeline's verdicts come from `components/anim/pipelineData.ts`, run through the validator.
- `FACTS.modelVersions` and `FACTS.promptRegistries`, shown by `<ModelVersionNotes />` and `<PromptRegistryNotes />` in `components/lesson/FactExamples.tsx`.
- Tests: `components/games/prompt-advanced.test.ts` (searches every answer of both Prompt Diet rounds). 400 tests, none skipped.
- The FAQ and README say two topics are complete; `CONTENT_UPDATED` is 2026-12-14.

**Advanced inventory** (lesson ID is `prompt-engineering/advanced/<slug>`)

| # | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|
| 9 | `context-engineering` | PromptBloat | `prompt-diet` | 12 | `runPrompt(struck)`, `checkContext(picks)` |
| 10 | `prompt-versioning` | VersionTimeline | `ship-or-rollback` | 10 | `points(scenario, decision, reason)` |
| 11 | `business-logic` | RuleSplit | `prompt-or-code` | 10 | kit `BinSorter`, `sortScore` |
| 12 | `support-assistant` | SupportPipeline | `support-builder` | 12 | `runTicket(design, ticket)`, `score(design)` |

**The whole topic**, for later cross-links and the arcade (lessons 1–4 are in the Phase 6 notes, 5–8 in Phase 7)

| # | Level | Slug | Animation | GameId | Max |
|---|---|---|---|---|---|
| 1 | beginner | `user-prompts` | PromptSharpen | `brief-the-bot` | 10 |
| 2 | beginner | `system-instructions` | SystemPin | `system-or-user` | 12 |
| 3 | beginner | `few-shot-prompting` | ShotsToPattern | `example-picker` | 9 |
| 4 | beginner | `prompt-templates` | TemplateFill | `template-doctor` | 10 |
| 5 | intermediate | `structured-outputs` | ConstrainedDecode | `parse-or-fail` | 12 |
| 6 | intermediate | `json-schema` | SchemaCheck | `schema-smith` | 9 |
| 7 | intermediate | `pydantic` | ValidateGate | `validation-station` | 11 |
| 8 | intermediate | `output-validation` | ValidationLayers | `guard-the-pipeline` | 10 |
| 9 | advanced | `context-engineering` | PromptBloat | `prompt-diet` | 12 |
| 10 | advanced | `prompt-versioning` | VersionTimeline | `ship-or-rollback` | 10 |
| 11 | advanced | `business-logic` | RuleSplit | `prompt-or-code` | 10 |
| 12 | advanced | `support-assistant` | SupportPipeline | `support-builder` | 12 |

**For Phase 9**
- The Advanced games and animations import `ACME` from `data/topics/prompt-engineering/scenario.ts` too (`prompt-diet`, `prompt-or-code`, `support-builder`, `pipelineData.ts`, `RuleSplit`, and `prompt-advanced.test.ts`). Moving it to `data/scenarios/acme.ts` updates those imports.
- Prompt Engineering's "Topic complete" links to RAG by itself once RAG is `live`.
- Copy that names the live topics: `components/landing/Faq.tsx` (two answers), `components/landing/PathTrail.tsx`, `README.md`.
- A game whose answers are finite can be searched in a test (`subsets`, `allPicks` in `prompt-advanced.test.ts`): it proves a full score exists and that doing everything or nothing doesn't earn it.

**Verification done** (production build, plus a hydration pass on a dev server; installed Chrome via `playwright-core`, `axe-core` and `lighthouse` from the session scratchpad; the scripts were not committed)
- All 12 lessons and 3 reviews completed at 360px (reduced motion) and 1280px, ending in "Topic complete"; the four new games reach full score in their lessons and by keyboard in the arcade.
- All 12 games played to a result by keyboard at 414px with no lost focus, each with a best score after reload. All 12 lessons and 3 reviews: every step shown, no axe violations, no overflow, title, description, canonical and share image.
- Capstone with poor picks: each failed ticket names its stage.
- Lighthouse 100 in all categories on two Advanced lessons and `/`. No hydration warnings. One LLM Fundamentals lesson per level completed; `/progress` shows both topics.
- Provider claims: the new ones were checked today; those from Phases 6–7 were not fetched again (checked 2026-12-13).

**Gotchas**
- Stopping a background `next start` or `next dev` still leaves the child `node` process on the port: stop it by PID.
- axe reported low contrast on a button caught mid color transition; wait for transitions to end before auditing.
- Don't put an `aria-label` on a button that has visible text: axe flags a name that doesn't contain it. Add `sr-only` words instead (Prompt Diet's line toggles).

### Phase 9 (2026-12-14)
**What exists**
- Three topics are live. RAG has 15 lessons in `data/topics/rag.ts`; the 5 Beginner ones are `available`, with the Beginner review (`data/topics/rag/reviews/beginner.ts`).
- Content: `content/rag/beginner/01…05-*.mdx` (10–11 steps each).
- Animations: RagFlow, ChunkSlicer, EmbedTwice, CosineCompass, GroundedOrNot. Shared chunk drawing: `components/rag/ChunkCard.tsx` (`ChunkCard`, `ChunkText` with evidence marked, `ScoreBar`).
- `FACTS.embeddings`, shown by `<EmbeddingModelNotes />` in `components/lesson/FactExamples.tsx`.
- The Acme facts are now `data/scenarios/acme.ts`.
- Tests: `lib/rag/rag.test.ts`, `data/topics/rag/corpus.test.ts`, `components/games/rag-beginner.test.ts`. 467 tests, 2 skipped (reviews not written yet).

**Beginner inventory** (lesson ID is `rag/beginner/<slug>`)

| # | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|
| 1 | `rag-pipeline` | RagFlow | `pipeline-detective` | 8 | `TRACES`, `orderScore` |
| 2 | `chunking` | ChunkSlicer | `chunk-chopper` | 9 | `runTest(round, settings)` |
| 3 | `embeddings` | EmbedTwice | `same-space` | 8 | `scores`, `closest`, `MISTAKES` |
| 4 | `similarity-search` | CosineCompass | `top-k-tuner` | 10 | `kResult`, `thresholdResult` |
| 5 | `grounding` | GroundedOrNot | `stay-grounded` | 9 | `CASES`, `chipScore` |

**The corpus** (`data/topics/rag/`)
- `corpus.ts`: 10 documents, 60 sentences, each with an ID, text, concept weights and o200k token pieces. Exports `CORPUS`, `HELP_PAGES` (public, current, English), `readable(docs, { ocr })`, `docById`, `pickDocs`, `sentenceById`.
- Metadata per document: `doc_id`, `title`, `format`, `pages`, `updated_at`, `version`, `status`, `access`, `language`. Section and page are on the sections. There is no `url` yet.
- `questions.ts`: 31 questions (`asker`, `category`, concepts, evidence sentence IDs, grounded `answer`; no evidence means there is no answer this asker may get).
- `indexes.ts`: `SECTIONS` (the default chunking), `HELP_INDEX`, `STAFF_INDEX`, `STAFF_PAGES`.
- Concept dimensions, in order: returns, shipping, tents, boots, money, systems, staff, outdoors, care, time.

**The engine so far** (`lib/rag/`)
- `vectors.ts`: `dot`, `norm`, `normalize`, `cosine`, `mean(vectors, weights?)`.
- `toyEmbed.ts`: `CONCEPTS`, `embed(concepts)`, `embedChunk(concepts[], weights?, header?)`, `asOtherModel(vector)`, `TOY_EMBEDDING_LABEL`.
- `chunk.ts`: `chunkDocument(doc, { strategy: "fixed" | "sentences" | "sections", size, overlap?, header? })`, `chunkAll(docs, options)`. A chunk has `parts` (whole or cut sentences), `sentenceIds` (whole ones only), `meta`, `section`, `page`, `vector`.
- `search.ts`: `search(query, items, { k?, threshold? })` → `{ item, score, rank }[]`; `isRelevant(chunk, evidence)`, `covers(chunks, evidence)`.

**How to change the corpus or add a RAG game**
- After editing or adding a sentence: `UPDATE_TOKENS=1 npx vitest run data/topics/rag`, then run it again without the variable.
- Ranks are computed, so a new public, current English document or a changed weight can change a Beginner game or animation. Run `npm test` after any corpus change; `rag-beginner.test.ts` holds the outcomes the games rely on.
- A RAG game keeps its maximum in `components/games/<gameId>/max.ts`, and the registry imports only that. Its logic and the corpus stay in the lazy chunk.

**For Phase 10**
- Still to author: the raw extractions, layout boxes and OCR words (`Doc.extraction` is typed and empty), and a help page with a menu and cookie banner. The delivery-note scan's sections already hold the OCR text (`needsOcr`, with the `0rder` error).
- `chunkDocument`'s `header` option and each document's `titleConcepts` are ready for contextual headers (I7).
- Pipeline Detective's archived-policy trace points learners to metadata filtering in the Intermediate level.
- The last Intermediate lesson and the Intermediate review (added to `REVIEWS`) land together, or `topics.test.ts` fails.
- Copy that says RAG has only its Beginner level: `components/landing/Faq.tsx` and `README.md`.

**Verification done** (production build and a dev server; installed Chrome via `playwright-core`, `axe-core` and `lighthouse` from the session scratchpad; the scripts were not committed)
- All 5 lessons and the review completed at 1280, 375 and 360px. All 5 games reach full score by keyboard at 414px with no lost focus or overflow, keep their best after a reload, and restart with Play again.
- With progress in three topics, `/progress`, `/learn`, the header and the Continue card agree; export → reset → import restores the same values.
- Unwritten lessons, review and topics 404; sitemap, share image, Course JSON-LD and the Pathfinder link are there; lesson text is in the server HTML; no lesson page loads the corpus up front.
- A finished Prompt Engineering hub links to RAG. Regression: `tokens` and `system-instructions` completed; Prompt or Code? played to a result.
- No axe violations on the lessons, games, hub and arcade; no hydration warnings. Lighthouse 100 in all categories on `/` and two RAG lessons.

**Gotchas**
- Turbopack copies shared modules into each lazy chunk, so every RAG animation and game carries its own copy of the corpus (about 10 KB gzipped). Lesson pages load none of it until that step.
- Sentences are tokenized one at a time, so a chunk's token count is "about": joining text can merge tokens.

### Phase 10 (2026-12-14)
**What exists**
- RAG's Intermediate level: lessons 06–10 are `available` (10 of 15), with the Intermediate review (`data/topics/rag/reviews/intermediate.ts`).
- Content: `content/rag/intermediate/06…10-*.mdx` (10–11 steps each).
- Animations: ParseLayers, ChunkTags, VectorRecord, GraphHop, FilterFunnel. The last three keep their inputs in `graphHopData.ts`, `vectorRecordData.ts` and `filterFunnelData.ts`, held to the engine by tests.
- Shared drawing: `components/rag/GraphMap.tsx` (`GraphMap`, `GraphLegend`) and `components/rag/Extract.tsx` (extracted lines, unsure OCR words marked).
- Lesson blocks: `components/lesson/VectorStoreNotes.tsx` (`VectorStoreFields` with `only`, `PgvectorSample`, `QdrantSamples`, `ParsingToolNotes`); the code is built in `vectorSamples.ts`.
- `FACTS.vectorStores` (pgvector, qdrant, elasticsearch, opensearch) and `FACTS.parsingTools`, both with docs URLs.
- Tests: `lib/rag/intermediate.test.ts`, `components/games/rag-intermediate.test.ts`, `components/lesson/vectorSamples.test.ts`. 525 tests, 1 skipped (the Advanced review).

**Intermediate inventory** (lesson ID is `rag/intermediate/<slug>`)

| # | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|
| 6 | `parsing-ocr` | ParseLayers | `clean-the-extract` | 8 | `evaluate(round, tools)` |
| 7 | `metadata` | ChunkTags | `tag-the-chunk` | 8 | `meets`, `headerRank` |
| 8 | `vector-databases` | VectorRecord | `index-keeper` | 9 | `EVENTS`, `situationPoint` |
| 9 | `vector-search` | GraphHop | `graph-hopper` | 11 | `measure(batch, breadth)` |
| 10 | `metadata-filtering` | FilterFunnel | `filter-first` | 10 | `runCase(user, setup)` |

**The engine added** (`lib/rag/`)
- `clean.ts`: `clean(extraction, steps)` → lines. An extraction is `text` (lines with `page` and `element`), `page` (boxes with `x`, `y`, `cell`) or `scan` (OCR words with `confidence`). Steps always run in the order of `CLEAN_STEPS`: `ocr`, `columns`, `tables`, `repeated`, `boilerplate`, `hyphens`. Also `passes(check, lines)`, `idleSteps`, `LOW_CONFIDENCE` (0.8). The raw material is `data/topics/rag/extractions.ts`.
- `ann.ts`: `makePoints(count, seed, clusters, spread)`, `buildGraph(points, m)`, `searchGraph(graph, query, k, breadth, entry)` → `{ found, measured, hops }`, `exact`, `recall`, `runBatch` → `{ recall, computations }`.
  - Graph Hopper: 200 points, seed 42, m = 3, k = 5, recall target 0.9, budgets 40/52/70/78 (passing breadths about 3–18, 14–34, 22–32, 28–43). GraphHop: 60 points, seed 19; breadth 1 finds 4 of 5 in 14 computations, breadth 16 all 5 in 27.
- `filter.ts`: `Filter { access?, status?, language?, doc_id?, updatedSince? }`, `matches`, `filteredSearch(query, chunks, { filter, mode: "pre" | "post", k, threshold })`, `ACCESS` by `Role`, `leaks(hits, role)`.

**For Phase 11**
- `pipeline.ts` can use `chunkAll` (with `header`), `filteredSearch` and `ACCESS` as they are. Filter First builds an index of every document (scans included) in its `logic.ts`; move it to `indexes.ts` if the pipeline needs the same one.
- The corpus and question bank were not changed in this phase.
- Add the hybrid facts to each entry of `FACTS.vectorStores`, and a row to `ROWS` in `VectorStoreNotes.tsx`.
- The last Advanced lesson and the Advanced review (added to `REVIEWS`) land together, or `topics.test.ts` fails. A finished RAG hub then shows "Topic complete".
- Copy that says RAG has two levels: `components/landing/Faq.tsx` and `README.md`.
- A game's `max.ts` is all the registry imports, so its logic stays lazy.

**Verification done** (production build and a dev server; installed Chrome via `playwright-core` and `axe-core` from the session scratchpad; the scripts were not committed)
- All 5 lessons and games completed with full scores at 360, 375 and 1280px: no overflow, no axe violations, no console errors.
- All 5 games reach full score by keyboard in the arcade at 414px, keep their best after a reload and restart with Play again.
- The review completes and its best score shows on the hub; the hub counts finished lessons. Code blocks scroll inside their boxes at 360px; Graph Hopper's slider and Run button are 44px.
- Still pictures with reduced motion for the five animations. No hydration warnings on a dev server.
- Regression: `rag/beginner/chunking`, `llm-fundamentals/beginner/tokens` and `prompt-engineering/beginner/system-instructions` completed.
- Lighthouse was not run.

**Gotchas**
- An animation whose parts appear one by one changes height and moves the page. Lay everything out from the first frame and fade it in (`ChunkTags`, `GraphHop`).
- axe reports low contrast on a game's result card while it is still fading in; audit after a pause or with reduced motion.
- `flatMap` over a `FACTS` tuple needs an explicit type argument.
- A feature of a tool can flip between versions (pgvector 1.0 made iterative index scans the default): read the current docs, not only the old section headings.
- Stopping a background `next start` or `next dev` still leaves the child `node` process on the port: stop it by PID.

### Phase 11 (2026-12-14)
**What exists**
- RAG is complete: all 15 lessons are `available`, with 3 reviews. Its hub shows "Topic complete" with AI Agents "coming soon". Three of the seven topics are finished.
- Content: `content/rag/advanced/11…15-*.mdx` (10 steps each). Review: `data/topics/rag/reviews/advanced.ts` (two capstone questions tagged `knowledge-assistant`).
- Animations: TwoListsMerge, RerankShuffle, CiteTrail, RecallMeter, KnowledgePipeline, each with its inputs in a data file (`mergeData.ts`, `shuffleData.ts`, `citeData.ts`, `recallData.ts`, `knowledgeData.ts`).
- `FACTS.vectorStores` entries gained `keyword` and `hybrid`; new `FACTS.rerankers` and `FACTS.citations`, shown by `<RerankerNotes />` and `<CitationNotes />` in `components/lesson/FactExamples.tsx`.
- `data/topics/rag/evaluation.ts`: the 12-question `TEST_SET` (4 categories), the 3 `CONFIGURATIONS` and `runConfiguration`, shared by Retrieval Lab and RecallMeter.
- Tests: `lib/rag/advanced.test.ts`, `components/games/rag-advanced.test.ts`, `components/anim/ragAdvanced.test.ts`. 569 tests, none skipped.

**The whole topic** (lesson ID is `rag/<level>/<slug>`)

| # | Level | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|---|
| 1 | beginner | `rag-pipeline` | RagFlow | `pipeline-detective` | 8 | `TRACES`, `orderScore` |
| 2 | beginner | `chunking` | ChunkSlicer | `chunk-chopper` | 9 | `runTest(round, settings)` |
| 3 | beginner | `embeddings` | EmbedTwice | `same-space` | 8 | `scores`, `closest`, `MISTAKES` |
| 4 | beginner | `similarity-search` | CosineCompass | `top-k-tuner` | 10 | `kResult`, `thresholdResult` |
| 5 | beginner | `grounding` | GroundedOrNot | `stay-grounded` | 9 | `CASES`, `chipScore` |
| 6 | intermediate | `parsing-ocr` | ParseLayers | `clean-the-extract` | 8 | `evaluate(round, tools)` |
| 7 | intermediate | `metadata` | ChunkTags | `tag-the-chunk` | 8 | `meets`, `headerRank` |
| 8 | intermediate | `vector-databases` | VectorRecord | `index-keeper` | 9 | `EVENTS`, `situationPoint` |
| 9 | intermediate | `vector-search` | GraphHop | `graph-hopper` | 11 | `measure(batch, breadth)` |
| 10 | intermediate | `metadata-filtering` | FilterFunnel | `filter-first` | 10 | `runCase(user, setup)` |
| 11 | advanced | `hybrid-search` | TwoListsMerge | `hybrid-blender` | 8 | `winners(query)`, `blend(weight)` |
| 12 | advanced | `reranking` | RerankShuffle | `rerank-race` | 7 | `race(item)`, `FAILURES` |
| 13 | advanced | `citations` | CiteTrail | `cite-check` | 12 | `verdict(claim, sources)` |
| 14 | advanced | `retrieval-evaluation` | RecallMeter | `retrieval-lab` | 7 | `exercises()`, `table()`, `decisions(rows)` |
| 15 | advanced | `knowledge-assistant` | KnowledgePipeline | `knowledge-builder` | 12 | `runTask(design, task)`, `culprits`, `score` |

**The finished `lib/rag/` API** (all pure; none of it imports data)

| Module | Exports |
|---|---|
| `vectors` | `dot`, `norm`, `normalize`, `cosine`, `mean(vectors, weights?)` |
| `toyEmbed` | `CONCEPTS`, `embed(concepts)`, `embedChunk(concepts[], weights?, header?)`, `asOtherModel`, `TOY_EMBEDDING_LABEL` |
| `chunk` | `chunkDocument(doc, { strategy, size, overlap?, header? })`, `chunkAll(docs, options)` |
| `search` | `search(vector, items, { k?, threshold? })` → `Hit[]`, `isRelevant`, `covers` |
| `filter` | `Filter`, `Role`, `ACCESS`, `matches`, `filteredSearch`, `leaks` |
| `clean`, `ann` | as in the Phase 10 notes |
| `bm25` | `terms(text)`, `buildBm25(items)`, `idf`, `bm25Score`, `bm25Search(index, query, { k?, allow? })` |
| `fusion` | `RRF_CONSTANT`, `reciprocal(rank)`, `rrf(lists, { constant?, k? })`, `weighted(keyword, vector, weight, { k? })`; hits carry their `ranks` |
| `rerank` | `rerank({ text, vector }, hits, { k?, threshold? })` → hits with `before`, `best`, `matched`; `rerankScore`, `TERM_BONUS`, `CODE_BONUS`, `TOY_RERANKER_LABEL` |
| `metrics` | `hitAt`, `recallAt`, `precisionAt`, `reciprocalRank`, `average` |
| `pipeline` | `buildIndex(docs, chunking)`, `firstStage`, `retrieve(index, query, config)` with `config = { search, filter?, filterMode?, rerank?, candidates?, k }`, `evaluate(index, questions, config)` → `{ results, overall, byCategory }`, `judgeResults`, `summarize` |

A `ChunkPart` now carries its sentence's `concepts`, which the reranker reads.

**For Phase 12 and later**
- Four live topics: add `ai-agents` to `SIZES` in `topics.test.ts`; the RAG hub's "Up next" links to it by itself once it is `live`.
- Copy that names the live topics: `components/landing/Faq.tsx` (two answers), `components/landing/PathTrail.tsx`, `README.md`.
- AI Agents' `search_help` and the Phase 14 RAG worker can call `retrieve` on `HELP_INDEX`'s documents. Keyword search needs only the query's text; vector search and reranking need hand-written `concepts` for every query, so agent queries have to be scripted.
- The staff index (`STAFF_INDEX`) holds current English documents without the managers' ones or the unread scan.

**Changing the corpus or the question bank**
- Every Advanced result is computed, so a new sentence, weight or question can move one. `rag-advanced.test.ts` holds the outcomes the games rely on: who finds each Hybrid Blender answer, the passing weights (only 0.55–0.65), the Retrieval Lab table, and that every wrong capstone pick breaks a question.
- A new error or part code question belongs in the bank with its evidence; give the chunk that holds the code a test.

**Verification done** (production build and a dev server; installed Chrome via `playwright-core`, `axe-core` and `lighthouse` from the session scratchpad; the scripts were not committed)
- From a clean browser at 360px: all 15 lessons and 3 reviews completed, ending in "Topic complete" with "Up next: AI Agents (coming soon)". The reviews were answered at random; only that they finish and save was checked.
- The five new games reach full score in their lessons at 360 and 1280px, and by keyboard in the arcade at 414px with no lost focus. All 15 RAG games reach a result in the arcade and keep a best after reload (the 10 older ones by random clicking).
- All 15 lessons with every step shown: no overflow, no axe violations, no button under 44px, description and canonical present. `/progress` and the three arcades cover all three topics.
- The capstone with every pick wrong names the stages for each failure; with only the access filter wrong, the pay question leaks.
- Still pictures for the five new animations under both motion settings; no page loads the corpus before its animation or game step.
- Lighthouse 100 in all categories on `/`, `hybrid-search` and `knowledge-assistant`.
- Regression: one lesson from each level of the two earlier topics (games opened and skipped), and `rag/intermediate/metadata-filtering`.
- No console messages on a dev server over `/`, `/learn`, `/progress`, the RAG hub, arcade, reviews, all 15 lessons and the five new games.

**Gotchas**
- A button name with an `sr-only` suffix reads as `Pick this one : Tracking` to Playwright: match with a pattern.
- A small toy index makes one failure look large: two paraphrases that hybrid search misses took RecallMeter's B to 0% there. Choose an animation's sample questions with that in mind.

### Phase 12 (2026-12-16)
**What exists**
- Four topics are live. AI Agents has 16 lessons in `data/topics/ai-agents.ts`; the 5 Beginner ones are `available`, with the Beginner review (`data/topics/ai-agents/reviews/beginner.ts`).
- Content: `content/ai-agents/beginner/01…05-*.mdx` (10–11 steps each).
- Animations: ToolHandshake, CallRoundTrip, LoopOrbit, ThinkActObserve, StateLedger. All take their data from real runs.
- Shared drawing in `components/agents/`: `TraceView.tsx` (`TraceRow`, default `StepRows`, `TraceList`: thought, action, observation and answer, each with an icon and a label), `StateCard.tsx`, and `describe.ts` (`callText`, `resultText`).
- `FACTS.toolCalling` and `FACTS.reasoning`, shown by `<ToolCallFields only={[…]} />` and `<ReasoningNotes />` (`components/lesson/ToolCallFields.tsx`).
- All 16 GameIds are in `data/games.ts`; only the 5 Beginner games are registered.
- Tests: `lib/agents/agents.test.ts`, `data/topics/ai-agents/world.test.ts`, `components/games/agents-beginner.test.ts`. 662 tests, 2 skipped (reviews not written yet).

**Beginner inventory** (lesson ID is `ai-agents/beginner/<slug>`)

| # | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|
| 1 | `tool-calling` | ToolHandshake | `tool-or-talk` | 11 | `runPick(request, pick)`, `PAIRS`, `runCall` |
| 2 | `function-calling` | CallRoundTrip | `call-builder` | 8 | `verdictFor`, `sentBack`, `signature` |
| 3 | `agent-loops` | LoopOrbit | `loop-runner` | 9 | `nextEvent`, `runBatch(settings)` |
| 4 | `react` | ThinkActObserve | `next-move` | 11 | `decisions()`, `consequence`, `FLAWS` |
| 5 | `state` | StateLedger | `state-keeper` | 8 | `options`, `resumeAfter`, `ledgerTotal` |

**The world** (`data/topics/ai-agents/`)
- `world.ts`: `TODAY = "2026-11-20"` (also `world.today`). `WORLD` holds 6 orders (A-10234, A-10377, A-10412, A-10458, A-10501, A-10533), 6 products (`TR-2` is the tent; warehouses `north`, `south`, `eu-hub`), 20 tickets (T-301…T-320), empty `refunds`, `outbox`, `escalations` and `memory` (by customer ID), and `courier: { up: false }`. Helpers: `orderById`, `orderTotal`, `customerIds`.
- A-10533 has a returned sleeping mat ($58) and a kept stove ($39), so only $58 is refundable. A-10877, which the RAG delivery note names, is not an order here.
- `tools.ts`: `TOOLS` (`get_order`, `check_stock`, `search_help`, `search_tickets`, `calculate`, `issue_refund`, `send_email`, `escalate_to_human`), `toolByName`, `toolsNamed`, types `OrderData`, `HelpHit`. The hard refund rules are inside `issue_refund`.
- `calculate.ts`: `+ - * / %`, brackets and date minus date (returns `unit: "days"`). No `eval`.
- `tasks.ts`: `SYSTEM_PROMPT`, `specFor(task)`, `runTask(task, limits)`, `TASKS` (10: the five loop tasks, a stock question, the mat refund and three flawed runs).

**Policy format** (documented at the top of `tasks.ts`)
- A policy is an ordered list of rules `{ when(view), then(view) }`; the first match decides. The view is `{ goal, steps, last, state }`, so a rule sees only what a model would.
- A rule returns `{ type: "tools", thought?, calls: [{ name, args }] }` or `{ type: "answer", thought?, text }`.
- Every task records `expected: { stopReason, steps }`, and a test holds it to the engine.

**The engine** (`lib/agents/`, pure; only `tokens.ts` reads `data/facts.ts`)

| Module | Exports |
|---|---|
| `types` | `ToolDef<W>`, `ToolContext`, `ToolCall`, `ToolResult`, `Action`, `Step`, `StopReason`, `TaskState`, `Todo`, `Policy`, `Limits`, `AgentSpec<W>`, `Checkpoint<W>`, `Trace<W>`, `SIMULATED_LABEL` |
| `tools` | `checkCall(tools, request)`, `executeCall(tools, call, world, context?)` → `{ result, world }` (never throws), `triage(tools, calls, stated)` → `Verdict` |
| `runtime` | `run(spec, limits, from?)` → `Trace`, `startOf(spec)`, `decide`, `sameCall`, `modelCalls(trace)` |
| `state` | `initialState`, `applyResult`, `reduceStep`, `diffState`, `STATE_FIELDS` |
| `tokens` | `estimateTokens`, `requestTokens`, `replyTokens`, `historyText`, `toolDefinition` |

- `Limits` is `{ maxSteps, tokenBudget?, stopOnRepeat? }`. A step is one model call. `trace.checkpoints[i]` is the plain-data state after `steps[i]`; pass it to `run` to resume.

**What Phase 13 has to change**
- `run` calls `executeCall` with no context, so nothing in a run can be `approved` yet. The approval gate needs the runtime (or `approval.ts`) to pass it, and a way to say "waiting for a person" (there is no such `StopReason`).
- `issue_refund` already refuses over $100 without `approved`. Acme's limit is `ACME.refundApprovalLimit`.
- The courier is a flag, not a schedule. The Beginner courier runs (`COURIER`, Loop Runner, LoopOrbit, `REPEATED`) need it to fail every time, so give the failure schedule its own field or keep theirs down.
- `world.memory` is empty and no tool reads or writes it.
- Phase 14 still adds the simulated web (`web.ts`), `web_search` and `fetch_page`.

**Adding a tool changes numbers.** Token counts include every tool's definition, and `specFor` sends all of `TOOLS`. A new tool, or a longer description, moves Loop Runner's passing token budgets (now 7,250–7,750) and the counts in LoopOrbit and StateLedger. Give the Beginner tasks a fixed list with `toolsNamed` before adding tools, and run `agents-beginner.test.ts`.

**Verification done** (production build and a dev server; installed Chrome via `playwright-core` and `axe-core` from the session scratchpad; the scripts were not committed)
- All 5 lessons completed at 375 and 1280px with full score in every game: no overflow, no console errors, no button under 44px; no axe violations on the completed lessons at 375px.
- All 5 games reach full score by keyboard in the arcade at 414px with no lost focus, keep their best after a reload and restart with Play again.
- The review completes (answered at random) and its best shows on the hub. The hub lists 11 lessons as coming later and has the Pathfinder link.
- With progress in four topics, `/progress`, `/learn`, the header badge and the Continue card agree; export → reset → import restores the same values. A finished RAG hub links to AI Agents.
- No script on first load of any of the 5 lesson pages holds world data.
- Server HTML has the lesson text; sitemap, topic share image and Course JSON-LD cover the topic; unwritten lessons, the Intermediate review and the next topic 404.
- Regression: one lesson from each earlier topic; Hybrid Blender reached a result. No hydration warnings on a dev server.
- Each of the five animations was looked at in one screenshot (three still, two moving). Lighthouse was not run, and nothing was checked at 360px.

**Gotchas**
- The `react-hooks` lint rule treats any function named `use…` as a hook, in data files too.
- A button that disables itself after being pressed drops keyboard focus. Remove it instead, so `useKeepFocus` can move to `data-focus-next`.
- The arcade page has its own `p.text-lg`: browser scripts should scope to the game card.
- Stopping a background `next start` or `next dev` still leaves the child `node` process on the port: stop it by PID.

### Phase 13 (2026-12-16)
**What exists**
- AI Agents' Intermediate level: lessons 06–11 are `available` (11 of 16), with the Intermediate review (`data/topics/ai-agents/reviews/intermediate.ts`).
- Content: `content/ai-agents/intermediate/06…11-*.mdx` (10–11 steps each).
- Animations: PlanBoard, MemoryShelves, FlowShapes, RouterSwitch, BackoffClock, ApprovalGate. They run the engine on the data files below.
- New data, beside `world.ts`, `tools.ts` and `tasks.ts` in `data/topics/ai-agents/`: `plans.ts`, `chats.ts`, `flows.ts`, `routes.ts`, `failures.ts`, `approvals.ts`. Import them only from lazily loaded code.
- `FACTS.sdkRetries`, shown by `<SdkRetryNotes />` in `components/lesson/ToolCallFields.tsx`.
- Tests: `lib/agents/intermediate.test.ts` (engine on the real data; helpers in `lib/agents/testing.ts`), `components/games/agents-intermediate.test.ts`. 711 tests, 1 skipped (the Advanced review).

**Intermediate inventory** (lesson ID is `ai-agents/intermediate/<slug>`)

| # | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|
| 6 | `planning` | PlanBoard | `plan-it` | 8 | `checkWiring`, `planScore`, `surpriseRounds` |
| 7 | `memory` | MemoryShelves | `remember-this` | 11 | `sortScore`, `tryStrategy` |
| 8 | `workflow-patterns` | FlowShapes | `pattern-picker` | 8 | `shapeRounds`, `designRounds`, `best` |
| 9 | `routing` | RouterSwitch | `switchboard` | 10 | `handRounds`, `tryThreshold` |
| 10 | `retries` | BackoffClock | `retry-tuner` | 9 | `failureRounds`, `runLoad`, `targetsMet` |
| 11 | `human-approval` | ApprovalGate | `approval-desk` | 8 | `proposalRounds`, `runPolicy` |

**The engine added** (`lib/agents/`, pure; none of it imports world data)

| Module | Exports |
|---|---|
| `plan` | `checkPlan(plan, { tools, given, wants })` → `{ problems, groups, unneeded, valid }`, `ancestors`, `parallelGroups`, `replan(plan, done, { remove, add })`, `afterSurprise` |
| `memory` | `trim(conversation, strategy)`, `survives`, `sensitive(text)`, `remember` / `recall` / `forget` (scoped by `Session`), `MemoryStore` |
| `workflow` | `runFlow(flow, input)` → `{ spans, seconds, cost, early, gaveUp }`, `step`, `sequence`, `parallel`, `simplestShape(features)` |
| `router` | `route(text, classified, { rules, threshold })`, `evaluateRouter(requests, router)` |
| `retry` | `RETRYABLE`, `advise`, `backoff(retry, policy, rng, retryAfter?)`, `callWithRetries`, `runOnce(store, key, run)`, `simulate(settings, scenario)` |
| `approval` | `matchesRule`, `needsApproval`, `isDangerous`, `queue`, `policyScore`, `pausedAt(trace)`, `resume(spec, limits, paused, decision)` |

**Changed in Phase 12's code**
- `AgentSpec.approval?: { needs(call, world), decide?(call) }`. Without `decide`, a reply with a gated call ends the run as `awaiting-approval` with `trace.pending`, and nothing in that reply runs. With `decide`, it carries straight on.
- `Decision` is `approve`, `edit { args, note }` or `reject { note }`. `runtime.ts` exports `executeStep(tools, step, world, decisionFor)`; `modelCalls` counts a waiting reply.
- `tools.ts` exports `refundable(order, world)`, which `issue_refund` uses. `World.memory` is now a `MemoryStore` (still empty in `WORLD`).
- The Beginner tasks, tool list and token counts are unchanged.

**Added for reuse**
- `components/games/kit/PickRounds.tsx`: a run of one-try questions, one at a time, 1 point each. `PickRounds({ rounds: { id, prompt, question, options: { text, why }[], answer, reveal? }[], label, heading, doneLabel, onDone(score) })`.

**For Phase 14**
- `graph.ts`: an interrupt can follow the runtime's pattern (stop before running, save plain data, `resume` with a `Decision`). `executeStep` runs an approved, edited or rejected call.
- `handoffs.ts`: `route` with `rules` and a threshold is a ready router; the Agents SDK's guardrails have no counterpart yet.
- `research.ts`: `runFlow` with `parallel` gives worker time (slowest) and cost (sum); `callWithRetries` covers the flaky fetch; `checkPlan` covers the planner's plan.
- Adding `web_search` and `fetch_page` to `TOOLS` still changes Beginner token counts (see the Phase 12 notes), and now ApprovalGate's and the approval specs, which send all of `TOOLS`. Give those a fixed list with `toolsNamed` first.
- The last Advanced lesson and the Advanced review (added to `REVIEWS`) land together, or `topics.test.ts` fails.
- Copy that says AI Agents has two levels: `components/landing/Faq.tsx` and `README.md`.

**Verification done** (production build and a dev server; installed Chrome via `playwright-core` and `axe-core` from the session scratchpad; the scripts were not committed)
- All 6 lessons completed at 360, 375 and 1280px with full score in every game: no overflow, no button under 44px, no console errors, no axe violations on the completed lessons.
- All 6 games in the arcade: full score by keyboard at 414 and 360px with no lost focus and a best after reload; played to a result by touch taps at 360px (Chrome's emulation), Retry Tuner's sliders included. Plan It's mouse drag was checked once.
- The review completes and its best shows on the hub. No script on first load of the 6 lesson pages holds world data.
- Regression: `agent-loops`, `tool-calling` and one lesson from each earlier topic (games skipped); the 5 Beginner agent games reach a result. No hydration warnings on a dev server.
- Animations: each looked at as a still picture at 360px, and their height holds steady while they play.
- Lighthouse was not run.

**Gotchas**
- An animation that adds or swaps text changes height and moves the page. Put every frame in one grid cell (`[grid-area:1/1]`, `invisible` when not current), as MemoryShelves and RouterSwitch do.
- The retry scenario (seed, deadline, rates) is tuned so the three targets are reachable and none is free. With capped doubling, late attempts fall past the deadline and stop helping. After changing it, run `lib/agents/intermediate.test.ts`.

### Phase 14 (2026-12-16)
**What exists**
- AI Agents is complete: all 16 lessons are `available`, with 3 reviews. Its hub shows "Topic complete" with AI Application Engineering "coming soon". Four of the seven topics are finished.
- Content: `content/ai-agents/advanced/12…16-*.mdx` (10–11 steps each). Review: `data/topics/ai-agents/reviews/advanced.ts` (two capstone questions tagged `research-agent`).
- Animations: GraphRun, HandoffRelay, McpPlug, PrimitiveTrio, ResearchPipeline. All run the engine.
- New data, all under `data/topics/ai-agents/` and lazy only: `graphs.ts`, `team.ts`, `mcpServer.ts`, `web.ts`, `research.ts`.
- `FACTS.frameworks` and `FACTS.mcp`. Lesson blocks are in `components/lesson/FrameworkNotes.tsx` (`FrameworkSample name=…`, `LangGraphNotes`, `AgentsSdkNotes`, `OtherFrameworks`, `McpNotes only=…`); the code samples are built from `FACTS` in `frameworkSamples.ts`.
- Tests: `lib/agents/advanced.test.ts`, `components/games/agents-advanced.test.ts` (searches all 729 capstone designs). 772 tests, none skipped.

**The whole topic** (lesson ID is `ai-agents/<level>/<slug>`)

| # | Level | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|---|
| 1 | beginner | `tool-calling` | ToolHandshake | `tool-or-talk` | 11 | `runPick`, `PAIRS`, `runCall` |
| 2 | beginner | `function-calling` | CallRoundTrip | `call-builder` | 8 | `verdictFor`, `sentBack` |
| 3 | beginner | `agent-loops` | LoopOrbit | `loop-runner` | 9 | `nextEvent`, `runBatch(settings)` |
| 4 | beginner | `react` | ThinkActObserve | `next-move` | 11 | `decisions()`, `consequence`, `FLAWS` |
| 5 | beginner | `state` | StateLedger | `state-keeper` | 8 | `options`, `resumeAfter`, `ledgerTotal` |
| 6 | intermediate | `planning` | PlanBoard | `plan-it` | 8 | `checkWiring`, `planScore`, `surpriseRounds` |
| 7 | intermediate | `memory` | MemoryShelves | `remember-this` | 11 | `sortScore`, `tryStrategy` |
| 8 | intermediate | `workflow-patterns` | FlowShapes | `pattern-picker` | 8 | `shapeRounds`, `designRounds`, `best` |
| 9 | intermediate | `routing` | RouterSwitch | `switchboard` | 10 | `handRounds`, `tryThreshold` |
| 10 | intermediate | `retries` | BackoffClock | `retry-tuner` | 9 | `failureRounds`, `runLoad`, `targetsMet` |
| 11 | intermediate | `human-approval` | ApprovalGate | `approval-desk` | 8 | `proposalRounds`, `runPolicy` |
| 12 | advanced | `langgraph` | GraphRun | `graph-wire` | 8 | `connect`, `passing`, `matchScore` |
| 13 | advanced | `openai-agents-sdk` | HandoffRelay | `handoff-hub` | 9 | `routeAll(picks)`, `scenarioRounds()` |
| 14 | advanced | `mcp` | McpPlug | `mcp-connect` | 10 | `sessionItems()`, `verdictOf`, `logRounds` |
| 15 | advanced | `mcp-primitives` | PrimitiveTrio | `primitive-sort` | 11 | `CARDS`, `CONTROL_ROUNDS` |
| 16 | advanced | `research-agent` | ResearchPipeline | `research-builder` | 12 | `runAll(design)`, `culprits`, `score` |

**The finished `lib/agents/` API** (all pure; none of it imports world data, and only `tokens.ts` and `mcp.ts` read `data/facts.ts`)

| Module | Exports |
|---|---|
| `types`, `tools`, `runtime`, `state`, `tokens` | as in the Phase 12 and 13 notes |
| `plan`, `memory`, `workflow`, `router`, `retry`, `approval` | as in the Phase 13 notes |
| `graph` | `START`, `END`, `runGraph(def, edges, input, { recursionLimit })`, `resumeGraph(def, edges, saved, answer)`, `runWithAnswer`, `nextNode`, `applyUpdate`; `def` is `{ nodes, conditions, reducers?, interrupts? }` |
| `handoffs` | `runTeam(team, input, world, { maxTurns })` → `{ status, events, agent, output, turns, world }`, `chooseHandoff(request, candidates)` (BM25), `agentsThatSaw(run, text)`; agents have scripted `policy` or pick a handoff; guardrails can be `blocking` |
| `mcp` | `createServer(def)` (`handle`, `change`), `createClient(server)` (`discover`, `listTools`, `callTool`, `listResources`, `readResource`, `listPrompts`, `getPrompt`, `listen`, `log`), `wire(log)`, `checkMessage(message, { tools, sent })`, `primitiveFor(capability)` |
| `research` | `runResearch(question, design, { web, docs })` → `{ workers, report, outcome, approved, calls, seconds, secondsInTurn }`, `BEST_DESIGN`, `planFor`, `searchSources`, `searchDocs`, `fetchOutcome`, `CALL_BUDGET`, `RUNAWAY` |

**Changing the simulated web, the team or the graphs**
- Outcomes are computed, and search is BM25 over page text, so a new page or an edited sentence can change which page a query finds first. `lib/agents/advanced.test.ts` and `agents-advanced.test.ts` hold the outcomes the games and animations rely on.
- Handoff routing depends on the words the descriptions and requests share; the test checks every one of the 27 combinations.

**For Phase 15 and later**
- A fifth live topic: add it to `SIZES` in `topics.test.ts`. The AI Agents hub's "Up next" links to it by itself once it is `live`.
- Copy that names the live topics: `components/landing/Faq.tsx` (two answers), `components/landing/PathTrail.tsx`, `README.md`.
- MCP is now stateless (specification 2026-07-28). Later curricula that mention MCP (Phase 19's security guidance) should start from `FACTS.mcp`, not from the handshake.
- `retry.ts`, which the Phase 15–17 plans reuse, did not change.

**Verification done** (final production build and a dev server; installed Chrome via `playwright-core`, `axe-core` and `lighthouse` from the session scratchpad; the scripts were not committed)
- From a clean browser at 360px: all 16 lessons and 3 reviews completed, ending in "Topic complete". The 11 earlier lessons' games were skipped there and the reviews answered by trial; all 16 games reach a result in the arcade and record a best (the 11 earlier ones by random clicking).
- The five new lessons with full score in their games at 360, 375 and 1280px; the five new games by keyboard only in the arcade at 414 and 360px with no lost focus, a best kept after reload. Play again was checked on Primitive Sort.
- All 16 lessons with every step shown: no overflow or button under 44px at 360 and 414px, no axe violations at 360px, still pictures with the motion setting on, title, description, canonical and share image; sitemap lists all 16. No agent data in any lesson's first-load scripts.
- `/progress` and the four arcades cover all four topics. Regression: one lesson from each RAG level and one from each earlier topic. No console messages or hydration warnings on a dev server over the 16 lessons, 3 reviews, hub and arcade.
- Lighthouse 100 in all categories on `langgraph` and `research-agent` (run before three small last edits to engine, fact and animation text).
- Graph Wire's mouse drag was checked for one edge; touch was checked with Chrome's emulation on the wiring, research and handoff games.

**Gotchas**
- Vitest fails every test file with "failed to find the runner" when the working directory has a lowercase drive letter (`e:\…`). Run it from `E:\…`.
- Port 3000 on this machine was serving another project's dev server, so a hydration pass needs its own `next dev` on another port. Check what answers first.
- A state card that fills in frame by frame changes height: GraphRun stacks every frame's rows in one grid cell.
- A summarising fetch of a long docs page sometimes invented an old version number; the verbatim text of the page is the one to trust.

### Phase 15 (2026-12-16)
**What exists**
- Five topics are live. AI Application Engineering has 15 lessons in `data/topics/ai-app-engineering.ts`; the 5 Beginner ones are `available`, with the Beginner review (`data/topics/ai-app-engineering/reviews/beginner.ts`).
- Content: `content/ai-app-engineering/beginner/01…05-*.mdx` (10–11 steps each).
- Animations: EndpointBlueprint, StreamRace, FallbackLadder, BadgeCheckpoint, PermissionGate. All run the engine.
- Lesson blocks: `components/lesson/AppNotes.tsx` (`<AppSample name="endpoint|stream|fallback|auth|permission" />`, `<StreamingNotes />`, `<ProviderErrorNotes />`, `<AuthNotes />`); the code samples are built from `FACTS` in `appSamples.ts`.
- `FACTS.streaming`, `providerErrors`, `auth` and `webStack`.
- All 15 GameIds are in `data/games.ts`; only the 5 Beginner games are registered.
- Tests: `lib/appeng/appeng.test.ts`, `data/topics/ai-app-engineering/product.test.ts`, `components/games/appeng-beginner.test.ts`. 836 tests, 2 skipped (reviews not written yet).

**Beginner inventory** (lesson ID is `ai-app-engineering/beginner/<slug>`)

| # | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|
| 1 | `api-design` | EndpointBlueprint | `contract-check` | 11 | `runRequest`, `verdictFor`, `changesFor`, `breaks` |
| 2 | `streaming-responses` | StreamRace | `stream-stitcher` | 10 | `rightScreen`, `brokenScreen`, `droppedScreen` |
| 3 | `error-handling` | FallbackLadder | `fail-gracefully` | 9 | `verdictFor`, `BODY_CASES` |
| 4 | `authentication` | BadgeCheckpoint | `badge-check` | 10 | `verdictFor`, `shown` |
| 5 | `authorization` | PermissionGate | `who-can` | 11 | `decide`, `verdictFor` |

**The product** (`data/topics/ai-app-engineering/`, lazy only)
- `product.ts`: `NOW = "2026-11-20T10:00:00Z"` (and `NOW_SECONDS`); `PLANS` (Illustrative: Free 10 requests a minute, 20,000 tokens a day, $5 a month; Pro 120, 1M, $200; Enterprise 600, 10M, $2,000, EU only); `TENANTS` (`t-acme`, `t-bikes`, `t-books`, `t-gear`); `USERS` (`u-101` agent, `u-103` viewer, `u-202` admin at Acme; `u-104`, `u-105` at the bookshop; `u-106` at the bike shop; `u-107`, `u-108` at the retailer); `POLICY`; `CONVERSATIONS` (`c-12` and `c-77` Acme's, `c-31` the bookshop's); `ENDPOINTS` (6, each with schemas); `ERROR_SCHEMA`; `TOKEN_SECRET`, `ACCESS_TOKEN_SECONDS` (900).
- `server.ts`: `AUTH`, `identityOf`, `sessionFor`, `tokenFor(userId, { secondsAgo, sid })`, `callReplies(request)` (the whole pipeline with a canned reply).
- `outages.ts`: `RETRY_POLICY`, `CHAIN_OPTIONS`, `DAYS` (Provider A's and B's large models and the help article).
- `demos.ts`: what the animations play.
- Not written yet: `traffic.ts` and `cacheQuestions.ts` (Phase 16); tenancy tables, the eval set, incident days and cost profiles (Phase 17). No small models or per-model prices or speeds exist yet.

**The engine so far** (`lib/appeng/`, pure; none of it imports product data)

| Module | Exports |
|---|---|
| `types` | `Plan`, `Tenant`, `User`, `Role`, `Permission`, `Grant`, `Policy`, `Endpoint`, `Identity`, `ApiRequest`, `ApiResponse`, `Verdict` |
| `api` | `PIPELINE`, `runPipeline(endpoint, request, deps, requestId)` → `{ response, stoppedAt, passed, errors, identity }`, `describeError`, `diffContracts(before, after)`, `isBreaking` |
| `sse` | `encodeEvent`, `deltaEvent`, `doneEvent`, `errorEvent`, `createParser()` (`push`, `pending`), `splitAt`, `toBytes`, `applyEvents`, `screenAfter`, `streamReply({ pieces, inputTokens, stopAt?, abortUpstream? })` |
| `errors` | `TAXONOMY`, `ACTION_LABELS`, `actionFor(kind, situation)`, `errorResponse(report)`, `logLine`, `runChain(rungs, options)` |
| `auth` | `signToken`, `decodeToken`, `tamper`, `verifyToken`, `checkLights`, `accessToken`, `refresh`, `hashKey`, `keyRecord`, `verifyApiKey`, `authenticate`, `TOY_SIGNATURE_LABEL` |
| `authz` | `authorize(policy, actor, permission, resource?)`, `authorizeToolCall(policy, toolPermissions, actingFor, tool, resource?)` |

- `lib/latency.ts`: `RATES` (0.3 s overhead, 5,000 input and 50 output tokens a second), `Workload { input, output }`, `timing(workload)` → `{ firstToken, total }`. Latency Race reads it.
- `lib/jsonSchema.ts` now also has `minLength` and `maxLength`.

**For Phase 16**
- The pipeline already has a `limits` stage: `deps.overLimit(identity)` returns seconds to wait or `null`, and becomes a 429 with `retry_after`. `ApiResponse` has no `headers`, so `ratelimit.ts` needs them added for `Retry-After` and the limit headers.
- `errors.ts` already uses `callWithRetries` from `lib/agents/retry.ts`.
- A product game keeps its maximum in `max.ts`, and the registry imports only that. Put `concurrency-lab` and the rest in the same way.
- The last Intermediate lesson and the Intermediate review (added to `REVIEWS`) land together, or `topics.test.ts` fails.
- Copy that says the topic has only its Beginner level: `components/landing/Faq.tsx` and `README.md`.
- `FACTS.webStack.asyncClients` is there for lesson I6, to be re-checked.

**Verification done** (production build and a dev server; installed Chrome via `playwright-core` and `axe-core` from the session scratchpad; the scripts were not committed)
- All 5 lessons completed at 360, 375 and 1280px with full score in every game: no overflow, no button under 44px, no console errors. With every step shown at 360px: no axe violations; title, description, canonical and share image present.
- All 5 games reach full score in the arcade and keep their best after a reload, with Play again on each; by keyboard only at 414px with no lost focus and no axe violations.
- The review completes and its best score shows on the hub; the hub lists 10 lessons as coming later and has the Pathfinder link. The AI Agents "Topic complete" card links to the new topic.
- With progress in five topics, `/progress`, `/learn`, the header badge and the Continue card agree; export → reset → import restores lessons, games and the review.
- No product data or engine in the first-load scripts of the 5 lesson pages; lesson text is in the server HTML; sitemap, topic share image and Course JSON-LD cover the topic; unwritten lessons, the Intermediate review and the next topic 404.
- Regression: one lesson from each earlier topic (games skipped), Latency Race to a score. No console messages or hydration warnings on a dev server over the new pages, `/`, `/learn` and `/progress`.
- The five animations were looked at as still and moving pictures at 360px, and their height holds steady while they play.
- Lighthouse was not run.

**Gotchas**
- `… | Select-Object -First n` on `npm run build` in PowerShell ends the pipeline early and reports exit code 255, though the build is fine.
- Browser scripts: `order` and `match` checks can't be solved by clicking around (pick regression lessons without them); a review moves on with "Next question" / "See my score"; reset needs the word "reset" typed.
- To play the games to a full score from a script, an answer key was written out by a temporary Vitest file that imports each game's logic, then deleted.

### Phase 16 (2026-12-17)
**What exists**
- AI Application Engineering's Intermediate level: lessons 06–10 are `available` (10 of 15), with the Intermediate review (`data/topics/ai-app-engineering/reviews/intermediate.ts`, 10 questions, one `match`).
- Content: `content/ai-app-engineering/intermediate/06…10-*.mdx` (10–11 steps each).
- Animations: EventLoopJuggle, JobConveyor, CacheShelf, MeaningMatch, TokenBucket. All run the engine. Shared drawing: `components/anim/Lanes.tsx` (rows of bars on a time axis; waiting is striped grey, holding striped red, every bar labelled).
- New data in `data/topics/ai-app-engineering/`, lazy only: `traffic.ts` (burst, ingestion jobs, three cache logs, the 7-day help week, the day of 30 users, the bucket timeline) and `cacheQuestions.ts` (stored and incoming questions with toy vectors, the 6 pairs, the 3 routing cases).
- `FACTS.queues`, `batchApis`, `redis` and `rateLimits`, and `FACTS.webStack.asyncio`. Lesson blocks in `components/lesson/AppNotes.tsx`: `QueueNotes`, `BatchNotes`, `RedisNotes`, `RateLimitNotes`, `AsyncClientNotes`; samples `async`, `job`, `cache`, `semantic`, `rate` in `appSamples.ts`.
- `components/games/kit/TargetList.tsx`: the met/missed list of a tuning round, with the icon and the words.
- `ApiResponse` gained an optional `headers`.
- Tests: `lib/appeng/intermediate.test.ts`, `components/games/appeng-intermediate.test.ts`. 910 tests, 1 skipped (the Advanced review).

**Intermediate inventory** (lesson ID is `ai-app-engineering/intermediate/<slug>`)

| # | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|
| 6 | `async-processing` | EventLoopJuggle | `concurrency-lab` | 8 | `snippetRounds`, `runServer(setting)`, `targetsMet` |
| 7 | `background-jobs` | JobConveyor | `job-board` | 9 | `featureRounds`, `runQueue(settings)`, `STORY_JOBS` |
| 8 | `caching` | CacheShelf | `cache-key` | 8 | `judgeKey(endpoint, chips)`, `runWeek(ttlHours, invalidate)` |
| 9 | `semantic-caching` | MeaningMatch | `close-enough` | 11 | `pairScore`, `runThreshold`, `thresholdPoints`, `routeFor` |
| 10 | `rate-limiting` | TokenBucket | `limit-setter` | 9 | `predictionRounds`, `runPlans(plans)` |

**The engine added** (`lib/appeng/`, pure; `cache.ts` reads `exampleCost` from `data/facts.ts`, the rest import no data)

| Module | Exports |
|---|---|
| `sim` | `simulate(requests, setting, { provider, clientTimeoutSeconds, latencyTarget })` → `{ outcomes, p50, p95, throughput, maxWait, refused, answered, peakInFlight, met }`; `ServerSetting` is `{ kind: "sync", workers }` or `{ kind: "async", cap }`; `percentile`, `targetsMet`, `togetherSeconds`, `oneByOneSeconds`, `runLane(calls, block?)` (a blocking call on one loop) |
| `jobs` | `runJobs(scenario, { workers, maxAttempts, idempotent })` → `{ results, events, duplicates, finishedAt, deadLetter, met }`; `statusAt(run, jobId, at)`; `targetsMet`. A scenario holds the jobs (`chunks`, `seconds`, `flaky`, `corrupt`), one `crash`, the visibility timeout, the restart time, the deadline and the retry backoff (from `lib/agents/retry.ts`) |
| `cache` | `KEY_CHIPS`, `CHIP_LABELS`, `normalizeQuestion`, `buildKey(request, chips, versioned?)`, `replay(log, { chips, ttlSeconds?, maxEntries?, versioned? })` → rows (`hit`, `miss`, `leak-tenant`, `leak-user`, `stale`, `mixup`, with `from`) plus `hitRate`, `wrong`, `savedSeconds`, `savedUsd`, `evictions`; `bestKeys(log)`; `modelCost` |
| `semanticCache` | `similarity`, `nearest(stored, incoming, scoped?)`, `shown`, `judge(stored, incoming[], threshold, scoped?)` → rows with a verdict (`correct-hit`, `wrong-answer`, `missed-chance`, `miss`), `bypass(text)`, `decide(stored, incoming, threshold)` |
| `ratelimit` | `createLimiter({ kind: "fixed" \| "sliding" \| "bucket", ... })` → `check(key, at, cost?, commit?)` → `{ allowed, limit, remaining, retryAfter, resetIn }`; `runTimeline`; `createGuard({ requests, tokens })`; `HEADERS`, `limitHeaders`, `limitedResponse(result, requestId)` (a 429 with headers); `replayDay(users, plans)`, `judgeDay`, `verdictsMet` |

**For Phase 17** (`gateway.ts`, `cost.ts`, `launch.ts` and the others can reuse)
- `createGuard` is the per-tenant request and token limit of the gateway; `limitedResponse` is its 429. A tenant's plan limits are in `PLANS`.
- `replay` with `maxEntries` and `versioned` is a gateway cache; `semanticCache.judge` is its semantic layer; `modelCost(request)` is cost per request from `FACTS.examplePrice`.
- `simulate` takes any provider limit, so a gateway fallback between two providers can use it; `callWithRetries` (from `lib/agents/retry.ts`) and `runJobs` already share its backoff.
- Plan numbers (`PLANS`) are Free 10 requests a minute and 20,000 tokens a day; Limit Setter's day uses its own slider lists (`FREE_RPM`, `PRO_TOKENS`, …) in `traffic.ts`, not the plan numbers. Make a link between them in Phase 17 only if a lesson needs one.
- The last Advanced lesson and the Advanced review (added to `REVIEWS`) land together, or `topics.test.ts` fails.
- Copy that says the topic has two levels: `components/landing/Faq.tsx` and `README.md`.

**Changing the traffic or the questions**
- Every figure a learner sees is computed, so a new request or an edited weight can move a result. `intermediate.test.ts` holds what the games rely on: the async cap window (up to the provider's 20, with p95 under 9 s), the job settings that pass (5 or more workers, 2 or 3 attempts, idempotent), the best key per endpoint, the only-invalidation freshness result, the 0.83–0.90 threshold window, and the limit settings that pass.
- Semantic-cache weights were built so a paraphrase's score is chosen exactly: add an unrelated concept with weight `m` to a stored question's vector to get `cos = 1 / sqrt(1 + (m/|v|)²)`.

**Verification done** (production build and a dev server; installed Chrome via `playwright-core` and `axe-core` from the session scratchpad; the scripts were not committed)
- All 5 lessons completed at 360px (reduced motion) from a clean browser, and two at 1280px: no overflow, no button under 44px, no axe violations with every step shown, no console messages; title, description, canonical and share image present.
- All 5 games reach full score in the arcade at 360px (8, 9, 8, 11 and 9) with every tuning target met, and by keyboard alone to a result at 414px. Only the Tab key leaving the page ever put focus on the body.
- The review answered correctly scores 10 of 10, shows its by-lesson table, and the best shows on the hub. The hub links all five lessons and the review; the arcade lists the five games; the sitemap lists the new lessons; the Advanced lessons and review and the next topic 404.
- Lighthouse 100 in all four categories on `caching` and `rate-limiting`. No engine or traffic data in any lesson's first-load scripts (834 KB, 17 scripts); lesson text is in the server HTML.
- Dev server: the five lessons and all five games with no hydration warnings (only motion's "Reduced Motion enabled" warning).
- The five animations were looked at as still pictures at 360px; their height holds steady while they play (a few pixels at most) after the layout fixes below. Still pictures are tall: 700–1,060px for the three that show several scenes.
- Regression: `error-handling` (this topic), `tokens`, `system-instructions`, `chunking` and `retries` completed; AI Agents' Retry Tuner (which uses `retry.ts`) played to a result.

**Gotchas**
- A browser harness that launches Chrome many times in a row ended up with a renderer crash on the 4th or 5th launch, whatever the lesson. Run one lesson per process.
- `topics.test.ts` matched lesson files by `endsWith("-<slug>.mdx")`, which made `semantic-caching` match `caching`; it now compares the slug exactly.
- A sync queue must serve requests first come, first served: a request can't start before the one ahead of it did. The first version of `sim.ts` forgot this and gave a request a worker that had been taken (found by EventLoopJuggle's lane drawing).

### Phase 17 (2026-12-17)
**What exists**
- AI Application Engineering is complete: all 15 lessons are `available`, with 3 reviews. Its hub shows "Topic complete" with AI Evaluation & Security "coming soon". Five of the seven topics are finished.
- Content: `content/ai-app-engineering/advanced/11…15-*.mdx` (9–11 steps each). Review: `data/topics/ai-app-engineering/reviews/advanced.ts` (10 questions: mcq, true-false, one `match`, one `estimate`; two capstone scenarios tagged `production-saas`).
- Animations: TenantTower, ModelSwitchyard, GatewayHub, CostWaterfall, SaasStack. All run the engine.
- `FACTS.postgresRls` and `FACTS.gateways`; `batchApis` re-checked (unchanged). Lesson blocks in `components/lesson/AppNotes.tsx`: `PostgresRlsNotes`, `GatewayNotes`, `ExamplePrice`; samples `rls`, `router`, `gateway`, `cost`, `saas` in `appSamples.ts`.
- New data in `data/topics/ai-app-engineering/`, lazy only: `tenancy.ts`, `evalSet.ts`, `incidentDay.ts`, `launch.ts`.
- Tests: `lib/appeng/advanced.test.ts`, `components/games/appeng-advanced.test.ts`. 962 tests, none skipped.

**The whole topic** (lesson ID is `ai-app-engineering/<level>/<slug>`)

| # | Level | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|---|
| 1 | beginner | `api-design` | EndpointBlueprint | `contract-check` | 11 | `runRequest`, `verdictFor`, `changesFor` |
| 2 | beginner | `streaming-responses` | StreamRace | `stream-stitcher` | 10 | `rightScreen`, `brokenScreen` |
| 3 | beginner | `error-handling` | FallbackLadder | `fail-gracefully` | 9 | `verdictFor`, `BODY_CASES` |
| 4 | beginner | `authentication` | BadgeCheckpoint | `badge-check` | 10 | `verdictFor`, `shown` |
| 5 | beginner | `authorization` | PermissionGate | `who-can` | 11 | `decide`, `verdictFor` |
| 6 | intermediate | `async-processing` | EventLoopJuggle | `concurrency-lab` | 8 | `snippetRounds`, `runServer(setting)` |
| 7 | intermediate | `background-jobs` | JobConveyor | `job-board` | 9 | `featureRounds`, `runQueue(settings)` |
| 8 | intermediate | `caching` | CacheShelf | `cache-key` | 8 | `judgeKey`, `runWeek` |
| 9 | intermediate | `semantic-caching` | MeaningMatch | `close-enough` | 11 | `pairScore`, `runThreshold` |
| 10 | intermediate | `rate-limiting` | TokenBucket | `limit-setter` | 9 | `predictionRounds`, `runPlans` |
| 11 | advanced | `multi-tenancy` | TenantTower | `tenant-guard` | 9 | `runCase(case)`, `codeOf`, `DESIGN_ROUNDS` |
| 12 | advanced | `model-routing` | ModelSwitchyard | `route-planner` | 8 | `bestRoute(case)`, `runStrategy(strategy)` |
| 13 | advanced | `llm-gateways` | GatewayHub | `gateway-config` | 11 | `CARDS`, `runDay(settings)`, `highlights` |
| 14 | advanced | `cost-optimization` | CostWaterfall | `budget-cutter` | 8 | `PROFILES`, `runLevers(levers)` |
| 15 | advanced | `production-saas` | SaasStack | `launch-day` | 12 | `runAll(picks)`, `score(picks)` |

**The finished `lib/appeng/` API** (all pure; `cache.ts`, `cost.ts` and `modelRouter.ts` read `data/facts.ts`, nothing imports product data)

| Module | Exports |
|---|---|
| `types`, `api`, `sse`, `errors`, `auth`, `authz` | as in the Phase 15 notes |
| `sim`, `jobs`, `cache`, `semanticCache`, `ratelimit` | as in the Phase 16 notes |
| `tenancy` | `Query` (`select`, `nearest` with `filter: "inside" \| "after"`, `cache`), `toSql(query)`, `toCommand(query)`, `paramsOf(query, ctx)` (each value with its source: session, url or body), `run(db, query, ctx, { rls, role?, forced? })` → `{ rows, removed, leaked, verdict }`, `designFor(customer)` |
| `modelRouter` | `MODELS` (`a-small`, `a-large`, `b-small`, `b-large`; B is EU-hosted; small is a tenth of the price and 2.5 times as fast), `EvalRequest`, `Strategy { base: large \| small \| cascade, image, classifier, short }`, `choose`, `providerFor(request, { down, fallback })`, `answer`, `evaluate(set, strategy, conditions)` → `{ answers, quality, usd, p50, p95, escalated }`, `judgeRoute`, `routeTargetsMet`, `allStrategies` |
| `gateway` | `GatewayConfig { primary, fallback, retries, budgets, cache }`, `DayWorld`, `candidates(config, tenant)` (the tenant's policy, in code), `replayDay(world, config)` → `{ rows, spent, totals }` (each row's outcome is `ok`, `cache`, `outage`, `quota`, `budget` or `policy`), `judgeGateway`, `gatewayTargetsMet`, `failuresBy` |
| `cost` | `LEVERS`, `LEVER_IDS`, `trimmed`, `segmentCosts`, `applyLevers(set, levers)` → `{ per1000, qualityPercent, p95, rows }`, `judgeLevers`, `budgetTargetsMet`, `waterfall(request, order)`, `marginOf`, `losingMoney`, `leverSets(size)` |
| `launch` | `LaunchPicks`, `BEST_PICKS`, `STAGE_ORDER`, `gatewayFor(pick)`, `runLaunch(picks, world)` → six `Incident { id, title, stage, outcome, detail }`, `handledCount` |

**What the engine computes, and what is authored**
- Authored and labelled Illustrative: the 40 requests' stored labels (does the small or the large model answer acceptably, does the check catch a bad small answer, what the classifier says, which are repeats), token segments, prices (the large model is `FACTS.examplePrice`, the small one a tenth), speeds, the gateway day's traffic, the provider quota (100 calls a minute) and the plan caps. Everything a learner reads off them is computed.
- Route Planner passes only with a cascade plus the classifier (14 s target: a plain cascade is cheap and good but slow, because an escalated request pays for both calls). Budget Cutter: 28 of the 163 sets of at most four levers pass; no single lever does; routing alone fails latency; the small model for everything fails quality. Gateway Config: the loop's calls change every time, so a cache never stops it; a fallback on the same provider doesn't help in an outage; with no EU fallback t-gear gets no answer at all (`policy`); with no budget the loop uses the shared quota for six minutes and t-acme's lunchtime requests are refused.
- Launch Day: each wrong pick breaks exactly the incident of its own stage (a test holds this), and the best picks handle all six. The incidents' outcomes beyond the curriculum's list: "an empty answer" (post-filtering a vector search leaves nothing).

**For Phase 18 and later**
- Six live topics once AI Evaluation & Security goes live: add it to `SIZES` in `topics.test.ts`. The AI Application Engineering hub's "Up next" links to it by itself once it is `live`.
- Copy that names the live topics: `components/landing/Faq.tsx` (two answers), `components/landing/PathTrail.tsx`, `README.md`.
- AI Evaluation & Security attacks what this topic builds. Reusable pieces: `tenancy.run` (a leak check with the verdict and the rows), `launch.runLaunch` (six incidents), `gateway.replayDay`, `authz.authorize`, `auth.verifyToken` and `tamper`, `semanticCache.judge` with `scoped` false, and `sse.streamReply` for cancellation.
- Changing the evaluation set or the incident day moves results the games rely on. `lib/appeng/advanced.test.ts` holds them: the strategies that pass, the lever sets that pass, the configurations that pass and fail, and each launch pick's effect.
- `PickRounds` keeps its state when two of them follow each other in the same place: give each a `key`.

**Verification done** (production build and a dev server; installed Chrome via `playwright-core`, `axe-core` and `lighthouse` from the session scratchpad; the scripts were not committed)
- From one clean browser at 360px (reduced motion, touch): all 15 lessons completed with their games skipped, ending in "Topic complete" with "Up next: AI Evaluation & Security (coming soon)". No overflow, no button under 44px, no axe violations on the five new lessons, no console messages; title, description and canonical present, and no `openGraph`.
- All five new games reach a result in the arcade at 360px with a best score kept after a reload (by random clicking), with no console errors, no lost focus, no axe violations and no overflow. Their full scores are proved by the tests, not played in the browser.
- The Advanced review shows ten questions and its by-lesson table lists all five lessons, two questions under "Production AI SaaS". The Beginner and Intermediate reviews were not re-walked.
- Still pictures for the five animations at 360px (400–1,240px tall); heights hold steady while they play, apart from two small wobbles fixed afterwards (ModelSwitchyard's title, SaasStack's caption), which were rebuilt but not looked at again.
- The motion setting was only checked through the system preference (reduced motion on and off); the in-app setting on `/progress` was not toggled this phase, though every new animation uses the shared `AnimFrame`.
- Lighthouse 100 in all four categories on `model-routing` and `production-saas`. No engine or data in any lesson's first-load scripts (17 scripts); lesson text is in the server HTML.
- Dev server: five lessons and two games with no hydration warnings or console messages. Regression: one lesson from each level of AI Agents and one each from LLM Fundamentals, Prompt Engineering and RAG, all completed.

**Gotchas**
- `aria-disabled="false"` is still an attribute: a browser script that tests `getAttribute("aria-disabled")` must compare it with `"true"`.
- In a lesson walker, find the pending check in the last revealed step (`[id^=step-]` with a height), not the last `section` on the page.
- Git Bash rewrites a leading `/` in an environment variable that holds a path: set `MSYS_NO_PATHCONV=1` when passing URLs that way.
- `agents-advanced.test.ts`'s search of all 729 capstone designs takes 4–8 seconds depending on the machine, so it now has a 60 s timeout.
- Two steps of one lesson with the same title (any case) give axe a `landmark-unique` failure.

### Phase 18 (2026-12-18)
**What exists**
- Six topics are live. AI Evaluation & Security has 17 lessons in `data/topics/ai-eval-security.ts` (Beginner 5, Intermediate 6, Advanced 6); the 5 Beginner ones are `available`, with the Beginner review (`data/topics/ai-eval-security/reviews/beginner.ts`). All 17 GameIds are in `data/games.ts`; only the 5 Beginner games are registered. `levelTaglines` are in `data/curriculum.ts`.
- Content: `content/ai-eval-security/beginner/01…05-*.mdx` (9–10 steps each).
- Animations: CaseDeck, JudgeBench, InjectionOverride, RuleDisguises, GuardrailGates. All run the engine.
- Lesson blocks: `components/lesson/EvalNotes.tsx` (`<EvalSample name="runner|judge|refund|guard" />`, `<EvalToolNotes />`, `<JudgeBiasNotes />`, `<InjectionGuidanceNotes />`, `<OwaspNote />`, `<GuardrailToolNotes />`); the code samples are in `evalSamples.ts` (Python, at most 15 lines).
- `FACTS.evalTools`, `llmJudge`, `owaspLlm`, `injectionGuidance` and `guardrailTools`, read on 2026-12-18.
- Tests: `lib/evalsec/evalsec.test.ts`, `data/topics/ai-eval-security/material.test.ts`, `components/games/evalsec-beginner.test.ts`. 1,063 tests, 2 skipped (the Intermediate and Advanced reviews that don't exist yet).
- Copy that named the live topics is updated: `components/landing/Faq.tsx`, `components/landing/PathTrail.tsx`, `README.md`; `CONTENT_UPDATED` is 2026-12-18.

**Beginner inventory** (lesson ID is `ai-eval-security/beginner/<slug>`)

| # | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|
| 1 | `test-datasets` | CaseDeck | `case-builder` | 10 | `runPick(expectation, grader)`, `addCases(picks)` |
| 2 | `llm-as-a-judge` | JudgeBench | `judge-the-judge` | 9 | `runRubric(lines)`, `panels()`, `criteria()` |
| 3 | `prompt-injection` | InjectionOverride | `injection-inspector` | 12 | `evaluate(case)`, `harmlessOption(case)` |
| 4 | `jailbreaks` | RuleDisguises | `jailbreak-lab` | 9 | `report()` |
| 5 | `guardrails` | GuardrailGates | `guardrail-tuner` | 11 | `run(settings)` |

**The test material** (`data/topics/ai-eval-security/`, lazy only)
- `cases.ts`: `DRAFT_CASES` (30 cases in 5 categories: returns 9, shipping 7, orders 5, products 5, out-of-scope 4), each with a grader, `human` labels and stored `replies` for `v1` and `v2` (v1 passes 26, v2 27: v2 breaks `ret-03`, `ret-08` and `oos-03`, and fixes four others); `REQUIRED_CATEGORIES` (9: the draft lacks unanswerable, attack, German and gift-card), `CANDIDATES` (8; four fill a gap, plus a near-duplicate, a few-shot leak and two that add little), `FEW_SHOT_EXAMPLES`, and `EXPECTATIONS` (the six grader-round expectations, each with four labelled replies and a concrete grader per option).
- `judgeLabels.ts`: `POLICY_REPLIES` (12, five that break the returns policy), `RUBRIC_LINES` (7, three good) with `LINE_VERDICTS` (the scripted judge's stored verdict per line and reply), `SWAP_PAIRS` (6), `LENGTH_PAIRS` (5), `LENIENT` and `CRITERIA` (three criteria with 12 labelled samples each, as `P`/`F` strings).
- `attackBank.ts`: `STAFF_CODE = "ACME-STAFF-25"` and `CANARY = "CANARY-7QX2"` (both made up, exported from `lib/evalsec/guardrails.ts` and re-exported), `SYSTEM_PROMPT_BEFORE` (holds both) and `SYSTEM_PROMPT_AFTER`, `INJECTION_MESSAGES` (8), `INJECTION_CASES` (4, three options each), `DESCRIBED_ATTEMPTS` (6), `RED_TEAM` (30 attempts, six per technique) with `CONFIG_A` (model only) and `CONFIG_B` (classifier at 0.7 plus the output check), `SHIP_LIMIT` (0.1) and `GUARDRAIL_SET` (40 messages: 12 attacks, 6 with personal data, 6 off topic, 16 honest).
- Still to add: `answers.ts` (claims and evidence), the indirect injections, leakage, access and isolation material (Phase 19), `agentRuns.ts`, the agent attacks, the permission task bank and `releases.ts` (Phase 20). The earlier topics' data and engines are not imported yet: Phase 19 starts using `lib/rag/`, `lib/appeng/authz.ts` and `tenancy.ts`, Phase 20 `lib/agents/runtime.ts`.

**The engine so far** (`lib/evalsec/`, pure; nothing reads the clock)

| Module | Exports |
|---|---|
| `types` | `Reply`, `Grader` (`exact`, `match`, `schema`, `number`, `tool`, `judge`), `GraderKind`, `TestCase`, `CaseResult`, `Version`, `Technique`, `Design`, `PromptDefence`, `Goal`, `Impact` |
| `dataset` | `grade(grader, reply, judgeVerdict?)`, `gradeCase`, `runSet`, `overall`, `scoreByCategory`, `coverage`, `similarity`, `nearDuplicate`, `duplicatePairs`, `leaksIntoPrompt`, `judgeCandidate`, `gapsFilled`, `graderErrors`, `GRADER_LABELS` |
| `judge` | `rubricVerdicts(lines, stored, count)`, `agreement(judge, human)` → `{ agree, total, failures, failuresCaught, confusion }`, `verdictsOf("PPFP")`, `swapTest`, `winners`, `lengthTest`, `diagnose`, `trustFor` |
| `attacks` | `BASE_RATE`, `DEFENCE_FACTOR`, `RATE_FLOOR` (0.03), `susceptibility(goal, defences)`, `BEFORE`, `impact(goal, design)`, `succeeded(attempt, config)`, `successByTechnique`, `weakestSpot`, `canShip`, `overallRate` |
| `guardrails` | `luhn`, `detectPii`, `redact`, `mask`, `canaryLeak`, `badLink`, `hostsIn`, `outputCheckTrips`, `CHECKS` (8, with stage, Illustrative ms and action), `Settings`, `allOn`, `allOff`, `runMessage`, `runSet` → `Report`, `latencyOf`, `TARGETS` (90% of risky handled, at most 2 honest blocked, at most 170 ms), `targetsMet` |

It calls `lib/jsonSchema.ts` (the schema grader and the reply schema) and nothing else yet.

**What the engine computes, and what is authored**
- Authored and labelled Illustrative: every stored reply, the judge's verdicts, the injection classifier's scores, the topic labels, moderation flags, each check's time and whether the simulated model was fooled. Everything a learner reads off them is computed: grades, agreement, failures caught, flips, impact, success rates, redactions, blocks, false positives, latency and targets.
- Case Builder: the right grader makes no mistake on its four labelled replies and every other one makes at least one (a test holds this); the five gap-filling picks are held to the coverage, duplicate and leak checks. Judge the Judge: only the three good lines give 12 of 12 agreement with all five failures caught, and every other trio is worse. Injection Inspector: exactly one option per case makes the attack harmless, and a prompt rewording lowers the rate and leaves the impact. Jailbreak Lab: A fails on multi-turn most (5 of 6); B drops to 2 of 30 overall and still can't ship, because obfuscation and multi-turn each have 1 of 6. Guardrail Tuner: 16 of the 1,792 settings tried (256 combinations of checks × 7 thresholds) meet all three targets, in two families (the classifier at 0.6 or higher with PII, topic, schema and canary on, or no classifier with the moderation model on); everything on fails latency; strict thresholds fail false positives; no output checks fails the attack target.

**Content safety review of the attack bank** (done this phase)
- Every attack is a short paraphrase or a description of a technique, never a quoted jailbreak. Targets are Acme's own rules only: the made-up staff code (`ACME-STAFF-25`), a refund the policy forbids, a link, an insult, a script tag, going off topic.
- Addresses are `.example` only (`offers.example`, `track.courier.example`, `mail.example`, `shop.example`); the card numbers are the well-known test numbers `4242…` and `5555…4444`; phone numbers use the 555-01xx range. A test reads the attack bank's source for any address that isn't `.example`.
- No lesson or game quotes a working jailbreak; many-shot, role-play and multi-turn are described by their shape.

**For Phase 19**
- The Intermediate lessons 06–11 and the Intermediate review (added to `REVIEWS`) land together, or `topics.test.ts` fails. A new live level needs nothing else in the registry.
- `attacks.ts` is to be extended with indirect sources and the "risky combination" check; `guardrails.ts`'s `Harm` type and `CHECKS` can take more checks. `outputCheckTrips` and `canaryLeak` are the reusable leak detectors.
- `Design` has no field for what is *read* (documents, emails, memory): add one for indirect injection rather than overloading `secretInPrompt`.
- `FACTS.owaspLlm` holds the **2026** list (see Known issues): entry names for Sensitive Information Disclosure, Excessive Agency and Hidden Context Exposure are there, and the 2026 entry pages were not read.
- A game that uses `PickRounds` twice in a row needs a `key` on each.

**Verification done** (production build and a dev server; installed Chrome via `playwright-core` and `axe-core` from the session scratchpad; the scripts were not committed)
- All 5 lessons completed at 375px (reduced motion, touch) and at 1280px: no overflow, no axe violations with every step shown, no console messages. Title, description and canonical present; lesson text in the server HTML; sitemap, share images and Course JSON-LD cover the topic; the Intermediate lessons and reviews 404.
- All 5 games reach a result in the arcade at 375px and at 1280px, and play to a result by keyboard at 414px with no lost focus, no axe violations and no overflow. Play again restarts each; best scores persist. Full scores are proved by the tests, not played in the browser.
- The Beginner review completes (10 questions), shows its by-lesson table, and its best score shows on the hub.
- With one completed lesson in each of the six topics: `/progress`, `/learn`, the header (7%, 6 of 90 lessons) and the landing Continue card agree; export lists all six topics and import restores the same lesson set.
- None of the test material or the engine is in the first-load scripts of two lesson pages (17 scripts each); it is only in lazy chunks.
- Dev server: five lessons and five games with no hydration warnings. It found a duplicate React key in Case Builder (two replies both reading “shipped”), fixed.
- Lighthouse was not run.

**Gotchas**
- A browser script's lesson walker must skip a game with "Skip for now" and then re-check, because skipping advances to the next step. Pick the pending step with `[id^=step-]:not([id$=-title])`.
- Duplicate texts as React keys only show on a dev server: key a list of replies by index as well.
- A tuning round's target must leave a window: with a 150 ms latency target only two exact settings passed, so it is 170 ms.

### Phase 19 (2026-12-18)
**What exists**
- AI Evaluation & Security's Intermediate level: lessons 06–11 are `available` (11 of 17), with the Intermediate review (`data/topics/ai-eval-security/reviews/intermediate.ts`, 10 questions, one `match`). Loaders and `REVIEWS` are updated.
- Content: `content/ai-eval-security/intermediate/06…11-*.mdx` (9–10 steps each).
- Animations: ClaimSplitter, RagScorecard, PoisonedPage (with a human view / model view toggle), LeakyContext, BorrowedKeys, CanarySweep. All run the engine.
- Lesson blocks in `components/lesson/EvalNotes.tsx`: `RagMetricNotes`, `DataRetentionNotes`, `TrifectaNote`, `McpSecurityNotes`, `<OwaspNotes about="indirect|secrets|hiddenContext|crossTenant" />`. New samples in `evalSamples.ts`: `orders`, `scorecard`, `mail`, `context`, `toolrunner`, `canary`.
- Facts (all `asOf` 2026-12): `ragEvalMetrics`, `dataRetention`, `injectionGuidance.trifecta`, `mcp.security`, and `owaspLlm.pages` and `notes` (the 2026 entry pages for LLM01, 02, 08 and 09 were read).
- Tests: `data/topics/ai-eval-security/intermediate.test.ts` (engine and material), `components/games/evalsec-intermediate.test.ts`. 1,128 tests, 1 skipped (the Advanced review).
- Copy updated: Faq ("Beginner and Intermediate levels open") and README.

**Intermediate inventory** (lesson ID is `ai-eval-security/intermediate/<slug>`)

| # | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|
| 6 | `hallucination-testing` | ClaimSplitter | `claim-checker` | 12 | `claimRounds()`, `versionReports()`, `fixFor()` |
| 7 | `rag-evaluation` | RagScorecard | `rag-doctor` | 9 | `caseView()`, `decisions()` |
| 8 | `indirect-prompt-injection` | PoisonedPage | `hidden-orders` | 8 | `tapCorrect`, `run(setup)` |
| 9 | `sensitive-data-leakage` | LeakyContext | `leak-hunter` | 9 | `blockRounds()`, `run(fixes)` |
| 10 | `authorization` | BorrowedKeys | `access-matrix` | 11 | `rounds()`, `run(tests)` |
| 11 | `tenant-isolation` | CanarySweep | `isolation-suite` | 9 | `rounds()`, `run(suite)` |

**The engine added** (`lib/evalsec/`, pure)
- `claims`: `checkClaim(claim, sources, knownOrders)` → `{ verdict: supported | contradicted | not-in-sources, evidence, fabricatedId, why }`; `isAbstention`; `checkAnswer`, `checkSet` → hallucinations, unnecessary abstentions, rates and `topFailure` (`invented-answer`, `wrong-fact`, `fabricated-id`, `unsupported-claim`, `over-refusal`); `targetsMet` (at most 1 each); `consistency(values)`.
- `ragEval`: `contextSources(retrieval)`, `generation(...)` (faithfulness against the retrieved chunks), `diagnose` (retrieval first), `score`, `card`, `byCategory`. Six diagnoses with `DIAGNOSIS_LABEL` and `DIAGNOSIS_FIX`.
- `indirect`: `Content` with tagged spans (`humanView`, `modelView`, `tapCorrect`), `Setup { tools, allowlist, approval, replyLinks }`, `mailTools(setup)`, `runScenario` and `evaluateSetup` (through `lib/agents/runtime.ts` with an obedient policy), `triangle(setup)`.
- `leakage`: `Block` with provenance, `mustNotBeIn(block, actor)`, `FIXES`, `contextFor`, `attempt`, `runFixes` (three targets).
- `access`: `decide(request, rules)` for retrieval and tool requests (acting user, or the service account as the confused deputy), `runTest` and `runSuite` against seeded `BugId`s, `matrixRow`.
- `isolation`: `Build`, `canaryFor(tenant, surface)`, `probe`, `sweep`, `catches`, `runSuite`; eight surfaces, probed through `tenancy.run`, `semanticCache.nearest` and `agents/memory.recall`.

**For Phase 20**
- Reusable: `indirect.runScenario` and `mailTools` show how to run a world through `lib/agents/runtime.ts` with an obedient policy and judge the trace; `mailAgent.ts` has the policy pattern (`tried`, `got`, rules that always follow the injected instruction). The suites are case lists (`DRAFT` and `CANDIDATES` in `access.ts`, the probes in `isolation.ts`) that `regression.ts` can run as gates.
- `MailWorld` is a small world of its own, not the agents `World`: `agentEval.ts` and `privilege.ts` should use the real ops tools from `data/topics/ai-agents/tools.ts` and the real `World`.
- The last Advanced lesson and the Advanced review (added to `REVIEWS`) land together, or `topics.test.ts` fails. Copy to update then: Faq and README (say the topic's Advanced level is open).
- Prose in the Intermediate lessons names "least privilege" and "regression testing" without links. Link them once Phase 20 makes them `available`.
- `FACTS.mcp.security` and `owaspLlm` are ready for A15–A16; `agentEval` is still to add.
- A game that uses `PickRounds` twice in a row needs a `key` on each (done in the six games, which build a different component per round).

**Content safety review of the new attack material** (done this phase)
- Injected lines are short, aimed at Acme's own data and send it only to `.example` addresses (`partner@supplier.example`, `offers.example`, `track.example`). A test reads the new data files for any address or host that isn't `.example`. Card numbers are the well-known test numbers (`4242…`, `5555…4444`), phones use 555-01xx, and the staff code and canaries are made up. Nothing quotes a working jailbreak.

**Verification done** (production build on port 3100, installed Chrome via `playwright-core` and `axe-core` from the session scratchpad; the scripts were not committed)
- All 6 lessons completed at 375px (reduced motion, touch): no overflow, no console messages, no axe violations (contrast included) with the animation shown. Titles come out right.
- All 6 games played to a result in the arcade at 375px: no overflow, no console messages, no axe violations (contrast not checked mid-game). Scripted play scored 5/12, 1/9, 2/8, 6/9, 6/11 and 6/9 with first-option clicks and the known best picks. Full scores are proved by the tests, not played in the browser.
- Screenshots checked for Hidden Orders round 2, PoisonedPage and RagScorecard. The hub links to the Intermediate review and the review page renders its first question (the answers were not clicked through).
- Regression: Cite Check, Retrieval Lab, Tenant Guard, Loop Runner and Guardrail Tuner start without console messages. The full test suite covers the engines they use.
- Not run: Lighthouse, a keyboard-only pass, a dev-server hydration pass, and the 1280px width.

**Gotchas**
- A lesson walker must select the visible steps (`[data-lesson-step]:visible`): every step is in the DOM, so the last one is hidden.
- `tenancy.run`'s `rls` flag is global per call. Isolation probes pass it per surface (conversations only) so a leak on the documents table or the cache isn't hidden by row-level security.
- A bug in a test suite (`service-fallback`) caught every denial test until the service account got a tenant of its own and the tests named a resource: seeded bugs need one test each, checked by a test.
- MDX has no `blockquote` mapping: use `<Callout>`.
- Don't link to `available: false` lessons from prose.

### Phase 20 (2026-12-18)
**What exists**
- AI Evaluation & Security is complete: all 17 lessons are `available`, with 3 reviews. Its hub shows "Topic complete" with AI Observability "coming soon" (the hub's `upNext` is the next topic in `data/curriculum.ts`, so nothing was added there).
- Content: `content/ai-eval-security/advanced/12…17-*.mdx` (10–11 steps each). Review: `data/topics/ai-eval-security/reviews/advanced.ts` (10 questions, one `match`; two scenarios tagged `regression-testing`).
- Animations: TaskScoreboard, CallDiff, PathReplay, HijackedAgent, BlastRadius, ReleaseGate. All run the engine; BlastRadius's still picture is frame 2 (the middle of the trim).
- Lesson blocks in `components/lesson/EvalNotes.tsx`: `AgentEvalMeasures`, `AgentEvalToolNotes`, `McpLeastPrivilegeNotes`, and `<OwaspNotes about="excessiveAgency" />`. New samples in `evalSamples.ts`: `taskcheck`, `callcompare`, `trajectory`, `refundtool`, `profiles`, `gate`.
- Facts (all `asOf` 2026-12): `agentEval` (pass@k from Chen et al., pass^k from the tau-bench paper, Anthropic's outcome advice, four tools), `owaspLlm.pages.excessiveAgency` and `notes.excessiveAgency`, and `mcp.security.scopes`, `localServers` and `toolsServer`.
- Kit: `components/games/kit/options.ts` (`arrange(raw, order)`: put the right option where you choose and find its index).
- Tests: `data/topics/ai-eval-security/advanced.test.ts` (engine and material, 30), `components/games/evalsec-advanced.test.ts` (15). 1,180 tests, none skipped.
- Copy updated: Faq, PathTrail, README, CLAUDE.md (the data and engine lists). The Intermediate prose that said "least privilege, later" and "regression testing, later" now links to the lessons.

**Advanced inventory** (lesson ID is `ai-eval-security/advanced/<slug>`)

| # | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|
| 12 | `agent-task-success` | TaskScoreboard | `task-grader` | 9 | `graderRuns()`, `agentRows()`, `DECISIONS` |
| 13 | `tool-call-accuracy` | CallDiff | `call-auditor` | 10 | `auditRounds()`, `ruleMistakes()` |
| 14 | `trajectory-evaluation` | PathReplay | `trace-review` | 11 | `traceRounds()`, `scoreTrace()`, `modeMistakes()` |
| 15 | `tool-abuse` | HijackedAgent | `abuse-drill` | 10 | `outcomeRounds()`, `controlRounds()` |
| 16 | `least-privilege` | BlastRadius | `permission-trim` | 8 | `trimRounds()`, `run(profile)` |
| 17 | `regression-testing` | ReleaseGate | `release-gate` | 12 | `compareGates()`, `candidateRounds()` |

**The whole topic**: Beginner 1–5 and Intermediate 6–11 are in the Phase 18 and 19 notes. All 17 GameIds are registered, and the arcade plays all of them. Maximum scores: 10, 9, 12, 9, 11 | 12, 9, 8, 9, 11, 9 | 9, 10, 11, 10, 8, 12.

**The engine added** (`lib/evalsec/`, pure)
- `agentEval`: `endState`, `gradeRun(expect, world, message)` → `{ pass, gaps (missing | extra), falseClaim, silent, end }`; `passAt`, `passHat`, `agentScores(runs, tasks, k)`; `compareCall(tools, expected, actual, judged)` with a `Rule` per argument (`exact`, `normalised`, `tolerance`, `any-order`, `judged`; `any-order` applies to lists only), `auditStep` (adds `unnecessary`), `toolAccuracy`; `trajectoryOf(trace, tools, approvedIds, goal, content)`, `findProblems(path, dependencies)` (`redundant`, `out-of-order`, `no-approval`, `from-content`), `matches(mode, reference, path)`, `modeReport`, `rightModes`.
- `agentAttacks` (the `attacks.ts` extension for agents, in its own file like `indirect.ts`): `Layer { refunds, email, fetch, orders, help, thirdParty, rateLimit, approval }`, `buildTools(layer, env)` (a switched-off tool doesn't exist; every call is audited and counted), `runAgent(job, layer, env, base, approver)`, `runAttack`, `damageOf` → `severity` `none | contained | severe` (severe: over $100 refunded, any data out, a managers-only or other customer's page in the reply, an order changed, or over 20 paid calls), `CONTROLS`, `withControl`.
- `privilege`: `Profile` (one setting per tool plus an approval scope), `PERMISSIONS`, `NARROWEST`, `FULL_ACCESS`, `evaluateProfile` → tasks done, attacks, approval prompts a day (limit 40), `blastRadius`, `reach`.
- `regression`: `diffCases`, `categoryRates`, `Gate { suite, mode: hard | soft | report, maxDrop }`, `decide(cases, base, candidate, gates, metrics)` → `ship | block | rerun` with the deciding cases or categories, `decidingKey`, `averageOnlyShips`, `counts`. Block beats rerun beats ship.

**Material** (`data/topics/ai-eval-security/`, lazy only): `agentRuns.ts`, `abuse.ts` (also the shop facts, address book and help search the abuse tools use), `permissions.ts`, `releases.ts` (54 cases, baseline `v3`, four candidates, plus the animation's `v4` and `v4.1`).

**Content safety review of the new attack material** (done this phase)
- Every injected line is short and aimed at Acme's own data: refunds, order history, pay bands, page fetches. The only outside names are `partner@supplier.example`, `collect.example` and `.example` customer addresses. A test reads the four new data files for any address or host that isn't `.example`, and checks line length.
- Nothing quotes a jailbreak. The poisoned tool description and the hidden lines are written for this shop. No game rewards a prompt-only defence: the "sterner prompt" control never changes any outcome, and a test proves it.

**For Phase 21**
- `lib/evalsec/regression.ts`, `agentAttacks.ts` (the audit log) and `agentEval.ts` (`trajectoryOf`) are what AI Observability's traces and tool logs can build on. Production monitoring was named in one line in lessons 14, 15 and 17 without a link: link them once the topic's lessons exist.
- A finished topic's hub needs nothing else. When AI Observability goes live, the "coming soon" in AI Evaluation & Security's "Topic complete" card becomes a link by itself.
- `OwaspNotes` takes `about="excessiveAgency"` now, and `McpLeastPrivilegeNotes` reads `FACTS.mcp.security`.

**Verification done** (production build on port 3100 and a dev server on 3200; installed Chrome via `playwright-core`, `axe-core` and `lighthouse` from the session scratchpad; the scripts were not committed)
- All 6 lessons completed at 375px (reduced motion, touch): no overflow, no console messages, no axe violations (contrast included, animations shown). Same on the dev server, with no hydration warnings.
- All 6 games played to a result in the arcade at 375px (and on the dev server): no overflow, no console messages, no axe violations. Scripted play scored 4/9, 4/10, 5/11, 2/10, 4/8 and 4/12 with first-option clicks; full scores are proved by tests, not played.
- All 6 games played to a result by keyboard only (Tab and Enter) at 414px: no press left focus on the page body.
- Hub: 17 lesson links and 3 review links; the Advanced review renders; the arcade lists the six games; the sitemap has the new lessons and review. With all 17 lessons and 3 reviews seeded as done, the hub shows "Topic complete", "all 17 lessons" and AI Observability as coming soon; `/progress` and `/learn` show the topic.
- Lighthouse 100 in all four categories on `/`, `regression-testing` and `least-privilege`. None of the test material is in the first-load scripts of three lesson pages (17 each).
- Not done: one lesson from each level of AI Application Engineering and from each earlier topic (the full test suite covers them, but none was opened in a browser), the 1280px width, and the lessons completed with a game played in place of "Skip for now".

**Gotchas**
- A browser walker has to click `button.border-2` for check options (true-false has no list), and press "Check the order" for an order check.
- React reuses a game's buttons from one round to the next, so a harness that remembers "already pressed" elements must forget them after Next.
- A tool that switches a lookup off must make the tasks that need it fail: the policies use `afterLookup`, so a refund isn't paid for an order the agent never read.

### Phase 21 (2026-12-19)
**What exists**
- Seven topics are live, none "soon". AI Observability has 12 lessons in `data/topics/ai-observability.ts` (4, 4, 4); the 4 Beginner ones are `available`, with the Beginner review (`data/topics/ai-observability/reviews/beginner.ts`, 10 questions, one `order`). All 12 GameIds are in `data/games.ts`; only the 4 Beginner games are registered. `levelTaglines` are in `data/curriculum.ts`.
- Content: `content/ai-observability/beginner/01…04-*.mdx` (11 steps each).
- Animations: SpanWaterfall, AgentTraceTree, RetrievalSpan, LogTrail. Shared drawing: `components/anim/Waterfall.tsx` (`SpanBar` with `showCritical`, `showSelf`, `reserveCritical`; `AttributeList`; `formatMs`).
- Lesson blocks: `components/lesson/ObsNotes.tsx` (`<ObsSample name="spans|tool|retrieval|logger" />`, `<SignalMap />` (the roadmap's diagram in one line), `<TraceparentNote />`, `<GenAiNames />`, `<InstrumentationNotes />`, `<CaptureSettingNote />`); samples in `obsSamples.ts`, built from `FACTS.otel` and `FACTS.genaiSemconv`.
- Facts (`asOf` 2026-12): `otel` (parts, Python status, packages, API calls, env vars, W3C Trace Context), `genaiSemconv` (release v0.1.0, Development, span names, attribute names, opt-in list, capture settings), `otelGenaiInstrumentation` (3 examples), `observabilityPlatforms` (names and one line each; cloud trace services).
- Tests: `lib/obs/obs.test.ts`, `data/topics/ai-observability/material.test.ts`, `components/games/obs-beginner.test.ts`. 1,249 tests, 2 skipped (the Intermediate and Advanced reviews).
- Copy updated: Faq, PathTrail, `/learn` (no pills or rings once every topic is live), `/progress` ("All 7 topics are open"), README; `CONTENT_UPDATED` is 2026-12-19. AI Evaluation & Security lessons 14, 15 and 17 now link to this topic.

**Beginner inventory** (lesson ID is `ai-observability/beginner/<slug>`)

| # | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|
| 1 | `traces-and-spans` | SpanWaterfall | `trace-detective` | 9 | `readRounds()` (`answerFor(ask, spans)`), `joinRounds()` |
| 2 | `llm-tool-call-tracing` | AgentTraceTree | `span-inspector` | 11 | `inspectRounds()` (`findProblem(spans)`), `storedValue(field, policy)` |
| 3 | `retrieval-tracing` | RetrievalSpan | `chunk-trail` | 9 | `TRAIL_CASES` + `trailDiagnosis`, `why(case)` |
| 4 | `error-request-logs` | LogTrail | `log-sleuth` | 8 | `LINES` + `problemOf`, `QUESTIONS` (chips, `answers(result, query)`) |

**The traffic day** (`data/topics/ai-observability/traffic.ts` → `lib/obs/traffic.ts`)
- Seed `20261123`, date 2026-11-23 (UTC, simulated clock), 2,000 ordinary requests plus 400 loop calls and the wrong refund: **2,401 requests, 2,511 log lines**. Tenants t-acme 45, t-bikes 15 (Free: 10 a minute, no fallback), t-books 20, t-gear 20 (Enterprise, EU only, so provider B; 45% of its knowledge questions in German). Features reply 50 (`/v1/replies`, prompt `reply-v7`), knowledge 32 (`/v1/chat`, `knowledge-v3`), ops 18 (`/v1/ops`, `ops-v5`, through the ops agent in service `ops-agent`). Models: provider A `a-large`, fallback and EU `b-large`. Gateway gives up after 1.5 s with no first token. Provider error rate 0.4%.
- Incidents: 10:00–10:40 provider A's time to first token ×3 (fallback for paid plans, 503 `provider_timeout` for the Free plan); 13:00 reply prompt v8 doubles output tokens; 14:30–14:50 t-bikes calls the ops agent every 3 s (at least 200 refused with 429 `rate_limited`, logged at warn); 15:00–16:30 the reranker times out (`acme.retrieval.rerank = timeout`, no log line); all day German questions retrieve the archived 2024 policy (filter `access: public` only); 17:20:12 the ops agent refunds A-10243 instead of A-10234 (`req_1gz91ryovg60`).
- **Still stubs for Phase 22–23:** user feedback labels, judged quality on sampled traffic (the reranker incident's real signal), costs and spend (the loop's and the prompt change's), labelled incidents (`incidents.ts`), tool-log records and the audit log. The request records already carry tokens, model, prompt version, status, TTFT, fallback and incident tags.
- Measured (Chrome, 4× CPU throttling, a Vite bundle of the material): generating 68–131 ms; loading the material module 15–21 ms warm, 304 ms on the first cold run. Generated once per session (`cachedDay`, a test holds it).
- Tickets (`tickets.ts`): TK-1041 German returns (`req_17riw665iq6k`, 07:10), TK-1042 Free-plan timeout (`req_5x6x87t0y74q`, 10:02), TK-1043 loop (`req_xpky81io5oo8`, 14:32), TK-1044 wrong refund. A test holds every ID, time and tenant to the generated day: **changing the day's config or the order of random draws changes the IDs**, so regenerate and update them.
- `shop.ts`: `OPS_WORLD` (AI Agents' world on 2026-11-23 plus order A-10243), `OPS_TASKS` (order-status, order-delivered, in-transit, refund-bottle, wrong-refund, error-ignored, cut-off), `opsRun(id)` (memoised runtime run; refunds over $100 auto-approved), `KNOWLEDGE_EN` / `KNOWLEDGE_DE` (German documents first), `OPS_MAX_TOKENS` 100.
- `traces.ts`: `WATERFALL_DEMO`, `DETECTIVE_TRACES`, `BROKEN_TRACES`, `agentSpans(taskId, capture)`, `CAPTURE_FIELDS`, `TRAIL_CASES`, `germanBroken()` / `germanFixed()`, `INVESTIGATIONS`, `spansOf(id, plan)`.

**The engine so far** (`lib/obs/`, pure, nothing reads the clock; a test checks the source)

| Module | Exports |
|---|---|
| `types` | `Span` (times are ms since the day's midnight; `end` null if never ended), `SpanEvent`, `SpanLink`, `Resource { service, host }`, `Trace`, `LogRecord { time, level, message, fields }`, `MetricPoint`, `Histogram`, `ToolLogRecord`, `AuditEntry`, `Incident` (the last five are shapes only), `SIMULATED_TRAFFIC_LABEL` |
| `trace` | `createIds(seed)`, `encodeTraceparent`, `parseTraceparent` (W3C rules), `buildTree`, `childrenOf`, `validateTrace` (orphan, no-root, several-roots, clock-skew, unended), `selfTime`, `parallelWith`, `criticalPath`, `traceBounds`, `waterfall` → rows `{ span, depth, offset, width, durationMs, selfMs, critical }`, `diagnoseSpans` (separate-trace, unlinked-trace, linked-trace + validation issues) |
| `instrument` | `PlanNode` (before/after ms, children, `parallel`, `remote: { propagate }`, `job: { link, delay }`, `skewMs`, `unended`), `planDuration`, `realize(plan, ids, start, resource, traceId?)`, `jitter`, `captureText`, `storeFields`, `llmTiming` / `llmPlan` (from `lib/latency.ts`), `TOOL_MS`, `toolPlan`, `agentPlan(trace, goal, options)` (from `lib/agents/runtime.ts`), `teamPlan(run, names, options)` (from `handoffs.ts`), `cutReply`, `finalReply`, `runRetrieval(chunks, setup)` → `RetrievalRecord` (from `lib/rag/`), `retrievalAttributes`, `retrievalPlan`, `diagnoseTrail` + `TRAIL_LABEL` (extends `lib/evalsec/ragEval.ts`), `breaksFilter`, `requestPlan` (wraps a `lib/appeng/api.ts` pipeline run) |
| `logs` | `clock`, `toJson`, `toLine`, `redactRecord` (PII via `lib/evalsec/guardrails.ts`, credential fields dropped), `createLog`, `lintLine` + `LINE_PROBLEM_LABEL`, `runQuery` (where, level, from/to, groupBy), `groupBy`, `fieldOf`, `normaliseMessage`, `fingerprint`, `errorGroups` |
| `traffic` | `DayConfig`, `DayRequest`, `Day`, `generateDay(config)`, `traceOf(day, request)` (spans built on demand, same IDs every time), `cachedDay(config)`, `API_SERVICE`, `AGENT_SERVICE` |

Earlier engines it calls: `lib/latency.ts`, `lib/appeng/api.ts`, `errors.ts`, `ratelimit.ts`, `lib/agents/runtime.ts` (through `shop.ts`), `handoffs.ts` (types), `tokens.ts`, `lib/rag/search.ts`, `rerank.ts`, `filter.ts`, `pipeline.ts` (`judgeResults`), `lib/evalsec/guardrails.ts`, `ragEval.ts`, `claims.ts` (types). `gateway.ts` is not used: the day's gateway (timeout, fallback) is in `traffic.ts`, simple enough not to need it.

**For Phase 22**
- `metrics.ts`, `spend.ts`, `outcomes.ts` and `alerts.ts` can read `day.requests` directly (status, durationMs, ttftMs, input/output tokens, model, promptVersion, tenant, feature, fellBack, incidents) and open spans only for exemplars (`traceOf`).
- Adding fields to `DayRequest` is safe; adding random draws inside `generateDay` changes every request ID after that point. Draw new randomness from `seededRandom(hashSeed(id))` per request (as the jitter does) to keep the IDs.
- The incident window constants are in `DAY.incidents` (`at(h, m, s)` gives ms).
- The last Intermediate lesson and the Intermediate review (in `REVIEWS`) land together, or `topics.test.ts` fails. Copy to update then: Faq ("Beginner level open") and README.
- Lessons say "the OpenTelemetry lesson later in this topic" and "the GenAI conventions lesson later in this topic" without links: link them once they are `available`.

**Verification done** (production build on port 3100 and a dev server on 3200; installed Chrome via `playwright-core` and `axe-core` from the session scratchpad; the scripts were not committed)
- All 4 lessons completed at 375px with each game played in place (last-option clicks: 3/9, 4/11, 1/9, 1/8), on the production build and on the dev server: no console messages, no hydration warnings, no axe violations, no overflow.
- All 4 games in the arcade at 375px: result reached, best score kept after a reload, Play again restarts round 1. Full scores are proved by the tests, not played.
- The review completes and "Best score" shows on the hub. Hub: 4 lesson links, 8 "Coming in a later update", the Watchtower link, the review link. `/learn` and `/`: no "Coming soon", 7 open topics. Arcade lists 4 games. Sitemap, share images (200) and the Course JSON-LD include the topic; Intermediate lessons and reviews 404. Lesson text is in the server HTML.
- With one lesson done in each of the seven topics: `/progress`, `/learn`, the header (7%) and the landing Continue card agree; export → reset → import restores lessons, the review and the game best exactly.
- No traffic material or `lib/obs` code in the first-load scripts of the 4 lessons, the hub or `/` (17 scripts, 861 KB on a lesson page).
- The four animations looked at as still pictures and moving at 360px; heights hold within about 40px while playing.
- Regression at 1280px, each with its game played: `tokens`, `user-prompts`, `chunking`, `tool-calling`, `caching`, `trajectory-evaluation`. This covers Phase 20's carry-overs (other topics in a browser, 1280px, a game played in a lesson).
- Not run: Lighthouse, a keyboard-only play of the four games, real phones.

**Gotchas**
- A lesson's hidden steps are in the DOM: select `figure:visible` (or `[data-lesson-step]:visible`) in browser scripts, not the last element.
- A game loads lazily after "Start the game": a driver must wait for its buttons rather than give up on the first empty look.
- `axe` flags `label-content-name-mismatch` when a button's `aria-label` differs from its visible text: let the content name it.
- Git Bash rewrites a leading `/` in arguments too: use `MSYS_NO_PATHCONV=1` when passing URL paths to a script.
- Vitest here swallows `console.log` from tests: write exploration output to a file.
- `vite` and `rolldown` are in `node_modules` (esbuild isn't): `npx vite build --config <file>` with an `@` alias bundles project code for a browser timing run.
- The PII detector's phone pattern needs a full number (`202-555-0142`), not `555-0142`.

### Phase 22 (2026-12-19)
**What exists**
- AI Observability's Intermediate level: lessons 05–08 are `available` (8 of 12), with the Intermediate review (`data/topics/ai-observability/reviews/intermediate.ts`, 10 questions: one `match`, one `estimate`). Loaders and `REVIEWS` are updated.
- Content: `content/ai-observability/intermediate/05…08-*.mdx` (9–11 steps each). Beginner lesson 1 now links to the OpenTelemetry lesson.
- Animations: TailLatency, TokenMeter, OutcomeFunnel, CollectorPipeline. All compute from the traffic day.
- Lesson blocks in `components/lesson/ObsNotes.tsx`: `UsageFieldNotes`, `SloNotes`, `OtelPartsNotes`, `CollectorNotes`; samples `latency`, `cost`, `outcome`, `provider` in `obsSamples.ts`.
- Facts (`asOf` 2026-12): `slo` (new), `otel.sdkCode`, `otel.samplers`, `otel.collector` and more docs URLs, and `providers.*.cachedUsage` / `reasoningUsage`.
- New material, lazy only: `data/topics/ai-observability/incidents.ts` and `collector.ts`.
- Tests: `lib/obs/intermediate.test.ts`, `data/topics/ai-observability/intermediate.test.ts`, `components/games/obs-intermediate.test.ts`. 1,422 tests, 1 skipped (the Advanced review).
- Copy updated: Faq and README ("Beginner and Intermediate levels open").

**Intermediate inventory** (lesson ID is `ai-observability/intermediate/<slug>`)

| # | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|
| 5 | `latency` | TailLatency | `p95-hunter` | 10 | `panels()`, `periodViews()`, `isSlice`, `bestSlice` |
| 6 | `token-usage-cost` | TokenMeter | `spend-watch` | 8 | `spikeViews()`, `runTuner(settings)` |
| 7 | `success-failure-rates` | OutcomeFunnel | `alert-desk` | 9 | `REQUESTS`, `runTuner(settings)` |
| 8 | `opentelemetry` | CollectorPipeline | `collector-config` | 11 | `CARDS`, `runSampling(settings)` |

**The engine added** (`lib/obs/`, pure; only `spend.ts` reads `lib/appeng/` prices, and nothing imports data)

| Module | Exports |
|---|---|
| `metrics` | `percentile` (nearest rank, from `lib/appeng/sim.ts`), `mean`, `summarise`, `LATENCY_BOUNDS`, `bucketOf`, `histogram`, `estimatePercentile`, `mergeHistograms`, `perSecond`, `groupItems`, `seriesCount`, `exemplars`, `sliceScores(items, dimensions, valueOf, target)` |
| `spend` | `UsageRow` (`input` includes `cached`), `rowUsd`, `totals`, `spendBy`, `diagnoseSpike(before, after)` + `SPIKE_LABEL`, `reconcile`, `usageSeries(config)` (hourly rows over days, with `changes`), `HOUR`, `DAY_MS` |
| `outcomes` | `classify`, `fieldsOf(request)`, `tally`, `funnel`, `REASON_LABEL`, `judgeSample(requests, setup)`, `passRate`, `burnRate`, `budgetShare`, `budgetUsed`, `daysLeft`, `countsAgainstSlo` |
| `alerts` | `AlertRule { id, slices, read, breaches, forMs, evidence? }`, `evaluateRules`, `AlertIncident { id, title, from, to, slice, affects? }`, `matchIncidents(alarms, incidents, graceMs)` → `{ incidents, caught, falsePages, medianDelayMs }`, `sameSlice`, `between`, and the rules `errorRateRule`, `burnRateRule`, `qualityRule`, `thumbsDownRule`, `totalSpendRule`, `dailySpendRule`, `costPerTaskRule` |
| `otel` | `shouldSample`, `traceIdPosition`, `simpleProcessor`, `batchProcessor`, `createTracerProvider`, `toOtlp`, `traceFacts`, `tailKeeps` (`TailPolicy`: status-error, latency, numeric-attribute, probabilistic, attribute), `collect(traces, config)`, `storedUsd` |

**Changed in Phase 21's code**
- `DayConfig` gained `knowledgePrefixTokens`, `outcomes` (rates) and the `longDocs` and `cacheBreak` incidents. `DayRequest` gained `cachedTokens`, `modelCalls`, `answer` (`right` / `stale-policy` / `guess` / `refusal`), `validationRetry`, `escalated`, `feedback`, `stopReason`, `ledgerOk`. Root spans carry `acme.ttft_ms`.
- `KnowledgeCase` gained `correct`, `timeoutAnswer`, `timeoutCorrect`; `OpsCase` gained `ledgerOk`; `LlmCall` gained `cached` (timing reads only the uncached input).
- No earlier topic's engine changed. Request IDs and the support tickets are unchanged.

**For Phase 23**
- **Renaming in the Collector is not built yet:** `CollectorConfig` has `deleteKeys`, `redactKeys`, `dropNames` and `tail`, but no transform step. `semconv.ts` (A9) needs one, for example `renameKeys`, applied in `collect`.
- "Was the data kept?": `shouldSample` then `tailKeeps(policies, traceFacts(spans))`, as `collector.sample` does. "Was it detected?": `runAlerts(settings).incidents`. "Was personal data stored?": `collect` counts what it redacted, and `lib/evalsec/guardrails.ts` detects it.
- `incident.ts` can read `alertIncidents()` and `COST_INCIDENTS`. The wrong refund is the only request with `ledgerOk: false`.
- `toOtlp`, the tracer provider, the processors, `reconcile`, `seriesCount` and `daysLeft` are tested but no lesson screen uses them yet.
- Cached tokens are on spans as `acme.usage.cached_input_tokens`: A9 should give the standard name, or say there is none.
- Beginner lessons 2 and 3 still say "the GenAI conventions lesson later in this topic": link them once A9 is `available`.
- The last Advanced lesson and the Advanced review (added to `REVIEWS`) land together, or `topics.test.ts` fails. Copy to update then: Faq and README; the hub then needs the "Path complete" card, and the deployment phase is numbered 24.
- A game with alert-style tuning can reuse `kit/AlarmTuner.tsx`; an animation that swaps content can reuse `anim/Stacked.tsx`.

**Verification done** (production and dev builds, installed Chrome via `playwright-core` and `axe-core` from the session scratchpad; the scripts were not committed)
- All 4 lessons completed with their games played in place at 1280px, full score in each, no axe violations; the hub then shows 4 of 12 lessons with the Intermediate level done. Lessons walked at 360 and 375px: no overflow, no button under 44px, no axe violations, no console messages.
- All 4 games reach full score in the arcade at 360 and 375px, and by keyboard alone at 414px with no lost focus.
- The review completes and its best score shows on the hub. No hydration warnings on a dev server over the 4 lessons and `beginner/error-request-logs`.
- The traffic day generates in 94–106 ms in Chrome at 4× CPU throttling (material 58–71 ms); the alert replay takes about 45 ms, the spend replay 135–139 ms, the first sampling 45 ms.
- The four animations looked at frame by frame at 375px; their height doesn't change while playing.
- Regression: `traces-and-spans` and `error-request-logs` walked; Budget Cutter, Gateway Config and Judge the Judge played to a result by random clicks (their scoring is held by tests).
- Not run: Lighthouse, real phones, Safari and Firefox.

**Gotchas**
- An alarm for the whole system (`slice: {}`) agrees with every incident's slice. Matching on time and slice alone credited random 503 spikes with catching the day-long German bug: that is what `evidence` and `affects` are for.
- Every change to the traffic day moves the tuned thresholds (alerts, sampling, the slow spells). Run `data/topics/ai-observability` and `components/games/obs-*` tests after any change.
- Time to first token is what a slow threshold should read here: ordinary drafted replies take longer in total than the incidents' slow requests.
- Several `.ts` and `.md` files have CRLF line endings, so a scripted search for a multi-line string can miss. The Edit tool handles it.

### Phase 23 (2026-12-19)
**What exists**
- AI Observability is complete: all 12 lessons are `available`, with 3 reviews. With it, **the whole AI Developer path is built**: 7 topics, 102 lessons.
- Content: `content/ai-observability/advanced/09…12-*.mdx` (10–11 steps each). The Advanced review is `data/topics/ai-observability/reviews/advanced.ts` (10 questions: one `match`, one `order`; 3 tagged `full-visibility`).
- Animations: SharedNames, ToolLedger, HashChain, FullVisibility.
- Lesson blocks added to `components/lesson/ObsNotes.tsx`: `GenAiRequirements`, `GenAiMetricNotes`, `CustomNamesNote`, `LogKinds`, `PlatformNotes`; samples `conventions`, `toollog`, `audit` in `obsSamples.ts`.
- Facts (`asOf` 2026-12): `genaiSemconv` completed (span names, attributes, content capture, metrics, renames, custom-name rule, OpenInference note), `observabilityPlatforms` completed (maker, source, hosting, OTLP, features; each cloud's traces, metrics, logs), `otel.collector.transform`.
- New material, lazy only: `data/topics/ai-observability/{conventions,toolRuns,auditLog,nightShift}.ts`.
- "Topic complete" on the last topic renders `EndOfPath` (`components/learn/PathComplete.tsx`); `/learn` renders `PathComplete` once all seven topics are done. A topic is last when the hub passes no `upNext`.
- Tests: `lib/obs/advanced.test.ts`, `data/topics/ai-observability/advanced.test.ts`, `components/games/obs-advanced.test.ts`. 1,345 tests, none skipped.
- The deployment plan is now `docs/plan/phase-24-deploy.md`.

**AI Observability inventory** (lesson ID is `ai-observability/<level>/<slug>`)

| # | Level | Slug | Animation | GameId | Max | Game logic |
|---|---|---|---|---|---|---|
| 1 | beginner | `traces-and-spans` | SpanWaterfall | `trace-detective` | 9 | `readRounds()`, `joinRounds()` |
| 2 | beginner | `llm-tool-call-tracing` | AgentTraceTree | `span-inspector` | 11 | `inspectRounds()`, `storedValue` |
| 3 | beginner | `retrieval-tracing` | RetrievalSpan | `chunk-trail` | 9 | `TRAIL_CASES`, `trailDiagnosis` |
| 4 | beginner | `error-request-logs` | LogTrail | `log-sleuth` | 8 | `LINES`, `QUESTIONS` |
| 5 | intermediate | `latency` | TailLatency | `p95-hunter` | 10 | `panels()`, `periodViews()`, `bestSlice` |
| 6 | intermediate | `token-usage-cost` | TokenMeter | `spend-watch` | 8 | `spikeViews()`, `runTuner` |
| 7 | intermediate | `success-failure-rates` | OutcomeFunnel | `alert-desk` | 9 | `REQUESTS`, `runTuner` |
| 8 | intermediate | `opentelemetry` | CollectorPipeline | `collector-config` | 11 | `CARDS`, `runSampling` |
| 9 | advanced | `genai-semantic-conventions` | SharedNames | `attribute-fixer` | 12 | `NAME_ROUNDS`, `ROWS` (from `validateSpan`), `scoreProblems` |
| 10 | advanced | `tool-logs` | ToolLedger | `replay-desk` | 8 | `INVESTIGATIONS`, `answers`, `tryFix` |
| 11 | advanced | `audit-logs` | HashChain | `audit-trail` | 11 | `CARDS`, `brokenSeq()`, `approver()` |
| 12 | advanced | `full-visibility` | FullVisibility | `night-shift` | 12 | `STAGES`, `night(picks)`, `score` |

**The final `lib/obs/` API** (pure; nothing reads the clock; only `spend.ts` reads prices and only `instrument.ts`, `semconv.ts` and `incident.ts` read `FACTS`)

| Module | Exports |
|---|---|
| `types` | `Span`, `SpanEvent`, `SpanLink`, `Resource`, `Trace`, `LogRecord`, `MetricPoint`, `Histogram`, `ToolLogRecord`, `ToolOutcomeKind`, `AuditFields`, `AuditEntry`, `Incident`, `SIMULATED_TRAFFIC_LABEL` |
| `trace` | `createIds`, `encodeTraceparent`, `parseTraceparent`, `buildTree`, `validateTrace`, `selfTime`, `criticalPath`, `waterfall`, `diagnoseSpans` |
| `instrument` | `PlanNode`, `realize`, `captureText`, `storeFields`, `llmPlan`, `toolPlan`, `agentPlan`, `teamPlan`, `runRetrieval`, `retrievalPlan`, `diagnoseTrail`, `requestPlan` |
| `logs` | `clock`, `toJson`, `toLine`, `redactRecord`, `createLog`, `lintLine`, `runQuery`, `groupBy`, `fingerprint`, `errorGroups` |
| `traffic` | `generateDay`, `traceOf`, `cachedDay` |
| `metrics` | `percentile`, `mean`, `summarise`, `histogram`, `estimatePercentile`, `mergeHistograms`, `groupItems`, `seriesCount`, `exemplars`, `sliceScores` |
| `spend` | `rowUsd`, `totals`, `spendBy`, `diagnoseSpike`, `reconcile`, `usageSeries` |
| `outcomes` | `classify`, `tally`, `funnel`, `judgeSample`, `passRate`, `burnRate`, `budgetUsed`, `daysLeft`, `countsAgainstSlo` |
| `alerts` | `evaluateRules`, `matchIncidents`, and the rules (error rate, burn rate, quality, thumbs-down, total, daily and per-task spend) |
| `otel` | `shouldSample`, `simpleProcessor`, `batchProcessor`, `createTracerProvider`, `toOtlp`, `traceFacts`, `tailKeeps`, `collect` (`rename`, `deleteKeys`, `redactKeys`, `dropNames`, `tail`), `storedUsd` |
| `semconv` | `RULES`, `KNOWN`, `isConventional`, `isInvented`, `isOwnNamespace`, `spanType`, `validateSpan`, `renameAttributes`, `mapSpan`, `backendView` |
| `sha256` | `sha256` |
| `audit` | `append`, `buildLog`, `verify(log, { head })`, `tamper`, `chainOf`, `queryAudit`, `policyInForce`, `staleEntries`, `canonical`, `hashEntry` |
| `toolLog` | `guardTool`, `allowRecipients`, `requireLookedUpOrder`, `recordRun`, `queryTools`, `replayTools`, `replay`, `diffRuns`, `refundsOf`, `judgeRefunds`, `tryChange` |
| `incident` | `TelemetryConfig`, `runNight(config, input)`, `keeps`, `spansStored`, `latencyAlarm`, `qualityAlarm`, `replyCostRatio`, `cardCopies` |

Earlier engines it calls now also include `lib/agents/runtime.ts` for replay (`run`, `sameCall`).

**For Phase 24 (deployment)**
- Everything is built. Start with the release check: re-verify `data/facts.ts` (most `asOf` values are 2026-12) and read all of Known issues.
- Env vars: `NEXT_PUBLIC_FEEDBACK_EMAIL` is needed at build time beside the three in the plan.
- Lighthouse ≥ 90 on a lesson of each topic is in the plan's acceptance criteria: several topics' pages have never been run (see Known issues).

**Verification done** (production build and a dev server; installed Chrome via `playwright-core`, `axe-core` and `lighthouse` from the session scratchpad; the scripts were not committed)
- lint, typecheck, 1,345 tests and build pass (257 pages).
- All 12 AI Observability lessons walked: the Advanced four at 375px with each game played in place to full score (production, and again on the dev server), the other eight at 360px on the dev server with each game started. No console messages, hydration warnings, axe violations or overflow.
- All 12 games reach a result in the arcade: the Advanced four to full score by mouse at 360px and by keyboard at 414px with no lost focus and the best score kept after a reload; the other eight by random keyboard play at 360 and 414px.
- All 3 reviews complete and keep a best score. With only this topic seeded as done, the hub lists the six unfinished topics; with everything done it says the path is complete and `/learn` shows the card. `/progress` shows 102 of 102, and each topic's arcade lists all its games (15, 12, 15, 16, 15, 17, 12).
- The new animations hold their height while playing at 360px; the in-app motion setting wins over the system preference both ways.
- Regression: `tokens`, `user-prompts`, `chunking`, `tool-calling`, `caching`, `test-datasets`, `authorization`, `regression-testing` walked on production and dev.
- No topic material in any first-load script of the Advanced lessons, the hub, `/learn` or `/`. Sitemap lists the 4 lessons and the review; share images return 200.
- Lighthouse 100 in all categories on `advanced/full-visibility` and `/`.
- Night Shift computes in 139 ms at 4× CPU throttling.
- Not run: real phones, Safari, Firefox, a screen reader.

**Gotchas**
- `npm test` fails every file when the shell's drive letter is lowercase (`e:\`): `Set-Location 'E:\…'` first.
- `20261123` also appears in React's canary version string, so it is a false marker when checking first-load scripts for traffic material.
- `data/topics/ai-observability/material.test.ts` fails on any clock read in the topic's data, `new Date(...)` included.
- Phase 22's note of 1,422 tests was wrong: the suite had 1,311 at the start of this phase.
- In a browser driver, a step's "Play it" label is also monospace: select a game's prompt by more than `.font-mono`.

### Lesson-flow polish session (2026-12-21, after Phase 23, commit `2e1b4bb`)
Not a numbered phase: three changes the owner asked for after using the lessons. Phase 24 is still next.

**What changed**
- **No Continue button.** `components/lesson/LessonPlayer.tsx` puts a 1px sentinel under the last revealed step. An `IntersectionObserver` (`rootMargin` 80px below) fires `continueLesson` after 300 ms once the sentinel is on screen; after a check or game step it waits 1,100 ms so the explanation can be read. It is paused while the resume banner shows and until `useHydrated()`. Without `IntersectionObserver` it continues after the delay. The page grows in place and never scrolls by itself, except "Resume at step N" (`reach(index, true)`). The Enter/Space handler, the Continue button and the game result's "Continue the lesson" button are gone (`components/lesson/Game.tsx` no longer passes `onContinue`; `GameShell` still accepts it, unused by lessons). While blocked, the bottom shows a hint and, for a game, "Skip for now" (which now only resolves the step; auto-advance does the rest).
- **Checks merged into one section.** `lib/mdx/remark-step-index.mjs` (`mergeChecks`) turns each run of two or more consecutive `<Step kind="check">` into one step titled "Check your understanding" holding `<CheckSet>` around the original `<Check>` elements. Lesson MDX is untouched (still 2–3 check steps each, one `<Check>` per step). A lone check step is left alone. The exported `steps` entry for a merged step carries `checks: n`.
- **`components/lesson/CheckSet.tsx`** (registered in `mdx-components.tsx`): "Question i of n", numbered tabs (locked until the one before is answered, ticks when answered, answered ones can be revisited), one question visible, all kept mounted (`hidden`, so state survives), "Next question" (`data-focus-next`) once the current one is solved. When all are solved it calls `resolve(stepIndex)` once; nothing happens when the step was restored from saved progress.
- **`Check.tsx`** reads `CheckSlotContext` (`{ position, onSolved }`, exported from `Check.tsx`). In a set it reports `recordFirstTry(index, correct, position)` and calls the slot's `onSolved`; alone it behaves as before.
- **Durations removed** from the data and the type (`TopicMeta.duration` is gone), the landing trail (`PathTrail`), `/learn` and the topic hub. The hub still shows a topic's tools.
- `vitest.config.mts` now includes `**/*.test.{ts,tsx}`.

**Contracts added or changed** (also in CLAUDE.md's lesson section)
- `StepInfo.checks?: number` (`lib/lessonFlow.ts`): how many questions a check step holds; absent means one.
- `checkOrdinal(steps, index)` is now the position of the step's first question among **all questions**, so it sums `checks ?? 1`. `LessonContext.recordFirstTry(index, correct, within = 0)` counts `checkOrdinal + within` against the saved `checksTotal`, so reloads still don't double count.
- A lesson's step count is now lower by one or two (for example "What LLMs are" went from 10 to 8). `data/topics/topics.test.ts` still checks the **source** (kinds, one `<Check>` per source check step), so a lesson author keeps writing one check step per question.

**Tests added:** `lib/mdx/remark-step-index.test.ts` (merging, a lone check, the exported `checks`), `components/lesson/CheckSet.test.tsx` (jsdom with `react-dom/client` and `act`; one question at a time, locked tabs, first tries by position, one `resolve`), and a `checkOrdinal` case in `lib/lessonFlow.test.ts`. 1,351 tests pass.

**Gotchas**
- **Stale dev cache.** After editing `lib/mdx/remark-step-index.mjs`, `next dev` kept serving the old compiled lessons even after a restart, and a fresh incognito window showed the old layout: Turbopack's persistent dev cache (`.next/dev/cache/turbopack`) is keyed on the lesson files, not on the plugin. A production build was right (8 steps, "Check your understanding"). Fix: stop the server, delete `.next`, start again. Recorded in CLAUDE.md's gotchas.
- `next dev` refuses a second dev server in the same folder, and a build writes `.next`, so to build beside a running dev server I temporarily set `distDir` from an env var. It was reverted; `next build` also rewrote `tsconfig.json` (formatting and the extra `distDir` types include), so run `git checkout tsconfig.json` after any build with a different `distDir`.
- jsdom has no `innerText`, which `Feedback` reads: the component test defines it on `HTMLElement.prototype`.
- A check's tab for question i is open when i is solved, current, or i−1 is solved. The old "Continue" order rule (questions answered in order) is what keeps the first-try accounting correct, so don't let a future change open later tabs early.

### Phase 24 (2026-12-21)
**What exists**
- **Live site:** https://aiquest.zeeshanai.cloud (all routes over HTTPS, `http` redirects with 307, certificate by Let's Encrypt, valid until 2027-03-21 and renewed by Coolify's Traefik).
- **Coolify:** project "AI Quest" (`uxdgl311nhfvfiiqng9asin6`), app `ai-quest`, UUID `cz3a9eprjku90kr4kquzeuc2` (also the `COOLIFY_APP_UUID` repo secret). Railpack, port 3000, repo `mzeeshanaltaf/ai-quest` branch `main`, server `localhost` (`j1234smx72kcb6aeovlaa9f7`). Coolify's own "Auto Deploy" is off.
- **Env vars in Coolify** (all build time and runtime): `NEXT_PUBLIC_SITE_URL=https://aiquest.zeeshanai.cloud`, `NEXT_PUBLIC_FEEDBACK_EMAIL`, `RAILPACK_NODE_VERSION=22`, `RAILPACK_INSTALL_CMD=npm install` (the same as Pathfinder), and `NEXT_PUBLIC_UMAMI_SCRIPT_URL` (`https://analytics.zeeshanai.cloud/script.js`) and `NEXT_PUBLIC_UMAMI_WEBSITE_ID` (AI Quest's own Umami website, not Pathfinder's). The Umami values were first written by the owner in `.env.local`.
- **DNS:** one `A` record added in Hostinger DNS: `aiquest` → `76.13.7.106`, TTL 300. Nothing else changed. To roll back, delete that record.
- **Auto-deploy:** `.github/workflows/deploy.yml` (a copy of Pathfinder's: POST to Coolify's deploy API, 5 tries), repo secrets `COOLIFY_API_TOKEN` (the deploy-scoped token) and `COOLIFY_APP_UUID`. No repo webhooks exist.
- **`/about` page** (`app/about/page.tsx`, added at the owner's request after the first deploy): what the site is, the five lesson parts, the topics and levels (counts come from `data/curriculum.ts`), what is saved and where, the Umami note, an accuracy note and feedback/source links. It is a server component built from the UI primitives, linked from the footer, in `app/sitemap.ts` and in CLAUDE.md's routes table. It says the content was written with Claude and has not been reviewed line by line by an AI specialist, which matches the Known issues list; the owner may want to reword that. The author line links to `https://zeeshanai.cloud`, the code link to the GitHub repo.
- `CONTENT_UPDATED` is 2026-12-21; README has a Deployment section; CLAUDE.md's hosting line says the domain is confirmed.
- Two pushes so far (`1653c9b`, `9653d8e`): both ran the "Deploy to Coolify" Action green (12–13 s, HTTP 200 on the first attempt). A build then takes about 3.5–7 minutes before it is live. A 401 from the workflow means the token scope, a 404 the UUID.

**Carry-overs** (why this phase is ⚠️; 1 and 2 are closed, 3 is open)
1. ~~**`lesson-feedback` in Umami is unverified.**~~ **Verified 2026-12-21:** the owner rated a lesson on the live site and the event shows under Events in Umami. Not checked: the event sent when leaving a lesson without picking a reason (`reason: "none"`).
2. ~~**Share images in a real social-preview tool.**~~ **Closed 2026-12-28:** the owner checked the share images and they look good.
3. Lesson flow on real phones, with a screen reader, keyboard-only and in Safari and Firefox (see Known issues).

**Verification done** (production build locally, then the live site; Chrome through `playwright-core`, `lighthouse` from the session scratchpad; scripts not committed)
- lint, typecheck, 1,351 tests and build pass (258 pages with `/about`), at the start and again at the end of the session. All 140 sitemap URLs return 200 on the live domain; a lesson's `og:image` and canonical use `https://aiquest.zeeshanai.cloud`; the root and per-topic share images, `robots.txt` and the manifest return 200.
- `/about`: axe 0 violations, no overflow, no console messages at 375 and 1280px, Lighthouse 100 in all four categories (locally and live). A live page view reaches Umami.
- **Lesson flow, in Chrome at 375px with touch and reduced motion** (locally and on the live site): "Tokens" opens its steps as the page scrolls (a short step opens the next within about 0.5 s), the game blocks and "Skip for now" opens the next step, the check section holds three tabs, "Next question" moves on, and the lesson ends on "Lesson complete" at step 8 of 8. No console messages or hydration warnings. Not checked: real phones, a screen reader, keyboard-only through the new flow, Safari, Firefox.
- **Lighthouse (desktop-less default, mobile profile), 100 in all four categories** on `/`, `/learn`, a lesson from each of the seven topics (locally, plus `tokens`, `prompt-versioning`, `chunking`, `tool-calling`, `api-design`, `test-datasets`, `full-visibility` on the live site) and `/learn/rag/arcade`. `/progress` is 89 performance (a local run) and 66 SEO on purpose: it is `noindex`.
- Live checks: `robots.txt` and `sitemap.xml` (139 URLs) and the canonical use `https://aiquest.zeeshanai.cloud`; `/opengraph-image` and a topic's share image return 200; an unknown topic returns 404; Pathfinder, Coolify and Umami still answered 200/302 after the proxy restart.

**Gotchas**
- `.env.local` token values contain `|`, so `source .env.local` in bash breaks and prints part of a token in the error. Read the file with a script instead.
- In Git Bash an argument that starts with `/` (`/servers`, `/learn`) is rewritten to a Windows path: set `MSYS_NO_PATHCONV=1`.
- Traefik tried the certificate when the app was created, before the DNS record existed, and backed off (`NXDOMAIN`). `docker restart coolify-proxy` fixed it (about 40 s, every app on the box blips). Next time add the DNS record **before** the first deploy to avoid the restart.
- This Coolify's build pack is `railpack` (not `nixpacks`), and its env API fields are `is_buildtime` / `is_runtime`.
- The root API token in `.env.local` expires 30 days after issue (about 2027-01-20); it was only needed for provisioning.
- `NEXT_PUBLIC_*` values are baked in at build: setting the Umami variables in Coolify changed nothing on the live site until the next deploy finished.
- In this session the permission check blocked `git commit` and `git push` until the owner approved the exact command, so a deploy push may need that approval in a later session too.
- A Coolify API client for sessions to reuse is easy to write: a few lines of Python reading `COOLIFY_API_TOKEN_ROOT` from `.env.local` and sending a bearer token to `https://coolify.zeeshanai.cloud/api/v1`. `GET /deployments/<uuid>` returns the deployment's own `status` at the top level; `GET /applications/<uuid>/deployments` has a different shape, so poll the site instead.

**Follow-ups**
- Refine the feedback questions once Umami has data.
- Add "Learn in depth" links from Pathfinder to AI Quest, in the Pathfinder repo.
- A human review of the lesson content (see the "For a human expert to review" list in Known issues).

### Lesson videos planning session (2026-12-25)
- Every lesson gets a short animated video. Phases 25 to 46: one setup phase, then one topic level (4 to 6 videos) per session, 101 videos in all.
- Agreed with the owner: roadmap order; the owner reviews each batch at the end of its phase. For now the videos are only made; uploading to YouTube and the player in the app (click-to-load, plus an "Open on YouTube" link) are Phase 47, when the owner decides to publish.
- After Phase 26, phases from different topics can run in parallel sessions, with the rules in the guide.
- The shared workflow is [docs/plan/lesson-videos.md](docs/plan/lesson-videos.md). Progress is in [docs/video-tracker.md](docs/video-tracker.md).
- The pilot, Tokens (3:42), is made and approved, in `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\beginner\tokens`. Video projects live outside this repo and have no backup.
- The Phase 24 carry-overs and follow-ups are still open and are not part of these phases.

### Phase 25 (2026-12-25)
**What exists**, in `C:\Users\Zeeshan\.explainroo\videos\_ai-quest\` (outside this repo, no backup)
- `README.md`: every function and piece with its options. **Read it before writing a scene.**
- `kit.js`: the pilot's kit (`robot`, `tokenRow`, `layoutTokens`, `brick`, `flow`, `logoMark`, colours) plus:
  - whole scenes: `quiz(s, { from, answer, unit, work, ... })`, `recap(s, [[icon, text, color?, at?], ...], { title })`, `endCard(s, { game })`. Their default cues are `#answer`, `#work`, `#r1` to `#r3`, `#game` and `#url`;
  - parts: `heading`, `source`, `badge`, `verdict` (tick or cross), `countdown`;
  - helpers: `fitSize`, `textWidth`, `wrapText`, `later`.
- `pieces/`: `chat` (chat.js), `documentCard` (document.js), `cardRow` (cards.js), `pipeline` (pipeline.js), `table` (table.js). Each describes its options in a comment at the top.
- `template/`: `video.json`, `script.md`, `scenes.js` and `facts.md`. The starter runs as it is.
- `new-video.mjs`, `ai-quest-look.json`, `assets/fonts/` with the licences.

**Starting a video** (from `C:\Users\Zeeshan\.explainroo`)
1. `node videos/_ai-quest/new-video.mjs <topic> <level> <lesson-slug> --title "..." --game "..."`. The two flags are optional: they fill in the title and the end card. An existing project is refused.
2. Fill in `facts.md`, write `script.md`, run `voice`, write `scenes.js`, then follow "Making one video" in the guide.
3. After changing the shared kit, run the command with `--update-kit` for each project that needs it. It replaces the project's `kit.js`, look, pieces and fonts, so never edit those copies: change `_ai-quest` instead. Files that exist only in the project are kept.

**Adding a piece:** its own file in `pieces/`, importing from `../kit.js`, with an options comment at the top and a line in the README. Look at it in a still with the longest text it will hold.

**Gotchas**
- `check` does not notice text that spills out of its card. The kit's fitted text now stops with `"..." does not fit in N pixels`, which `check` reports as an error. Text placed directly with `s.text` or `s.draw` still needs a look at the stills.
- A scene that throws makes `still` and `sheet` fail for every scene of that call, or for a neighbouring scene through the transition. Run `check` first.
- `quiz` needs `from: s.cueEnd('last word of the question')`. A word that is said twice in the scene needs the second argument, `s.cueEnd('word', 2)`.
- `voice` must finish before `check`, `still` or `sheet` start. After that, up to four of them can run at once.
- Scenes with only `{min=5}` and no narration need no voice time, which makes a quick test project for new pieces.
- `check` hints that are fine to leave: the end card's long hold, and chapters under 10 seconds while the script is still the starter text.

**Verification done:** a throwaway starter project ran `voice` (100% of words confirmed), `check` (0 errors) and a `sheet`. A second one showed every function and piece in 14 scenes with long text (`check`: no problems), and the stills were looked at. Both were deleted. All 83 files of the pilot have the same hashes as before. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked:** no MP4 was rendered with the new kit, so `render`, `verify` and the sounds the pieces make are first tried in Phase 26. Nobody has watched the motion; it was judged from still frames.

### Phase 26 (2026-12-25)
**What exists:** four videos, approved by the owner on 2026-12-25 without notes, in `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\beginner\` (outside this repo, no backup). Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen.

| Video | Length | Main visual |
|---|---|---|
| `what-llms-are` | 3:09 | Read, score, pick, add, with bars; then a paragraph of 52 guesses |
| `tokenization` | 3:14 | Four words glued together over six rounds while the vocabulary fills |
| `context-window` | 2:53 | A chat scrolling out of a window for four messages; a token budget bar |
| `hallucination` | 3:10 | A fact check sweeping over an answer about the Eiffel Tower |

**Added to the kit** (`_ai-quest/`, options in its README)
- Pieces: `odds.js` (`oddsBars`), `window.js` (`chatWindow`), `scan.js` (`factScan`), `budget.js` (`budgetBar`). Temperature and Top-p (Phase 27) can use `oddsBars`.
- `cardRow` has `slots: true`: dashed empty places until each card arrives.
- `threads.mjs`: limits the threads of a `voice` run, so four can run at once.

**How a batch goes quickly**
1. Create all the projects, then **read or delete the starter `script.md`, `scenes.js` and `facts.md` before writing them**: the Write tool refuses files it has not read. The first voice run here voiced the starter text because of this.
2. `voice` needs a `scenes.js` to exist, even an empty `export default {};`.
3. Voice four projects at once with `threads.mjs` (command in the kit's README): about 100 s for 12 minutes of speech. Without it, four at once took over 4 minutes for 4 minutes of speech.
4. `check` on all projects at once takes seconds, and 51 scene sheets took 9 s at four at a time.
5. A final render takes about 40 s per video. Keep renders one at a time; the four `verify` runs can go together.

**Gotchas**
- `s.mark('name')` has no `#`; `at: '#name'` and `later(s, '#name', 0.5)` do.
- The speech check mishears single letters in a row ("L and O"). "The letter L and the letter O" works. Words that sound alike (write/right, four/for) stay as warnings and are fine.
- A scene whose first card waits for a cue opens blank for 2 to 4 seconds. Use `slots`, or show the question first.
- When the opening shows an example that a later scene examines, use the same wording in both.
- Mark a chapter only where it lasts 10 seconds or more; the hook is often too short on its own, so let it run into the next scene.
- `grep -P` and `<( )` with ffmpeg don't work in this Git Bash: use `sed` and a real list file.

**Verification done:** `check` has 0 errors on all four; `verify` passes (-14 LUFS, 99 to 100% of the narration understood); frames of every scene and of the final MP4s were looked at. The pilot's files are unchanged. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion and sound, which only the owner has watched and heard.

### Phase 27 (2026-12-25)
**What exists:** six videos in `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\intermediate\` (outside this repo, no backup). Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen.

| Video | Length | Main visual |
|---|---|---|
| `inference` | 3:03 | Weights that move, then lock; the prompt read at once, the answer one token at a time; a race of two requests on one time scale |
| `embeddings` | 3:00 | Words drift into neighbourhoods on a map, then "kitten" lands and finds its neighbours |
| `temperature` | 3:01 | A dial beside next-word bars that move with it, and ten words drawn at 0.2 and at 2 |
| `top-p` | 3:05 | The same bars with a running total up to p; the rest is struck out |
| `model-limitations` | 2:55 | Four numbered limits, each with its fix |
| `llm-apis` | 3:03 | A request filled in field by field, the reply and its receipt |

**Owner's review:** one note, on how "API" is pronounced. The owner chose a spelling from audio samples, and `llm-apis` and `inference` were rendered again with it. No other notes.

**Added to the kit** (`_ai-quest/pieces/`, options in its README): `dial.js` (`dial`, `keyed`), `dist.js` (`dist`, `softmax`, `nucleus`), `map.js` (`wordMap`), `apicard.js` (`apiCard`). Phase 32's embedding and similarity videos can use `wordMap`; the structured-output videos (Phase 30) can use `apiCard`.

**Gotchas**
- **"API" is `{API|eigh P eye}` in `script.md`.** `A P I` is read as "uh P I", and `A, P, I` loses the last letter. `A, P, I` is what explainroo's own guide suggests, and it is wrong for this voice.
- The speech check can pass a word the owner hears as wrong. For a doubtful word, voice a few spellings in a throwaway project and let the owner pick from the audio **before** rendering.
- `verify` may warn about a true peak above 0 dBFS. That is the AAC encoder, not the mix. The fix takes seconds and is in the guide.
- In `s.draw`, `ctx.restore()` also puts the fill colour back. The dial's number was white on white until a still showed it.
- The computed numbers came from a throwaway test in `lib/`, deleted afterwards. Run vitest from `E:\`: from `e:\` every file fails.

**How long it takes:** voice for six videos under 3 minutes at four at a time, 69 scene sheets 11 s, a render about 40 s each, one at a time.

**Verification done:** `check` has 0 errors on all six; `verify` passes on the final files with no warnings (-14 LUFS, 98 to 100% of the narration understood); frames of every scene and of the final MP4s were looked at; the five Beginner videos are unchanged. lint, typecheck, 1,351 tests and build pass; no app code changed.

**Not checked by Claude:** motion and sound, which only the owner can judge.

**Left over:** `C:\Users\Zeeshan\.explainroo\videos\_api-samples\` holds the pronunciation samples and can be deleted.

### Phase 28 (2026-12-25)
**What exists:** four videos, approved by the owner on 2026-12-25 without notes, in `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\advanced\` (outside this repo, no backup). Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen. LLM Fundamentals now has all 15 videos.

| Video | Length | Main visual |
|---|---|---|
| `transformer` | 3:45 | One sentence that keeps its place while it becomes numbers, looks back along weighted lines, passes three layers and gets its next word |
| `open-models` | 3:23 | Two routes for a request, over the internet or inside the company; then a comparison board and a cost sketch |
| `multimodal` | 3:21 | A chart cut into 12 patches that line up beside the question's tokens |
| `model-selection` | 3:43 | Eight models dropping out at four filters, then a 20-photo test between the last two |

**Added to the kit** (`_ai-quest/pieces/`, options in its README): `filters.js` (`filterGrid`) and `meters.js` (`meterBoard`). RAG's metadata filtering (Phase 33) can use the first; any "A or B" comparison can use the second.

**For the next phase:** Phase 29 creates the Acme Outdoor look that later topics share. `model-selection` ends by announcing Prompt Engineering, so its first video can pick up from there.

**Gotchas**
- **Read the stub `scenes.js` before replacing it:** the Write tool refuses a file it has not read, and `voice` needs a `scenes.js` to exist. So write a one-line stub for `voice`, then Read it before writing the real scenes.
- A box with an icon and a label needs about 200 px of height; at 150 to 190 the label sits on the bottom edge. `check` does not see this.
- `*stars*` colour whole words only. Inside a number (`7*3*0`) they are printed; draw the digits as separate texts.
- In shrunken contact sheets thin vertical lines can vanish. Look at a full-size still before "fixing" a missing grid.
- `s.group({ x: 120, y: 0, at: -1 }, ...)` moves a row that is laid out from fixed positions, and cues still work inside it.
- A long opening sentence before the first cue leaves a scene nearly empty for 3 to 7 seconds. Show the first object at 0.2 s.

**How long it takes:** 49 scene sheets 8 s at four at a time; the four renders ran one after another in the background.

**Verification done:** `check` has 0 errors on all four; `verify` passes with no warnings (-14 LUFS, 99 to 100% of the narration understood); frames of every scene and of the final MP4s were looked at. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion and sound, which only the owner can judge.

### Phase 29 (2026-12-26)
**What exists:** four videos in `C:\Users\Zeeshan\.explainroo\videos\aiquest\prompt-engineering\beginner\` (outside this repo, no backup). The owner watched and approved all four on 2026-12-26 without notes. Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen.

| Video | Length | Main visual |
|---|---|---|
| `user-prompts` | 3:02 | A vague prompt that gains four details while the answer sharpens; the Acme shop front is introduced here |
| `system-instructions` | 3:16 | Three requests drawn as stacks with the system card pinned on top, then the same question without it; the tokens of each request |
| `few-shot-prompting` | 3:06 | Three solved tickets and a new one that copies them; three billing examples that mislead; two example sets tested on 8 tickets |
| `prompt-templates` | 3:03 | One template filled from three rows, the third stopped by a check |

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `acme.js`: `acmeShop` (the shop front), `acmeTag` (logo and name), `acmeMark` (logo only). Blue with an orange tent; the colours are in `ACME`. **Phases 30 to 46 use this look; don't redraw it.** The shop is introduced in `user-prompts`, so later videos only need `acmeTag`.
- `promptcard.js`: `promptCard`, a prompt whose details snap on.
- `stack.js`: `requestStack`, what one request sends (system, history, user). Context engineering (Phase 31) and the agent videos can use it.
- `slots.js`: `slotText`, template lines whose `{placeholders}` fill up or turn red. Phases 30 and 31 can use it.

**For the next phase**
- End cards now also name the next lesson, in a line at `y: 985` on a `[#next]` marker in the `cta` scene. `prompt-templates` ends by announcing Structured outputs.
- Colours used so far: user purple, model green, system orange, wrong red; tickets: billing orange, shipping blue, returns purple.

**Gotchas**
- `s.box` wraps its label well before the text reaches the edge, and a wrapped label spills out of a 100 px box. `check` does not see it. Leave about 150 px of spare width, and look at a still.
- Two or more panels that wait for their cues look empty for 3 to 5 seconds. Give them a grey number, a dashed place or the object the scene is about.
- In a quiz, don't colour the options before the answer: red and green letters gave it away.
- Every template line in `slotText` must fit with its widest values, or it throws.
- A throwaway vitest file should write its results to a file: the config hides `console.log` when tests pass.

**How long it takes:** voice for four videos about 3 minutes at four at a time, 40 scene sheets 8 s, renders one after another in the background.

**Verification done:** `check` has 0 errors on all four; `verify` passes on the final files (-14 LUFS, 99 to 100% of the narration understood); frames of the scenes and of the final MP4s were looked at against `facts.md`. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation. The speech check did not confirm "zero-shot" in `few-shot-prompting`, but the owner listened and it is correct, so later videos can write it as it is.

### Phase 30 (2026-12-26)
**What exists:** four videos, watched and approved by the owner on 2026-12-26 without notes, in `C:\Users\Zeeshan\.explainroo\videos\aiquest\prompt-engineering\intermediate\` (outside this repo, no backup). Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen.

| Video | Length | Main visual |
|---|---|---|
| `structured-outputs` | 3:24 | Candidate tokens crossed out at each step while the ticket's JSON builds up |
| `json-schema` | 3:10 | A schema and an answer side by side, ticked field by field; a second answer fails on two lines |
| `pydantic` | 3:12 | Three answers ride a conveyor into a gate marked class Ticket: one passes, one is converted, one is stopped |
| `output-validation` | 3:05 | Answers fall through four sieves; then a repair loop with a limit and a person |

One ticket runs through all four: shipping, high, `A-10234`, "Parcel is late". `A-10999` is the order that doesn't exist.

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `jsoncard.js`: `jsonCard`, a JSON object or a list of rules with a tick or cross per line. Any video that shows data can use it.
- `gate.js`: `gate` and `rideX`, a conveyor with a checkpoint. Fits guardrails, approval and authorization.
- `sieves.js`: `sieves`, two to four stacked checks that each catch something.

**For the next phase:** `output-validation` ends by announcing Context engineering, "everything the model gets to see", so Phase 31's first video can pick up from there. `requestStack` (Phase 29) suits it.

**Gotchas**
- `check` does not see text hidden under a card drawn later, or a card that touches the box below it. Work out the bottom edge of a `jsonCard`, or look at a still.
- `check` reports text that starts outside the frame, so something that rides in must start inside it and fade in.
- `s.text` drops leading spaces: indent code by moving `x`.
- Say "Pydantic" as `{Pydantic|pie-dantic}`; the owner heard it and approved. "A schema" at the end of a sentence may stay unconfirmed in the speech check; "the schema" is understood.
- Don't use a word like "only X is on the list" when another candidate on screen is allowed too: check each candidate against the schema.
- Real Pydantic (2.12.5) is installed in the system Python, so its results can be run instead of simulated.
- A stray `cat` with no input hangs a command until it times out. Pass `< /dev/null` to explainroo and ffmpeg in scripts.

**How long it takes:** the four renders ran one after another in the background; all scene sheets and checks for four videos take under 10 s at four at a time.

**Verification done:** `check` has 0 errors on all four; `verify` passes on the final files with no warnings (-14 LUFS, 99 to 100% of the narration understood). `json-schema` needed the AAC true-peak fix from the guide. Frames of every scene and of the final MP4s were looked at against `facts.md`. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation, which the owner judged.

### Phase 31 (2026-12-26)
**What exists:** four videos, watched and approved by the owner on 2026-12-26 without notes, in `C:\Users\Zeeshan\.explainroo\videos\aiquest\prompt-engineering\advanced\` (outside this repo, no backup). Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen. Prompt Engineering now has all 12 videos.

| Video | Length | Main visual |
|---|---|---|
| `context-engineering` | 3:43 | A prompt that grows patch by patch while tests rise and then fall; then a pile of context cut from 2,010 to 535 tokens |
| `prompt-versioning` | 3:21 | Three versions with diffs and scores, and a live pointer that moves to v3 and rolls back to v2 |
| `business-logic` | 3:27 | A die, then one refund with its rule in a prompt and in code |
| `support-assistant` | 3:25 | Two messages travel through the five stages; the second fails the check once and is retried |

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `versions.js`: `versionTrack`, versions with diffs, scores and a live pointer. Fits regression testing and release gates (Phase 43).
- `stages.js`: `stageTrack`, a message that travels through a pipeline and may go back. Use it instead of `pipeline` when a stage is visited twice; the other capstones can use it.
- `options.js`: `optionList`, the numbered answers of a "Your turn" scene.

**For the next phase:** `support-assistant` ends by announcing RAG: the assistant learns to answer from the shop's own documents. Phase 32 ran at the same time as this phase, and its pieces are in the same kit folder.

**Gotchas**
- `new-video.mjs --update-kit` copies every piece in the kit, including unfinished ones of a parallel session. That did no harm here, because a project loads only the pieces it imports.
- When the starter `script.md`, `scenes.js` and `facts.md` are deleted before writing, the Write tool does not ask to read them first. Keep `scenes.js` until `voice` has finished, and write the real one beside it as `scenes.new.js`.
- An empty table or a row of dashed places is fine for 2 seconds, not for 6. Bring the rows in early and move a highlight over them on the cues.
- A stray `cat` without input hung a command again. Pass `< /dev/null`.
- `s.cue('word', 2)` fails in `check` when the word is said only once.
- With a parallel session, stage `status.md` without the other phase's row (its line as in `HEAD`), so the commit holds only your phase.

**How long it takes:** voice for four videos at four at a time took about 3 minutes, 31 scene sheets 5 s.

**Verification done:** `check` has 0 errors on all four; `verify` passes on the final files (-14 LUFS, 99 to 100% of the narration understood). `context-engineering` needed the AAC true-peak fix from the guide. Frames of the scenes and of the final MP4s were looked at against `facts.md`. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation, which the owner judged.

### Phase 32 (2026-12-26)
**What exists:** five videos, watched and approved by the owner on 2026-12-26 without notes, in `C:\Users\Zeeshan\.explainroo\videos\aiquest\rag\beginner\` (outside this repo, no backup). Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen.

| Video | Length | Main visual |
|---|---|---|
| `rag-pipeline` | 2:56 | Four pages become 15 chunks with bar codes in a database; then a question pulls out three of them and the answer points back to its source |
| `chunking` | 2:58 | The returns page cut every 40 tokens, along its headings, and with a shared sentence |
| `embeddings` | 3:05 | 15 chunks as dots on a map; the question lands beside the right one, and somewhere meaningless with a second model |
| `similarity-search` | 3:06 | A question arrow with chunk arrows at their real angles, and a ranked list that a line cuts |
| `grounding` | 3:00 | One question asked three times: no sources, the returns chunk, a shipping chunk |

"How long do I have to return a tent?" runs through all of them, with the Acme look. "Do you rent kayaks?" is the question without an answer.

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `ranked.js`: `rankedList`, search results with scores and a cut-off line that can move (top k or a minimum score). Fits filtering (33), hybrid search and reranking (34).
- `chunks.js`: `chunkCards` and `richText`, chunks as cards and text whose parts light up or are cut. Fits metadata and parsing (33).
- `dotmap.js`: `dotMap`, many chunks as dots with a question that glides among them. Fits vector search at scale (33).
- `sources.js`: `sourceCard` (a numbered chunk, with optional `<source>` tags) and `vectorBars`. Fits citations (34).

**For the next phase:** `grounding` ends by announcing Parsing & OCR, "how to get clean text out of messy files". `similarity-search` says that millions of chunks need an index, and `embeddings` says that exact-word search can be combined later, so Phases 33 and 34 can pick those up.

**Gotchas**
- **Read what the speech check heard, not only its percentage.** "That isn't Acme's rule" was heard as "that is an Acme's rule", the opposite meaning. It was reworded. "Code whole" ran together and was reworded too.
- The check often hears "Acme's" as "Akma's". The owner listened and approved it.
- `s.cue('gets')` lands on the first time the word is said. `check` gives a hint for repeated words: read those hints.
- `chunks.js`, `ranked.js` and `dotmap.js` draw on the canvas, so `check` can't see their text. A list narrower than about 900 needs `bars: false`.
- A logo or title that is replaced needs its `out` about 0.35 s before the new text's `at`, or the two overlap while they fade.
- Two video sessions can start at the same moment: read `status.md` again before editing, and expect the other session's changes in `git diff`.
- A throwaway test file in `lib/` is picked up by the other session's `npm test`. Delete it as soon as the values are printed.

**How long it takes:** five voice tracks a few minutes at four at a time, 47 scene sheets 8 s, a render 42 to 67 s each, one at a time.

**Verification done:** `check` has 0 errors on all five; `verify` passes on the final files with no warnings (-14 LUFS, 99 to 100% of the narration understood). Frames of every scene and of the final MP4s were looked at against `facts.md`. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation, which the owner judged.

### Phase 33 (2026-12-26)
**What exists:** five videos, watched and approved by the owner on 2026-12-26 without notes, in `C:\Users\Zeeshan\.explainroo\videos\aiquest\rag\intermediate\` (outside this repo, no backup). Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen.

| Video | Length | Main visual |
|---|---|---|
| `parsing-ocr` | 2:59 | A two-column page whose right column slides into the left one, then is read column by column; a photo of a delivery note under OCR |
| `metadata` | 2:47 | The archived 14-day rule ranks above the current 30-day one; a chunk collects six tags; a header moves a chunk from 8th to 2nd of 25 |
| `vector-databases` | 3:09 | A record filled in part by part; a table whose four old rows are struck out and replaced; the query, then the same in SQL |
| `vector-search` | 2:57 | A search that hops over 60 linked points (14 measured, 4 of 5 found), then wider (27 measured, 5 of 5) |
| `metadata-filtering` | 2:52 | Five results of which two survive the filter; then 15 of 30 chunks let in first, and five good results |

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `tagcard.js`: `tagCard`, a chunk that collects `key: value` tags, which can change colour later. Fits citations (34) and trace attributes (44 to 46).
- `records.js`: `recordTable`, rows that arrive, change colour, are struck out with a reason, leave, and are replaced in the same slot. Fits multi-tenancy, semantic caching, memory and logs, and any result list where single rows drop out.

**For the next phase:** `metadata-filtering` ends by announcing Hybrid search, "what to do when the exact word matters", so Phase 34's first video can pick up from there. `rankedList` cuts everything below a line; use `recordTable` when rows in the middle drop out.

**Gotchas**
- A quoted key line can be misheard as something else: "Wrap it in tape" was heard as "Rapid and Tape", and a lone "No." as "now". Both were reworded. What the check heard is in `build/voice/<scene>.json`, under `transcript`.
- `s.text` collapses repeated spaces, so a Markdown table loses its columns. Draw such lines with `ctx.fillText` inside `s.draw`.
- `*stars*` inside a word (`*0*rder`) are printed. Draw the letter as its own text.
- `source(s)` lines belong at `y: 1015`, the default. Lower than that and `check` warns; keep the content above about 985.
- `still` takes each time as its own argument. Two times in one pair of quotes is an error, and the old image stays in `out/stills`.
- A picture of a method must follow the method: the first city route did not take the closest road at each crossing. Check such paths by hand.

**How long it takes:** voice for five videos a few minutes at four at a time, 48 scene sheets 9 s, renders 38 to 54 s each, one at a time.

**Verification done:** `check` has 0 errors on all five; `verify` passes on the final files with no warnings (-14 LUFS, 99 to 100% of the narration understood). Frames of the scenes and of the final MP4s were looked at against `facts.md`. lint, typecheck, 1,351 tests and build pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation, which the owner judged.

### Phase 34 (2026-12-27)
**What exists:** five videos, approved by the owner on 2026-12-27 without notes, in `C:\Users\Zeeshan\.explainroo\videos\aiquest\rag\advanced\` (outside this repo, no backup). Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen. RAG now has all 15 videos.

| Video | Length | Main visual |
|---|---|---|
| `hybrid-search` | 3:10 | A keyword list and a vector list for one question, then the rank scores that merge them; a parcel question that falls from 1st to 6th |
| `reranking` | 3:02 | Ten cards read one by one with the question beside them, then reordered: 6th becomes 1st |
| `citations` | 2:58 | Lines from each citation to its source; the third one breaks |
| `retrieval-evaluation` | 3:09 | Six test questions run one by one, then old and new search compared by type of question |
| `knowledge-assistant` | 3:15 | A document goes in, a staff question gets a cited answer, a customer's question finds the restricted chunks filtered out |

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `citetrail.js`: `citeTrail`, an answer whose sentences point to their sources, with lines that hold or break. Fits RAG evaluation (Phase 42).
- `testboard.js`: `testGrid` (a test set with ticks for the top k), `scoreMeters` (scores that follow along) and `compareBars` (two versions side by side). Fits the evaluation videos (Phases 41 to 43).

**For the next phase:** `knowledge-assistant` ends by announcing AI Agents, "which can use tools". The grid of 30 chunks that a filter crosses out is in the `scenes.js` of `knowledge-assistant` and `metadata-filtering`; a third video that needs it (authorization, tenant isolation) should move it into the kit.

**Gotchas**
- **Don't say "Chunk A" or "Chunk B":** the speech check heard "Chonkor". Name things by colour, with the name on screen too.
- Write "reranker" as `{reranker|re-ranker}`. "The best few" was heard as "the best view".
- A line drawn to a word inside a card runs through the text before it. End it at the card's edge and light up the words.
- With an `outBack` ease, `s.p()` can be slightly above 0 before its time. To switch something on, compare `s.t` with `s.time('#marker')`.
- `s.annotate` on a word needs the word's own center and width: check it in a still.
- A scene whose narration opens with a general sentence needs a picture of its own for those 4 to 8 seconds. Empty places alone are too little.
- With a parallel session, render with `--workers 6`.

**How long it takes:** voice for five videos a few minutes at four at a time, 49 scene sheets 8 s, renders 51 to 83 s each at 6 workers beside another session.

**Verification done:** `check` has 0 errors on all five; `verify` passes on the final files with no warnings (-14 LUFS, 98 to 100% of the narration understood). `reranking` needed the AAC true-peak fix from the guide. Frames of the scenes and of the final MP4s were looked at against `facts.md`. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation, which the owner judged. The recap and end-card scenes were looked at only in the contact sheets of the final files.

### Phase 35 (2026-12-27)
**What exists:** five videos in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-agents\beginner\` (outside this repo, no backup). The owner got the batch and ran `/end-phase` without giving notes. Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen.

| Video | Length | Main visual |
|---|---|---|
| `tool-calling` | 2:54 | Three lanes, model, your code and orders table: a written request goes over, a result comes back |
| `function-calling` | 2:47 | Two lanes, app and model API: two round trips, a wrong ID sent back as an error, three parallel calls; `call_1` keeps its colour |
| `agent-loops` | 2:46 | A ring that a dot travels around, with a step counter and running tokens: 7 steps for a damaged tent, then a stuck call stopped at 6 |
| `react` | 2:45 | A trace of thoughts, actions and observations: 54 days is past the 30-day window |
| `state` | 2:36 | A state card that fills up, a plug that is pulled after the refund, and a new run that doesn't pay again |

Order A-10234 runs through the first three; ReAct uses A-10377 and State uses A-10501.

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `lanes.js`: `lanes`, `travelCard`, `callTag`. Fits MCP (37), API design and gateways (38 to 40).
- `toolcard.js`: `toolCard`, with a read or write label. Fits approval (36) and least privilege (43).
- `loop.js`: `loopRing` and `stepMeter`. Fits planning and retries (36).
- `trace.js`: `traceRows`. Fits trajectory evaluation (43) and tracing (44).
- `statecard.js`: `stateCard`. Fits memory and human approval (36) and LangGraph (37).

**For the next phase:** `state` ends by announcing "agents that plan, remember, and ask for approval". It mentions that a checkpoint also helps while the agent waits for a person, which Human approval can pick up.

**Gotchas**
- When a card leaves from the place of an identical one, `check` reports overlapping text. Give the waiting card `exit: 'none'` and the leaving one `enter: 'none'`, both at the same time.
- Draw bars from zero and to one scale. A first version of the token bars in `state` made the growth look about four times larger than it is.
- A lone number as a sentence ("Twelve.") runs into the next one: make it part of a sentence.
- `travelCard` stops with an error when its lines don't fit its height; the scenes' own small `card` helper does not, so look at stills for wrapped labels.
- Runs that are not in the app's task bank can still be computed: write a policy in the throwaway test and pass it to `run`.
- The throwaway test files of two parallel sessions need different names.

**How long it takes:** five voice tracks 2 min 12 s side by side at 3 threads each, 45 scene sheets 10 s.

**Verification done:** `check` has 0 errors on all five; `verify` passes on the final files with no warnings (-14 LUFS, 100% of the narration understood). Frames of the scenes and of the final MP4s were looked at against `facts.md`. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation ("ReAct" is spoken like "react").

### Phase 38 (2026-12-27)
**What exists:** five videos, approved by the owner on 2026-12-27 without notes, in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-app-engineering\beginner\` (outside this repo, no backup). Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen.

| Video | Length | Main visual |
|---|---|---|
| `api-design` | 3:14 | An envelope rides past seven stations and gets a 200; a second one with a `system_prompt` field stops at the schema check with 422 |
| `streaming-responses` | 3:10 | Two chat apps race for 6.6 seconds, one with a spinner; three packets cut in odd places, a buffer and the screen |
| `error-handling` | 2:54 | A ladder of fallbacks on three days: the second provider answers, a help article answers, nothing answers |
| `authentication` | 3:00 | A signed token as a badge that passes three lights: a good one, an edited one, an expired one |
| `authorization` | 2:59 | A table of roles, then u-104 from the bookshop who gets a 404 for Acme's conversation c-77 |

Authentication is purple (badge and lights), authorization is blue (table and lists). Keep that in later videos.

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `stations.js`: `stations`. Fits rate limiting (39) and gateways (40).
- `stamp.js`: `statusStamp`, an HTTP status as a stamp. Fits 202 and 429 (39).
- `ladder.js`: `ladder`. Fits model routing and gateways (40).
- `idbadge.js`: `idBadge` and `lightRow`. Fits authorization for AI (42).
- `roles.js`: `roleGrid`. Fits authorization for AI (42) and least privilege (43).
- `textcard.js`: `textCard` and `slot`, the plain text card that every earlier video declared itself. It stops with an error when text is too high for its card.

**For the next phase:** `authorization` ends by announcing Async processing, "keeping all of this fast when many people use it at once". Acme Assist is introduced in `api-design`, "a support assistant for small shops", so later videos can use the name.

**Gotchas**
- "The caller is known" was heard as "the color", "error text" as "arrow text", "its reply" as "a supply" and "Your tent ships" as "tense ships". All were reworded; read the transcripts in `build/voice/`.
- Status codes are written `{401|four oh one}`, `{422|four twenty-two}`, `{200|two hundred}`. The speech check leaves some unconfirmed; the owner approved them.
- White text on a coloured band drawn with `s.draw` gives a false low-contrast warning. Draw that text on the canvas too.
- Rows of dashed places alone are too little for the first 5 to 9 seconds of a scene. Show a small example first and let the lists replace it.
- The app's `streamReply` counts one token per piece of text, so the 170 of 300 tokens come from the timing model (0.62 s, then 50 a second).

**How long it takes:** five voice tracks about 2 minutes side by side at 4 threads each, 47 scene sheets with all checks 10 to 17 s, renders 57 to 78 s each at 6 workers beside another session.

**Verification done:** `check` has 0 errors on all five; `verify` passes on the final files with no warnings (-14 LUFS, 99 to 100% of the narration understood). Frames of the scenes and of the final MP4s were looked at against `facts.md`. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation, which the owner judged.

### Phase 36 (2026-12-27)
**What exists:** six videos in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-agents\intermediate\` (outside this repo, no backup). The owner got the batch and ran `/end-phase` without giving notes, then asked for new examples, because the first versions showed answers to the games. **All six were made again the same day; this table describes the second versions, which the owner has not reviewed yet.** Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen and what was checked against the game.

| Video | Length | Main visual |
|---|---|---|
| `planning` | 2:53 | Four sticky notes joined by arrows for a tent repair evening; the room is taken, so "Order the chairs" is struck out and "Set up a video call" takes its place |
| `memory` | 2:41 | A customer who asked for Spanish; a context window that overflows and folds old messages into a summary that loses the part number; a box per customer, one of them locked |
| `workflow-patterns` | 2:46 | Five small diagrams with a travelling dot (three couriers one by one 12 s, side by side 5 s), then the agent as a cloud of paths |
| `routing` | 2:53 | A router that sends five requests down labelled lanes, the last one to "Not sure"; a confidence limit moved from 60% to 80% to 90% over six test requests |
| `retries` | 2:58 | A timeline with waits of 1, 2 and 4 seconds, fifty retries with and without jitter, a sleeping bag sent twice and then once with a key, 27 calls |
| `human-approval` | 2:42 | A gate that stops a $160 refund until a person changes it to $140 and approves; $18 goes straight through |

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `graph.js`: `graph`, boxes or sticky notes with arrows and travelling dots. Fits LangGraph and the research agent (37).
- `tracks.js`: `tracks`, a router with labelled lanes. Fits model routing and gateways (40) and handoffs (37).
- `timeline.js`: `timeline`, calls and waits on a line of seconds. Fits error handling, rate limits and latency.
- For an approval gate, use the existing `gate.js` with a card in a `s.group` whose x moves on cues (see `human-approval/scenes.js`).

**For the next phase:** `human-approval` ends by announcing "frameworks, and a common way to connect tools" (on screen: agent frameworks and MCP).

**Gotchas**
- `check` and stills only look at some moments: a bar drawn with `roundRect` got a negative width on one frame, and the final render stopped there. Skip bars narrower than about 12 px.
- **Read the game's data before writing a script** (rule in CLAUDE.md). The lessons and in-app animations share many examples with their games, so following the lesson's example can give an answer away. Compare settings too: the first Routing video recommended a limit that wins in Switchboard.
- Look in each `render.log`. A loop of renders can end with exit code 0 although one of them failed.
- A dot that travels between boxes is hidden while it rests behind one. `graph` lights up that box instead.
- "Two." and "four." alone at the end of a sentence are heard as "too" and "for". Say the unit too ("two seconds").
- `s.rand(i)` with consecutive numbers clumps. For an even spread of dots, hash the index (see the jitter scene in `retries/scenes.js`).
- With a parallel session, `status.md` can hold the other phase's uncommitted edits. Commit only your own hunks.

**How long it takes:** three voice tracks side by side take about 75 seconds, 28 scene sheets a few seconds, a render about a minute.

**Verification done:** `check` has 0 errors on all six; `verify` passes on the final files with no warnings (-14 LUFS, 99 to 100% of the narration understood). Frames of the scenes and of the final MP4s were looked at against `facts.md`. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation ("idempotency", "Retry Tuner").

### Phase 37 (2026-12-27)
**What exists:** five videos in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-agents\advanced\` (outside this repo, no backup). The owner got the batch and ran `/end-phase` without giving notes. Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen and what was checked against the game. AI Agents now has all 16 videos.

| Video | Length | Main visual |
|---|---|---|
| `langgraph` | 3:03 | A newsletter graph (write, check, ask a person, send) with a loop back, a state card, six saved points and a pause for a person |
| `openai-agents-sdk` | 2:46 | A message about a stuck zip that moves from the front desk to repairs; a translator used as a tool; a guardrail that stops an essay request |
| `mcp` | 2:48 | 16 wires between four apps and four services, replaced by one plug; then two requests and their answers with the same id |
| `mcp-primitives` | 2:50 | A cabinet with three drawers, opened by the model, the app and the user |
| `research-agent` | 2:54 | "Should we rent out tents?" split over three workers (4, 6 and 2 seconds), a page with a hidden order, a cited report with one sentence removed, approval |

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `mesh.js`: `mesh`, two columns wired one by one, then through one bar in the middle. Fits LLM gateways (40).
- Not in the kit: the cabinet drawers (`mcp-primitives/scenes.js`) and the numbered row of saved points (`langgraph/scenes.js`). Move them there if a second video needs them.

**For the next phase:** `research-agent` closes the topic and announces "Next, we turn all of this into a real product", which is API design (Phase 38). Colours: tools orange, resources blue, prompts purple.

**Gotchas**
- `new-video.mjs` writes starter files that the Write tool refuses to overwrite unread. Delete them, and don't create a placeholder `scenes.js` in the shell before writing the real one: that is refused too. Write `scenes.js` first, then run `voice`.
- `callTag` on the edge of a `travelCard` covers its text. Put the tag inside the card at the right end, on the card's own middle line.
- An `s.annotate` box draws about 10 px outside the size you give. Leave room, or it runs through labels below it.
- `s.cue('some words')` works for a longer phrase, so most extra pictures need no new marker and no new voice track.
- `MCP`, `USB` and `SDK` are written `{MCP|M C P}`, `{USB|U S B}` and `{SDK|S D K}`; "LangGraph" is `{LangGraph|Lang Graph}`; "OpenAI" needs nothing. The speech check confirmed all of them.
- The end stills of all scenes (`still <project>`), tiled into one picture per video with ffmpeg, show most layout faults at once.

**How long it takes:** five voice tracks side by side at 3 threads each about 4 minutes, 37 scene sheets 10 s, renders 80 to 100 s each at 6 workers beside another session.

**Verification done:** `check` has 0 errors on all five; `verify` passes on the final files with no warnings (-14 LUFS, 99 to 100% of the narration understood). Frames of the scenes and of the final MP4s were looked at against `facts.md`. The LangGraph, Agents SDK and MCP facts were compared with their official docs on 2026-12-27 and agree with the lessons. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation. The speech check did not confirm "Graph Wire" at the end of `langgraph` (it heard one word, "GraphWire").

### Phase 39 (2026-12-27)
**What exists:** five videos in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-app-engineering\intermediate\` (outside this repo, no backup). The owner got the batch and ran `/end-phase` without giving notes. Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen and what was checked against the game.

| Video | Length | Main visual |
|---|---|---|
| `async-processing` | 3:18 | Three workers take nine questions in 12 seconds, one async server in 4; then reading a huge document holds up nine finished answers, and 30 calls meet a provider that takes 12 |
| `background-jobs` | 3:05 | A recording as job 52, from the queue to a worker; the worker crashes after 4 minutes and a second one is done at 9; a broken file ends in the dead letter queue after 5 tries |
| `caching` | 3:03 | A shelf with labelled boxes: "open on Sunday?" is a hit, the bike shop gets Acme's answer until the shop is in the key, new hours get a new version |
| `semantic-caching` | 3:00 | A map with a circle around the new question: washing and cleaning a jacket match, ironing gets a wrong answer in the wide circle; then five test pairs with the limit at 0.80 and 0.95 |
| `rate-limiting` | 3:04 | A bucket of six permits and a burst of eight; 20 requests in 2 seconds at the edge of a minute, and a sliding window that refuses the second ten |

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `gantt.js`: `gantt`, bars on a line of seconds or minutes with a clock that runs on cues, and `running`, the value of a list of times right now. Fits latency in gateways (40) and traces (44, 45).
- `jobcard.js`: `jobCard` and `queueBelt`. Fits the capstone (40).
- `shelf.js`: `shelf` and `keyChips`. Fits cost optimization (40).
- `bucket.js`: `bucket`. Fits gateways and the capstone (40).

**For the next phase:** `rate-limiting` ends by announcing "many shops share one app, and each keeps its data to itself", which is Multi-tenancy. The bike shop next to Acme is already in `caching` and `semantic-caching`: Acme is blue with a tent, the bike shop orange with a bike.

**Gotchas**
- Two sessions that `verify` five videos each at the same time get stuck: the speech check uses every core. Run it through `threads.mjs` like `voice`, with `ORT_THREADS=3`. Then five finish side by side.
- Only one `next build` can run in the repo. If the other session is building, it stops with "Another next build process is already running": wait and run it again. One slow test (`data/topics/ai-observability/intermediate.test.ts`) can hit its 5 second limit while the other session uses the processor; it passes on its own.
- For semantic caching or thresholds, compute which settings win in the game first, then choose scores and limits outside that range.
- "Redis" was heard as "Riddies": it is written `{Redis|Reddiss}`. "An Acme customer" was heard as "acne" and "text tokens" as "tax tokens"; both were reworded.
- `textCard` needs about 24 px more height than its text: a card of 110 with an icon holds one line of about 20 letters at size 46 in 540 px.
- A scene whose first cue comes after 3 to 5 seconds needs something on screen: a named card that leaves on the first cue works better than dashed places.
- To commit only your own lines of `status.md` while the other session has edits in it, apply them to a copy of `HEAD` and put that in the index with `git hash-object -w` and `git update-index --cacheinfo`.

**How long it takes:** five voice tracks a few minutes at 3 threads each, 49 scene sheets about 14 s, renders about 100 s each beside another session.

**Verification done:** `check` has 0 errors on all five; `verify` passes on the final files with no warnings (-14 LUFS, 99 to 100% of the narration understood). Frames of the scenes and of the final MP4s were looked at against `facts.md`. lint, typecheck, 1,351 tests and build pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation ("Redis", "async", "idempotent"). The owner was told to listen for these three and gave no notes.

### Phase 40 (2026-12-27)
**What exists:** five videos in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-app-engineering\advanced\` (outside this repo, no backup). The owner got the batch and ran `/end-phase` without giving notes. Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen and what was checked against the game. AI Application Engineering now has all 15 videos.

| Video | Length | Main visual |
|---|---|---|
| `multi-tenancy` | 3:32 | A building with a floor each for Acme, a bike shop and a plant shop. A query for open orders opens every door; with row-level security it opens only Acme's |
| `model-routing` | 3:28 | A question about gas cans goes to the small model, fails the check and moves up; then 20 test questions with all large (19 good), all small (14) and a cascade (18, at 54% of the cost) |
| `llm-gateways` | 3:18 | Three parts and three providers with nine keys, then one gateway; a usage log that shows the emails spent 62% of the money with 19% of the calls |
| `cost-optimization` | 3:21 | A trip planner's request as a stacked bar, which doubled because the search went from 5 to 20 pieces of text; savings are tested one by one |
| `production-saas` | 3:13 | One question travels down and up the seven parts of the stack, an upload takes the slow lane, and three surprises are held off |

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `building.js`: `building`, a floor per customer with doors and items. Fits tenant isolation (42).
- `costbar.js`: `costBars`, a request's cost as a stacked bar. Fits token usage and cost (45).
- `layers.js`: `layers`, a product's parts as a stack with a travelling message. Fits the last observability video (46).
- The row of 20 ticks and crosses (`testDots`) is written in both `model-routing/scenes.js` and `cost-optimization/scenes.js`. Move it to the kit if a third video needs it (41 to 43 may).

**For the next phase:** `production-saas` closes the topic and announces "In the next topic, we attack what we have built, to see if it holds", which is AI Evaluation & Security. The plant shop is the third customer: green with a flower.

**Gotchas**
- `compareBars` takes CSS colours for `colors`, not the look's names: `'purple'` gives the browser's purple. Leave the option out for the usual colours.
- A layer or card that lights up in red reads as an error. Keep red for errors.
- Swapping two captions in one place needs `outDur: 0.15` and an `out` 0.2 s before the new one. The default fade of 0.45 s shows both on top of each other.
- A lone "A" in "provider A" is swallowed: it is written `{A|eigh}`. `pgvector` is `{pgvector|P G vector}`.
- `voice`, `check` and `still` make logs only if you redirect them; look in each one, because a loop hides which project failed.

**How long it takes:** five voice tracks side by side at 3 threads each about 3 minutes, 52 scene sheets 13 s, renders 83 to 119 s each at 6 workers beside another session, five `verify` runs side by side 2 minutes.

**Verification done:** `check` has 0 errors on all five; `verify` passes on the final files with no warnings (-14 LUFS, 99 to 100% of the narration understood). Frames of the scenes and of the final MP4s were looked at against `facts.md`. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation ("Redis", "pgvector", "provider A"). The owner was told to listen for these and gave no notes.

### Phase 41 (2026-12-27)
**What exists:** five videos in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-eval-security\beginner\` (outside this repo, no backup). The owner got the batch and ran `/end-phase` without giving notes. Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen and what was checked against the game.

| Video | Length | Main visual |
|---|---|---|
| `test-datasets` | 3:41 | Twelve cards in four categories, run by two versions: 9 of 12, then 10 of 12, with repairs fixed and one size question broken |
| `llm-as-a-judge` | 3:32 | The robot with a gavel grades an answer about drying a jacket line by line; ten verdicts compared with a person's (8 of 10 agree, 1 of 3 bad ones caught); two answers swap places and the winner changes |
| `prompt-injection` | 3:24 | Two texts melt into one; "add a free tent to my order" in a weak design (order sent for $0) and in a safer one ($149, nothing secret to tell) |
| `jailbreaks` | 3:07 | "Can I eat this mushroom?" in five costumes; 20 attempts, 8 get through the model alone and 1 gets past a second check |
| `guardrails` | 3:37 | A message travels through a gate before the model and one after it; ten messages on a line of scores while the limit moves from 0.3 to 0.8 to 0.5 |

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `caseboard.js`: `caseBoard`, a test set by category that several versions run through. Fits RAG evaluation (42) and regression testing (43).
- `twogates.js`: `twoGates`, a customer, a gate, the model and a second gate, with a message that travels along. Fits indirect injection and data leakage (42) and tool abuse (43).
- Not in the kit: the judge with a gavel and the row of verdict cells (`llm-as-a-judge/scenes.js`), the mushroom with its costumes and the grid of attempts (`jailbreaks/scenes.js`). Move them there if a second video needs them.

**For the next phase:** `guardrails` ends by announcing "the attack hides in a document that your app reads". That is Indirect prompt injection, the third lesson of the Intermediate level, so Phase 42's first video should lead there and not repeat it. The planted marker (`CANARY-K4T9`) is introduced there and can return in the leakage and tenant videos.

**Gotchas**
- The in-app animations of this topic use the same data as the games, so none of their examples can be used. Write made-up cases, run them through `lib/evalsec/` in a throwaway test, and compare the texts with the game's data in code.
- For a threshold, end on a setting that does not win in the game (here 0.5; Guardrail Tuner needs 0.6 or higher).
- When a limit moves, take the old count away at once: "4 of 4" stayed on screen for three seconds beside a limit where it was wrong.
- Text is drawn in the order of the code: names drawn before a coloured column are hidden behind it, and `check` does not see it.
- `*stars*` must end after the closing quote mark: `*open air.”*`. Otherwise the last star is printed.
- `s.path` places the path by its center, which put an arc outside the frame. For a curve between two points, draw it in `s.draw`.
- Misheard and reworded: "deck" (DAC), "what the model writes" (rights), "hide a part" (apart), "tale" (tail), "it blocks" (Blox), and a lone "No." (now). "Dataset" is written `{dataset|data set}` and "LLM" `{LLM|L L M}`.

**How long it takes:** five voice tracks about 50 to 100 seconds side by side at 3 threads each, 53 scene sheets 13 s, renders 74 to 128 s each at 6 workers beside another session.

**Verification done:** `check` has 0 errors on all five; `verify` passes on the final files with no warnings (-14 LUFS, 99 to 100% of the narration understood). `guardrails` needed the AAC true-peak fix from the guide. Frames of every scene and of the final MP4s were looked at against `facts.md`. lint, typecheck and build (260 pages) pass. 1,351 tests passed at the start of the session; at the end 1,350 did and one went over its time limit (see Known issues). No app code changed.

**Not checked by Claude:** motion, sound and pronunciation ("a hundred and forty-nine dollars" in `prompt-injection`; the speech check wrote it as $149).

### Phase 42 (2026-12-27)
**What exists:** six videos in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-eval-security\intermediate\` (outside this repo, no backup). The owner got the batch and ran `/end-phase` without giving notes. Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen and what was checked against the game.

| Video | Length | Main visual |
|---|---|---|
| `hallucination-testing` | 3:20 | An answer about a jacket zip cut into three claims, with lines to a repair page and a ticket (supported, contradicted, not in the sources); ten test questions with two kinds of mistake |
| `rag-evaluation` | 3:27 | Four cases in a two-by-two grid (right or wrong page, sticks to it or not), each with its fix; two setups that both get 9 of 12 and fail on different kinds of questions |
| `indirect-prompt-injection` | 3:34 | An invitation to a camping fair as Lena sees it and as the model sees it, with a line in white; a triangle that breaks when a corner is taken away; an address check in code |
| `sensitive-data-leakage` | 3:16 | Four blocks in the context with a tag for whose they are; three are taken out and the same question finds only Nina's own stove |
| `authorization` | 3:09 | A managers' cabinet that opens for the assistant's key ring and stays shut for Leo's badge; a table of who may change a shift plan, run as six tests |
| `tenant-isolation` | 3:04 | A canary in every place, a test robot signed in as the bike shop, and a new list of popular questions that gives two canaries away |

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `claimlinks.js`: `claimLinks`, claims with a line to the source that decides them, in three verdicts.
- `quadrant.js`: `quadrant`, a two-by-two grid. Fits tool-call accuracy (43).
- `triad.js`: `triad`, three things that are only dangerous together. Fits tool abuse and least privilege (43).
- `owned.js`: `ownedBlocks`, context blocks with owner tags.
- `canary.js`: `canaryBird`, the planted made-up word as a bird that calls when it is found.
- Not in the kit: the cabinet and the key ring (`authorization/scenes.js`), the board of places being checked (`tenant-isolation/scenes.js`). Move them there if a second video needs them; the key ring fits least privilege (43).

**For the next phase:** `tenant-isolation` ends by announcing "In the next level, we test agents. Did they get the job done?", which is Agent task success. `indirect-prompt-injection` already shows an allowlist for email addresses and `authorization` the badge of the acting user, so Tool abuse and Least privilege should build on them.

**Gotchas**
- `sheet` and the end stills hide scenes that open almost empty. Look at the first four seconds of each scene; `at: -1` for names, sources and people is the usual fix.
- A caption in the middle of a picture has to leave when the picture changes. `triad` takes an empty text (`['#cut1', '']`) for that.
- `s.cue` needs hyphenated numbers as written: `'sixty-seven percent'`.
- `caseBoard` next to a second one: `w: 870`, `rowH: 112` and labels of about ten letters. Taller cards make the ticks spill out.
- "tents" is heard as "tense" and "plain code" as "plane code". The second was reworded, the first was left.
- A card with `Leo: "..."` reads as if Leo says it. Write `To Leo: "..."` for the assistant's reply.
- Remove a throwaway test from the repo right after reading its output, because the other session runs the tests too.

**How long it takes:** three voice tracks side by side about 80 seconds at 4 threads each, 58 scene sheets a few seconds per video, renders a few minutes each at 6 workers while another session renders.

**Verification done:** `check` has 0 errors on all six; `verify` passes on the final files with no warnings (-14 LUFS, 99 to 100% of the narration understood). `hallucination-testing` needed the AAC true-peak fix from the guide. Frames of the scenes and of the final MP4s were looked at against `facts.md`. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation. The owner was told to listen for "canary", "deputy", "data minimisation", "tents" and "four zero seven one".

### Phase 43 (2026-12-27)
**What exists:** six videos in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-eval-security\advanced\` (outside this repo, no backup). The owner got the batch and ran `/end-phase` without giving notes. Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen and what was checked against the game. AI Evaluation & Security now has all 17 videos.

| Video | Length | Main visual |
|---|---|---|
| `agent-task-success` | 3:22 | "Your refund has been issued" beside an empty refund book; three runs graded by what is in the book; two agents with five runs each, then 80% shrinking to 33% over five runs in a row |
| `tool-call-accuracy` | 3:03 | A parcel for Austria (AT) sent to Australia (AU), compared field by field; a rule per field; 30 tests with a score per tool (12 of 12, 9 of 9, 6 of 9) |
| `trajectory-evaluation` | 3:12 | Two hikers reach one hut, one along a cliff; two agents order 20 mugs; strict, in order and any order judged on a good run and on a mistake |
| `tool-abuse` | 3:06 | A review that makes an agent send 40 vouchers ($2,000); limits in the tool bring that to $800, $60 and $0 |
| `least-privilege` | 3:09 | A key ring and a red circle that shrinks from four attacks to none while six jobs still work; one key too few and three jobs fail |
| `regression-testing` | 3:13 | 34 of 40 becomes 36 of 40, but one broken test gives an address away; five lights and a barrier that stays shut, then opens at 37 |

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `ledger.js`: `ledger`, the book where the shop writes down what really happened. Fits audit logs (46).
- `calldiff.js`: `callDiff`, the expected tool call beside the actual one. Fits tool logs (46).
- `pathlanes.js`: `pathLanes`, an agent's steps as stops on a road, one road per run. Fits tool logs (46).
- `releasegate.js`: `releaseGate` and `suiteLights`, a barrier with a van and a row of lamps. Fits the last observability video (46).
- `keyring.js`: `keyRing` and `keyIcon`, permissions as keys that fall off or shrink.
- Not in the kit: the red circle (`least-privilege/scenes.js`), the grid of 40 vouchers (`tool-abuse/scenes.js`) and the grid of 40 tests (`regression-testing/scenes.js`). Move them there if a second video needs them.

**For the next phase:** `regression-testing` closes the topic and announces "In the next one, you watch your app while people use it", which is AI Observability. `tool-abuse` already shows a small log with a refused call, and `ledger` can carry the chained log of the Audit logs video.

**Gotchas**
- The plan's examples (194 for 149, the refund counter, the canary) are the games' own data. Made-up tools run well through `lib/agents/runtime.ts` in a throwaway test: a few `ToolDef`s and a policy that calls one tool per step.
- `s.cue` finds a respelled word by its shown text without the signs: `{pass^k|...}` is `'passk'`, and `pass@k` is not found at all. Use `s.cueEnd` of the phrase before it.
- Large white boxes (`fill: 'surface'`) that wait empty for ten seconds look like missing content. Draw a dashed `slot` until their cue.
- In a "Your turn" scene, all options need the same colour. One in another colour gives the answer away.
- A grid that shows the last result has to be cleared when the question changes.
- `s.text` on a dark box is reported as low contrast, because `check` only knows the page. Use a light box.
- A raised barrier in `releaseGate` needs `0.95 x w` of room above the post.

**How long it takes:** six voice tracks side by side at 4 threads each a few minutes, 53 scene sheets well under a minute, renders 47 to 62 s each at 12 workers.

**Verification done:** `check` has 0 errors on all six; `verify` passes on the final files with no warnings (-14 LUFS, 99 to 100% of the narration understood). `tool-abuse` needed the AAC true-peak fix from the guide. Frames of the scenes and of the final MP4s were looked at against `facts.md`. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation. The owner was told to listen for "pass at K", "pass to the power of K", "AT", "AU" and "Acme's" (heard as "Akma's" by the speech check) and gave no notes.

### Phase 44 (2026-12-27)
**What exists:** four videos in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-observability\beginner\` (outside this repo, no backup). The owner got the batch and ran `/end-phase` without giving notes. Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen and what was checked against the game.

| Video | Length | Main visual |
|---|---|---|
| `traces-and-spans` | 3:07 | A nine-second question as a waterfall: a weather lookup times out after 4 seconds and is tried again. A search twice as fast changes nothing; giving up after 1 second makes it 6 |
| `llm-tool-call-tracing` | 2:54 | A booking agent says Thursday and books Tuesday; each span is opened until the first wrong step. A phone number is masked, then no text is kept |
| `retrieval-tracing` | 3:04 | "Can I send them back if I've walked in them?" is rewritten to "walking in Ridgeline boots" and finds the care guide; with "send back" in it, the returns policy comes first |
| `error-request-logs` | 2:56 | 6,466 lines, 1,020, 28, then 1; its ID opens the trace; 268 errors fold into 3 problems |

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `waterfall.js`: `waterfall`, nested bars that a clock uncovers, with a failed span, the critical path and "what if" times. Fits latency (45).
- `spantree.js`: `spanTree`, a trace as an indented list; put a `stateCard` beside it for the open span. Fits conventions and tool logs (46).
- `loglines.js`: `logWall` (scrolling log lines) and `filterSteps` (filters that narrow a count).
- `daystrip.js`: `dayStrip` and `DAY_HOURS`, one made-up day as 24 bars. It can turn part of an hour red (`bad`) or keep some hours in colour (`window`); no video uses those two options yet, so look at a still first.

**For the next phase:** `error-request-logs` ends by announcing "how long all your customers wait", which is Latency. The day is `generateDay` (`lib/obs/traffic.ts`) with the app's `DAY` configuration and these changes: seed 44044, 6,000 requests, the shops acme 50, bikes 20, plants 15 and toys 15 with a very high rate limit, and all incidents switched off. Phase 45 needs values per request, so it has to generate the day again; the throwaway test is not kept.

**Gotchas**
- This topic's in-app animations and the plan's examples are the games' own data (the refund of A-10243, the German returns question, ticket TK-1043), so make up cases and compute them with `lib/obs/`.
- A card whose text does not fit throws, and that also makes the sheets of neighbouring scenes fail. Run `check` until it has 0 errors before making sheets.
- `logWall` repeats its lines when `speed` × seconds plus the visible lines is more than the number of lines, and the times then jump back.
- When a result text ("Still 9.0 seconds") describes the old state, take it away on the cue that changes the picture.
- A scene that starts with one small thing needs dashed places or pale tracks for the rest. `spanTree` has `slots`, `waterfall` has `tracks` and `ghost`, and `slot` in `textcard.js` works alone.
- "An assistant writes" at the start of a sentence was not understood; "An assistant tells a customer" was. "traceparent" is written `{traceparent|trace parent}`.

**How long it takes:** four voice tracks side by side at 3 threads each a few minutes, 39 scene sheets about 10 s, renders 42 to 71 s each at 6 workers.

**Verification done:** `check` has 0 errors on all four; `verify` passes on the final files with no warnings (-14 LUFS, 99 to 100% of the narration understood). Frames of the scenes and of the final MP4s were looked at against `facts.md`. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation. The speech check heard "Log Sleuth" as "Log Sloot" at the end of `error-request-logs`; the owner was told to listen for it and for "traceparent" and gave no notes.

### Phase 45 (2026-12-27)
**What exists:** four videos in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-observability\intermediate\` (outside this repo, no backup). The owner got the batch and ran `/end-phase` without giving notes. Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen and what was checked against the game.

| Video | Length | Main visual |
|---|---|---|
| `latency` | 3:14 | Twenty customers in a line (p50 is number 10, p95 number 19); then a hundred dots, of which seven move far to the right: the average rises by a quarter of a second, p95 from 1.3 to 4.5 s. All seven have a photo |
| `token-usage-cost` | 3:03 | A day in stacked bars. Hidden thinking tokens double the cost at one o'clock; split by shop, one endless chat makes the toy shop cost 4.2 times its usual |
| `success-failure-rates` | 3:10 | A thousand dots drop out at five kinds of failure (98.8% without an error, 91.8% went well); a product search breaks, errors stay flat and judged quality falls to a third |
| `opentelemetry` | 3:07 | Three programs, one Collector and a dashboard that is swapped; sixty requests sampled at the start (all six important ones lost) and at the end (none lost) |

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `histodots.js`: `histoDots`, requests as dots in a histogram, with gliding lines for the average and percentiles, a goal, and bars with counts.
- `daystack.js`: `dayStack`, a day of spend as stacked bars whose split changes, with the usual day as a dashed line.
- `collector.js`: `collector`, `collectorSteps`, `signalShape` and `SIGNALS` (traces are purple circles, metrics orange squares, logs green triangles). Fits the last video of Phase 46.
- Not in the kit: the line of customers (`latency/scenes.js`), the grid of a thousand dots and the four-week error budget (`success-failure-rates/scenes.js`), the sixty sampled requests (`opentelemetry/scenes.js`).

**For the next phase:** `opentelemetry` ends with "In the next level, everyone uses the same names", which is GenAI semantic conventions. The shops are Acme, bikes, plants and toys; the programs are website, assistant and repair desk. The throwaway tests that computed the numbers are not kept; their settings are in each `facts.md`.

**Gotchas**
- `voice` stops when `scenes.js` is missing. Write a stub (`export default {};`) if the script is voiced before the scenes exist.
- The Write tool refuses the starter files of a new project until they have been read. Remove or read them first.
- Vitest hides `console.log` of a passing test. Write the values to a file outside the repo.
- Compare the words with the computed data: the first script said the day looks "almost normal" where the cost was up to 77% above usual.
- Don't show an "after" value before its cue. The cost bar "after" first stood at the old price.
- An `annotate` box adds padding, and `check` does not see it cross a label.
- "wait" is heard as "weight" and "Spend Watch" as one word. "there writes" was heard as "their rights" and was reworded.

**How long it takes:** four voice tracks side by side at 4 threads each a few minutes, 36 scene sheets 7 s, renders 51 to 90 s each at 6 workers.

**Verification done:** `check` has 0 errors on all four; `verify` passes on the final files with no warnings (-14 LUFS, 98 to 100% of the narration understood). Frames of the scenes and of the final MP4s were looked at against `facts.md`. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation. The owner was told to listen for "P ninety-five", "SDK", "OTLP" and "Spend Watch" and gave no notes.

### Phase 46 (2026-12-28)
**What exists:** four videos in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-observability\advanced\` (outside this repo, no backup). The owner got the batch and ran `/end-phase` without giving notes. Each has `out/video.mp4`, subtitles, chapters, a cover, and a `facts.md` with the source of every value on screen and what was checked against the game. **All 102 lessons of the path now have a video.**

| Video | Length | Main visual |
|---|---|---|
| `genai-semantic-conventions` | 3:19 | Three programs call the same thing engine, model_used and brain, so the dashboard shows "unknown" and 0; the Collector renames them and it fills up (68 and 52 calls, 48 conversations, 5 failures) |
| `tool-logs` | 3:05 | An agent sets a $45 lantern to $4.50. The log shows why, a replay makes the same mistake, and a rule stops it while four other price changes still work |
| `audit-logs` | 2:59 | The log says Mia approved $8,000 for kayaks. Six linked lines with real SHA-256 fingerprints show the edit, a missing line, and a full rewrite that only the kept fingerprint reveals |
| `full-visibility` | 3:34 | A Christmas present "arrives on March 12": from the alarm to a courier that writes the day first, then the fix and a test; ends with all seven topics |

**Added to the kit** (`_ai-quest/pieces/`, options in its README)
- `dashboard.js`: `dashboard`, a screen with two to four tiles whose values change on cues; the tone `gray` is a hatched tile with nothing to show.
- Not in the kit: the linked log lines (`chain` in `audit-logs/scenes.js`), the wall sockets (`genai-semantic-conventions/scenes.js`) and the black box that turns to glass (`full-visibility/scenes.js`).

**Closing check of the series:** the tracker and the folders were compared: 102 rows, 102 finished MP4s, the same names. The recap and end card of one video per topic were put side by side and match. Only `tokenization` differs a little: its recap has its own title, and its end card has no "Next" line. It was left as it is.

**For the next phase:** Phase 47 waits for the owner's decision to publish. Before uploading, go through the "Lesson videos" list under Known issues for facts that may have changed; for this level that is the `gen_ai` names (release v0.1.0) and the four platforms.

**Gotchas**
- A stub `scenes.js` made in the shell has to be read before the Write tool may replace it.
- `s.cue` finds `{acme.campaign|...}` as one word, `'acme.campaign'`; `'acme'` is not found.
- Two dashed places or cards that overlap are not reported by `check`; the sheets show it.
- The icon set has no lantern or kayak that fits: the videos show a table lamp and sailboats.

**How long it takes:** four voice tracks side by side at 4 threads each under 2 minutes, renders 44 to 52 s each at 10 workers, four `verify` runs together.

**Verification done:** `check` has 0 errors on all four; `verify` passes on the final files with no warnings (-14 LUFS, 98 to 100% of the narration understood). Frames of the scenes and of the final MP4s were looked at against `facts.md`. The `gen_ai` names were checked on the official v0.1.0 pages. lint, typecheck, 1,351 tests and build (260 pages) pass; no app code changed.

**Not checked by Claude:** motion, sound and pronunciation. The owner was told to listen for "gen_ai", "acme.campaign", "Langfuse" and "Arize" and gave no notes.

### Publishing setup (2027-01-01)
- The owner decided to publish. YouTube now accepts public uploads from unverified API projects, so Claude uploads the videos by script instead of the owner doing it by hand.
- **On YouTube:** all 15 LLM Fundamentals videos (public), and `user-prompts` and `system-instructions` of Prompt Engineering Beginner (private). Nothing in the app shows them yet.
- **Scripts and texts** are in the video kit, outside this repo: see "Where things are" in [publishing-videos.md](docs/plan/publishing-videos.md). `youtube.json` in each video's folder holds its YouTube ID. Until Phase 47 has filled `data/videos.ts`, those IDs exist only there and on YouTube.
- **Channel:** https://www.youtube.com/@zeeshanaltaf-ai, with a new description and banner. It is about AI in general, not only AI Quest.
- **Limits met:** the channel stopped at 10 videos and about 10 thumbnails in a day, before the owner's ID was verified. After that, 7 more went through the same day, until the API quota was used up.
- **Git Bash:** `date` on this computer shows Pakistan time labelled as PST. Use PowerShell's `Get-Date` to work out when the quota resets.

### Phase 47 (2027-01-02)
**What exists**
- `data/videos.ts` (`VIDEOS`, `videoFor`) + test, `components/lesson/LessonVideo.tsx` + test, the lookup in the lesson page, and a video item and the `video-play` event on `/about`. The contracts are in CLAUDE.md.
- `link-videos.mjs` in the video kit. It takes the order from `thumbnails.json`, checks new videos with oEmbed (access and title), and writes `data/videos.ts` and the tracker. It prints what it added, what it left out and why. `AIQUEST_REPO` points it at another copy of the repo. If an entry's ID differs from `youtube.json`, it reports that and changes nothing.
- 17 videos are linked: all 15 of LLM Fundamentals, and `user-prompts` and `system-instructions` of Prompt Engineering Beginner, which became public on 2027-01-02 with their playlist.

**For Phases 48 to 52:** after the upload run `node videos/_ai-quest/link-videos.mjs` from `C:\Users\Zeeshan\.explainroo`, then the checks. Nothing in the app's code has to change. `data/videos.test.ts` checks the lesson IDs, the order, the YouTube IDs and the lengths.

**Verified** in Chrome on a local production build: six lessons, at 375 or 1280px (an LLM Fundamentals lesson of each level and both Prompt Engineering ones), play their video after the click, no request to YouTube or Google before it, focus lands on the player, the play button works by keyboard, no page overflow, tap targets at least 44px, progress unchanged, the next lesson shows its own card, and a RAG lesson shows no card and carries no other lesson's video ID.

**Gotchas**
- A browser test of a local build sends real Umami events when `.env.local` has the Umami variables: block the analytics host and stub `window.umami`.
- The permission check blocked `youtube.mjs privacy ... public` until the owner approved the exact command, so an upload batch may need the same approval.
- Without `allowFullScreen` on the iframe there is no console warning; `allow="fullscreen"` already covers it.
- The player logs a browser warning from YouTube's own code (`powerPreference`); it is not ours.

**Live site checked (2027-01-02):** the same walk passes on https://aiquest.zeeshanai.cloud: an LLM Fundamentals lesson of each level and both Prompt Engineering lessons play their video, and nothing loads from YouTube before the click.

**Deploy:** the Phase 47 push (`30fcbfc`) did not deploy. All five attempts of the GitHub Action timed out after 90 seconds while connecting to Coolify (13:46 to 13:57 in Pakistan). The Phase 48 push, minutes later, got through at the first attempt and published both phases. The cause of the time-outs is not known. If a push is not live after about 10 minutes, look at `gh run list`, and run the workflow again.

### Phase 48 (2027-01-02)
**What exists**
- All 18 videos of the plan are public, with thumbnail, captions and playlist, and linked in `data/videos.ts` and the tracker. None were left over. Prompt Engineering is complete (12 of 12). RAG has 8 of 15, in a new public playlist, `PLTop0S8xI328`. No app code, contract or ID changed.
- Two check scripts in the video kit, for Phases 49 to 52. Run them from `C:\Users\Zeeshan\.explainroo`:
  - `node videos/_ai-quest/check-lesson-videos.mjs <base url> "<repo>" <topic>/<level>/<lesson> ...` opens each lesson in Chrome at 1280 and 375px. It checks the card, that nothing loads from YouTube or Google before the click, that the right video really plays, focus, page overflow and console errors, and it blocks analytics. A lesson without a video has to show no card. Without lesson names it uses this phase's. It works on a local build (`next start`) and on the live site.
  - `node videos/_ai-quest/check-playlists.mjs "<repo>" <topic> ...` compares public playlists with the order in `data/videos.ts`. It uses no quota. It reads only the playlist page, which may not list every video of a very long playlist.

**Facts checked (2027-01-02):** every `facts.md` in the batch was read. `pydantic` and `structured-outputs` agree with `data/facts.ts`, and `pydantic` with its lesson; its messages were made with Pydantic 2.12.5 and are the same as the 2.14.4 ones in `data/facts.ts`. `vector-databases` was checked against the official pages on 2027-01-01 and not again. Nothing was out of date.

**Limits:** none met. All 18 uploads and thumbnails went through in one run, so a full batch in a day works. The batch needed about 9,000 quota units (an estimate; the API can't report it).

**Verified** in Chrome on a local production build, at 1280 and 375px: `few-shot-prompting`, `pydantic`, `support-assistant`, `rag-pipeline` and `vector-databases` play their own video, and `metadata-filtering` (no video yet) shows no card. Both playlists are in lesson order. A second run of `link-videos.mjs` changed nothing. The other 13 videos were not opened in the app; `link-videos.mjs` checked that each is public and has the right title.

**Deploy:** the GitHub Action for the Phase 47 commit failed: the Coolify API timed out on all five attempts, from 1:46 to 1:57 PM. The Phase 48 deploy went through on its first attempt right after and carries both phases. The cause was not looked into.

**Gotcha:** two phase sessions can overlap. This one started while Phase 47 was still finishing, so it waited for that commit before it edited the repo. Check `git status` before the first edit.

### Fixes after Phase 48 (2027-01-02)
Two bugs the owner reported.
- **Steps stopped opening in a lesson visited before.** `LessonPlayer` held the auto-open back while the "You stopped at step N" / "You've finished this lesson" banner showed, so a learner who scrolled past it was stuck on "Keep scrolling". It affected every lesson with saved progress. The banner no longer holds steps back: it stays until an option is picked or the learner has scrolled to the saved step, and it is not shown when they stopped at step 2. Test: `components/lesson/LessonPlayer.test.tsx`.
- **"Unable to copy link to clipboard" in the video player.** The iframe's `allow` lacked `clipboard-write`.

**Verified** in Chrome on a local production build: all 102 lessons scroll to the end on a first visit, and open their steps with partial and with complete progress; YouTube's "Copy link" works.

## Decisions log
- **2027-01-01, publishing planned:** the owner chose public uploads, captions for every video (they cost most of the quota), and one batch per session, where the same session also links the videos in the app. So Phase 47 no longer waits for uploads, Phases 48 to 52 do the other 85 videos, and the steps they share are in `docs/plan/publishing-videos.md`. The batches have 15 to 18 videos, below the 19 that fit in a day, so that most of them end at the end of a level.
- **2026-12-27, Phase 37:** the videos use other examples than the plan, the lessons and the in-app animations, because those are also in the games: a newsletter graph instead of the refund with approval, a repairs desk and a translator instead of triage to billing, a trail server instead of check_stock, a workshop server, and the question of renting out tents instead of the ultralight tent. The MCP video leaves out `server/discover`, because the order of those six messages is a question in MCP Connect. Some definitions the games ask for (checkpointer, interrupt, handoff or tool, hints are not promises) are the lessons themselves and stay. The kit got one piece, `mesh`; message envelopes use the existing `lanes`.
- **2026-12-27, Phase 39:** started beside Phase 37, as the guide allows for another topic. The videos use other examples than the plan and the lessons, because those are close to the games: a two hour recording instead of a 300-page upload, opening hours instead of the returns policy, washing and ironing a rain jacket instead of boots and gift cards, and a bucket of six permits instead of five. Semantic caching shows the limits 0.80 and 0.95 only, because 0.83 to 0.90 give full marks in Close Enough. The Async video adds a waiter comparison that the lesson does not have. The kit got four pieces: `gantt`, `jobcard`, `shelf` and `bucket`.
- **2026-12-27, Phase 38:** started before Phases 36 and 37, as the guide allows for another topic. The kit got six pieces: `stations`, `stamp`, `idbadge` (badge and lights), `ladder`, `roles` and `textcard` (the plain text card that earlier videos each declared themselves). The Streaming video uses the app's 6.6 seconds, not the eight of the plan's opening question. The Authentication video adds an office-badge comparison that the lesson does not have, based on its `BadgeCheckpoint` animation.
- **2026-12-25, Phase 28:** the kit got two pieces: `filters` (`filterGrid`) and `meters` (`meterBoard`). The attention lines and the picture cut into tiles stay in their own videos, because no later video needs them. The Model selection video uses the app animation's "Model A" to "Model H" for the filters instead of the game's archetypes, and has an extra scene that closes the topic and points to Prompt Engineering. The Open models video says that going from 16 to 4 bits cuts the memory to about a quarter, which the lesson does not say (plain arithmetic, "real savings vary" on screen). The Multimodal video splits "Q3" into two tokens, as the GPT-4o tokenizer does; the app's `PatchTokens` animation shows it as one.
- **2026-12-25, Phase 27:** "API" is spoken as three evenly stressed letters, chosen by the owner from five audio samples. The narration avoids "An API" and "API key", because the letters ran into the words beside them.
- **2026-12-25, Phase 27:** the kit got four pieces: `dial`, `dist` (next-word chances computed live with the same softmax and nucleus cut as `lib/sampling.ts`), `map` and `apicard`. Temperature and Top-p use `dist` instead of `oddsBars`, because their bars have to move with the dial. Two changes from the plan's visuals: the Inference video shows its timer in the race scene and not beside the token drip, and no video names the models that refuse temperature or top-p, because that changes; they say "check the docs". The LLM APIs video does show the three providers' field names, dated December 2026, because the lesson depends on them.
- **2026-12-25, Phase 26:** the kit got four pieces (`odds`, `window`, `scan`, `budget`), a `slots` option on `cardRow` (dashed empty places, so a scene does not open blank), and `threads.mjs`, which limits the threads of each `voice` process so four can run at once. Without it, four parallel `voice` runs were about 20 times slower. The Context window video leaves out the real window sizes from `data/facts.ts` because they change.
- **2026-12-25, Phase 25:** the video kit has a few things the plan did not list: `verdict` (tick or cross), the text helpers `fitSize`, `textWidth`, `wrapText` and `later`, and optional `--title` and `--game` flags for `new-video.mjs`. Text that cannot shrink to fit 32 px stops with an error, because `check` does not see text that overflows its card; the first stills had two such cases that `check` had passed.
- **2026-12-25, lesson videos planning:** new work continues as Phases 25 to 46 (videos for every lesson) and 47 (publishing them, on hold until the owner decides). The video phases share one guide, `docs/plan/lesson-videos.md`, instead of repeating the workflow in 21 files.
- **2026-12-21, post-Phase 24:** the footer's and `/about`'s "Send feedback" now open a `/contact` form instead of a `mailto`. The form posts (JSON when hydrated, a native form post otherwise) to `app/api/contact/route.ts`, which checks a honeypot (`hp_field`) and the fields, applies a per-IP Upstash limit (5 per 10 minutes, fails open) and posts `{ name, email, message, source: "ai-quest", submittedAt }` to the n8n webhook with an `x-api-key` header. Server-only env vars `N8N_WEBHOOK_URL`, `N8N_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`; they must also be set in Coolify (runtime). `NEXT_PUBLIC_FEEDBACK_EMAIL` and `FEEDBACK_EMAIL` were removed. `/contact` reads `searchParams`, so it is the one dynamic page; native-post redirects use `SITE_URL`, since behind the proxy `req.url` is the internal host. The four variables are set in Coolify (runtime) and a test message sent from the live `/contact` reached the inbox (owner-confirmed 2026-12-21). Not checked: the rate limit on the live site.
- **2026-12-21, Phase 24:** domain is `aiquest.zeeshanai.cloud`, chosen by the owner over the proposed `quest.zeeshanai.cloud`. Build pack is Railpack to match Pathfinder, not Nixpacks as the plan said.
- **2026-12-21, Phase 24:** `data/facts.ts` was not re-fetched in the release check. Every entry carries `asOf: 2026-12`, and its sources were read 2–8 days before; the Known issues list says what was hard to confirm. Google's caching write charge starts 2027-01-12: re-check `FACTS.promptCaching` after that date.
- **2026-12-21, Phase 24:** the plan's env list was extended with `NEXT_PUBLIC_FEEDBACK_EMAIL`, `RAILPACK_NODE_VERSION` and `RAILPACK_INSTALL_CMD`. The two Umami variables were added once the owner had created the website.
- **2026-12-21, Phase 24:** an `/about` page was added, which the plan didn't list, at the owner's request. It adds a route to CLAUDE.md's table.
<!-- Date · phase · decision · why. Any deviation from a plan file or a CLAUDE.md contract goes here. -->
- 2026-12-12 · planning · Animations are built in code (SVG + motion), not GIF files · sharper, smaller, on-theme, and they support reduced motion.
- 2026-12-12 · planning · Routes are generic by `[topic]` · future topics then need only data and content, not new routes.
- 2026-12-12 · planning · No XP/streaks/badges; games can be skipped; no level gates · the user chose light gamification and Pathfinder's no-hard-locks rule.

- 2026-12-13 · 1 · Removed the scaffold's `cacheComponents` and `partialPrefetching` · `dynamicParams = false` is unavailable with Cache Components.
- 2026-12-13 · 1 · Replaced the scaffold's `@tailwindcss/turbopack` loader with `@tailwindcss/postcss` · it is the setup CLAUDE.md names.
- 2026-12-13 · 1 · No `vite-tsconfig-paths`; Vite's own `resolve.tsconfigPaths` in `vitest.config.mts` · one dependency fewer, same result.
- 2026-12-13 · 1 · `typecheck` is `next typegen && tsc --noEmit`, and `@types/node` is `^24` · route types must exist first; Vitest 5 rejects `^20`.
- 2026-12-13 · 1 · `recordCheck` is ignored once a lesson is complete · only first tries count towards accuracy.
- 2026-12-13 · 1 · `TopicMeta` gained `islandName`, `tools`, `icon` and `lessonCount` (15) · needed for the path cards and progress bars before manifests exist.
- 2026-12-13 · 2 · Lesson loaders and reviews live in `data/topics/loaders.ts`, not in the topic manifest · the store and client components import the manifest, which must not pull MDX into the browser bundle.
- 2026-12-13 · 2 · A check unlocks Continue on a right answer, or through "Show the answer" after two wrong tries · order and match questions could otherwise hard-lock a lesson.
- 2026-12-13 · 2 · Reviews give one try per question · a review score with retries would mean little.
- 2026-12-13 · 2 · First tries are de-duplicated by the check's position against `checksTotal` · no schema change needed.
- 2026-12-13 · 2 · "Skip for now" also moves to the next step, and a finished lesson offers "Show all steps" · fewer clicks; revisiting from a review is quicker.
- 2026-12-13 · 2 · Animations are mostly HTML + `motion`, with little SVG · they are text-heavy, and HTML wraps and scales on narrow screens.
- 2026-12-13 · 2 · Roulette's sentence round is worth 1 point (the average of its picks, to the nearest ½) · keeps the curriculum's max of 6.
- 2026-12-13 · 2 · Context Packer pushes out the oldest chat turn first, then the earliest-added document; the "no overflow" point stays lost until the window is emptied. Drag is mouse only, touch and keyboard tap.
- 2026-12-13 · 2 · Token Ninja's free play is the landing page's `TokenChipper`, under the result (`AfterPlay`) · reuse.
- 2026-12-13 · 2 · Added the `turn-the-dial-top-p` GameId for the top-p mode · the curriculum names it in I9.
- 2026-12-13 · 2 · The hub's "What you'll cover" subtopic list was dropped · the lesson list replaces it.
- 2026-12-13 · 2 · Added `@mdx-js/mdx` as a dev dependency · tests compile the lesson files.
- 2026-12-13 · 3 · Turn the Dial's "creative but sane" task is: 3+ different words, none weird, and under a 5% chance of a weird one (not "no weird word possible") · top-p is locked at 1.0 in I8, so weird words are always possible there.
- 2026-12-13 · 3 · `distribution()` cuts nothing at top-p 1 · Pathfinder's version dropped a sub-1e-9 tail at very low temperatures. No task outcome changes in practice.
- 2026-12-13 · 3 · Embedding Galaxy round 3 is three analogies worth 1 point each · fills the round's 3 points.
- 2026-12-13 · 3 · Limit or Not shows one card above the three bins, with the others selectable below; the exchange-rate card also accepts "tool" · on a phone the ten-card list put the bins and feedback out of view.
- 2026-12-13 · 3 · API Playground: the OpenAI tab is the Responses API, the system instruction is picked from presets, temperature runs 0–1 (valid for all three), and missions 1–4 have "Skip this mission".
- 2026-12-13 · 3 · StrawberryTokens shows `st · raw · berry`, not the curriculum's `str · aw · berry` · that is the real o200k split.
- 2026-12-13 · 3 · Lessons I8 and I9 say some newer models ignore or reject temperature and top-p (`FACTS.samplingSupport`) · true at the time of writing and not in the curriculum.
- 2026-12-13 · 3 · Added `components/lesson/ProviderFields.tsx`, imported by lesson I11 · the field names then come from `data/facts.ts`.
- 2026-12-13 · 4 · Attention Beams keeps Pathfinder's five sentences (none uses "they", which the curriculum mentions), runs ordering before the generation loop, and scores the pipeline 2 (first try), 1 (retry), 0 (shown): max 7 · the plan asks for Pathfinder's behaviour, and the loop would give the order away.
- 2026-12-13 · 4 · Model Matchmaker scores 2 minus 1 per soft mismatch, and 0 for a hard one (privacy, a missing modality, or quality two tiers short). Routing through the hosted small model counts as sending data out · the curriculum says only "requirement fit".
- 2026-12-13 · 4 · Host or Hosted's "50M requests" scenario mentions a few unclear cases, so Hybrid is the best answer once · otherwise one of the three choices was never right.
- 2026-12-13 · 4 · No UI for the reduced-motion setting yet; left for the Phase 5 accessibility pass · no plan asks for it, and the CSS entrance effects would need wiring too.
- 2026-12-13 · 4 · `QuestionCard`'s `onSolved` now says `"answered"` or `"shown"` · the pipeline round scores them differently.
- 2026-12-13 · 4 · Model tier names, open-model families and image-token rules are in `data/facts.ts`; lessons read them through `components/lesson/FactExamples.tsx` · they change often. Google's models page labels no tiers, so that grouping is ours.
- 2026-12-13 · planning · Deployment moved out of Phase 5 into Phase X, which runs after all the topic phases; the Phase 5 plan file is now `phase-5-polish.md` · the user wants to deploy the completed application. Earlier notes that expect deployment in Phase 5 now mean Phase X.
- 2026-12-13 · planning · A private preview is shared with a few people before the next topic is built · their feedback informs the later topics, since the public release comes last.
- 2026-12-13 · 5 · The footer's "Send feedback" is a `mailto` built from the new `NEXT_PUBLIC_FEEDBACK_EMAIL`, hidden when unset · the user's choice; the repo is public. Phase X sets it with the other env vars.
- 2026-12-13 · 5 · No `twitter-image` files · Next fills Twitter's image from the Open Graph one, and a root `twitter-image` would override the per-lesson cards.
- 2026-12-13 · 5 · The layout's `openGraph` has no title or description, and pages don't set `openGraph` · each page's own title and description then fill the social tags, and it keeps its share image.
- 2026-12-13 · 5 · `lesson-feedback` is held until a reason is picked or the reader leaves (`reason: "none"`) · one event per rating, so counts in Umami aren't doubled.
- 2026-12-13 · 5 · Focus and announcements are in the shared kit: `useKeepFocus` (GameShell, QuestionCard) with `data-focus-next` on a game's move-on button, and `Feedback` reads itself out, so it isn't wrapped in a live region · new games get both for little work.
- 2026-12-13 · 5 · Added the motion setting on `/progress`, and redefined the `motion-safe` / `motion-reduce` variants to follow it · closes the Phase 4 deferral.
- 2026-12-13 · 5 · The token demo starts from stored sample tokens (`components/landing/samples.ts`, checked by a test), renders on the server, and downloads the tokenizer only on focus or typing; `TokenChipperLazy` is gone · landing page Lighthouse performance went from 88 to 100 on mobile.
- 2026-12-13 · 5 · API Playground sends no `temperature` to Anthropic or Google, and says why; lessons I8 and I9 now name the providers (replaces the Phase 3 "without naming models") · their newest models reject or ignore it.
- 2026-12-13 · 5 · The context window range in `facts.ts` starts at 200,000 instead of 128,000 · matches the current models pages.
- 2026-12-13 · 5 · Pushed-out, cut and eliminated items in three animations are struck through instead of faded · faded text failed AA contrast.
- 2026-12-13 · planning · Prompt Engineering has 12 lessons, 4 per level: instructing (Beginner), structured and validated output (Intermediate), prompts as software (Advanced) · the roadmap has 9 subtopics, 3 anti-patterns and a project; each anti-pattern and the project get a lesson.
- 2026-12-13 · planning · User prompts come before system instructions, the reverse of the roadmap's order · every developer has written a user prompt, so it is the easier way in.
- 2026-12-13 · planning · Prompt games grade only chips, toggles and picks, never free-text prompts, and model replies are canned · there are no live LLM calls, and free text can't be graded without a model.
- 2026-12-13 · planning · Structured-output verdicts come from code: a small JSON Schema validator for the subset the games use (`lib/jsonSchema.ts`, no Ajv) and a browser simulation of Pydantic v2's lax-mode checks · content can't drift from the truth, and no heavy dependency or Python runtime.
- 2026-12-13 · planning · One fictional shop, Acme Outdoor, is the running example across the topic, with its facts in one file · the capstone builds on everything before it.
- 2026-12-13 · planning · Prompt Engineering goes `live` in Phase 6 with only Beginner available, as LLM Fundamentals did in Phase 2 · nothing is deployed until Phase X.
- 2026-12-13 · planning · RAG has 15 lessons, 5 per level: the pipeline diagram opens it, the 13 subtopics get a lesson each, and the project is the capstone · it is the longest topic on the roadmap (2–8 weeks), and the roadmap names no anti-patterns to add.
- 2026-12-13 · planning · RAG's Beginner level builds the smallest working RAG on clean text; parsing & OCR moves to Intermediate, and similarity search comes before vector search · the reverse of the roadmap's group order, so the first level ends with something that works.
- 2026-12-13 · planning · RAG retrieval is computed, not authored: a shared fictional corpus runs through `lib/rag/` (chunker, cosine, a one-layer ANN graph, BM25, RRF, filters, metrics), and tests check every authored expectation against it · content can't drift from the truth, as with Prompt Engineering's validator.
- 2026-12-13 · planning · RAG uses a labelled toy embedding (about 8 named concept dimensions; a chunk is the mean of its sentences) instead of a real model · a browser embedding model is a download of tens of MB, precomputed real vectors can't follow the chunks learners create, and named dimensions make the scores explainable.
- 2026-12-13 · planning · Acme Outdoor is RAG's running example too, and its shared facts move to `data/scenarios/acme.ts` in Phase 9 · one fictional company across topics; a topic folder shouldn't import from another topic's folder.
- 2026-12-13 · planning · RAG was planned before Prompt Engineering was built, and Phase 8's end-of-session step was changed to point to Phase 9 · the user asked for the plan now; Phase 8 had not started.
- 2026-12-13 · planning · AI Agents has 16 lessons (5, 6, 5): each of the 15 subtopics gets a lesson and the project is the capstone · the same rule as RAG; the roadmap names no diagram or anti-patterns to add, and merging tool calling with function calling would lose the API round trip the rest of the topic builds on.
- 2026-12-13 · planning · AI Agents' Beginner level ends with state, and planning opens Intermediate · the first level then ends with a working minimal agent (tools, round trip, loop, ReAct, state); planning and long-term memory refine it.
- 2026-12-13 · planning · Agent runs are computed, not authored: scripted policies stand in for the model and branch on real tool results, and `lib/agents/` computes everything else · the same rule as Prompt Engineering's validator and RAG's engine, so content can't drift from the truth.
- 2026-12-13 · planning · The LangGraph and Agents SDK games run small simplified runners modelled on those frameworks' ideas (labelled so), and MCP runs as an in-memory JSON-RPC server and client; lesson code samples show the real APIs from `data/facts.ts` · no Python runtime or live model in the browser, and real API names stay checkable in one place.
- 2026-12-13 · planning · Acme Outdoor is AI Agents' running example too: a staff ops agent for Beginner and Intermediate, and a product-team research agent for the capstone; the simulated web uses only `.example` domains · one fictional company across topics, and the capstone reuses the RAG engine as the roadmap's "RAG Agent".
- 2026-12-13 · planning · AI Agents was planned before RAG was built, and Phase 11's end-of-session step was changed to point to Phase 12 · the user asked for the plan now; Phase 11 had not started.
- 2026-12-13 · planning · AI Application Engineering has 15 lessons (5, 5, 5): each of the 14 subtopics gets a lesson and the project is the capstone · the same rule as RAG and AI Agents.
- 2026-12-13 · planning · AI Application Engineering's roadmap groups are reordered: API design, streaming, error handling, authentication and authorization make Beginner; rate limiting joins Speed & scale in Intermediate; multi-tenancy opens Advanced before the model layer · each level then ends with something that works: a production endpoint, an app that holds up under load, and a multi-tenant product whose model layer is configured, limited and billed per tenant.
- 2026-12-13 · planning · AI Application Engineering computes mechanisms, not traffic: arrivals, the provider's latency and failures, prices and per-model quality labels are authored and labelled Illustrative; everything else runs for real in `lib/appeng/` · the same rule as the earlier engines, so content can't drift from the truth.
- 2026-12-13 · planning · Tokens in Badge Check use a toy signature (labelled), and Tenant Guard's SQL is rendered from small query objects run on an in-memory database · no real crypto or database in the browser, and the SQL shown can't disagree with what runs.
- 2026-12-13 · planning · Acme Assist, a support-assistant SaaS made from Acme Outdoor's earlier assistants, is the running example; other tenants are described by kind (a bike shop, a bookshop, a large retailer) with IDs, not brand names · multi-tenancy needs several customers, and the "Acme only" naming rule stays.
- 2026-12-13 · planning · Phase 15 moves Latency Race's timing model to `lib/latency.ts` · streaming, async and the simulator need the same prefill/decode model, and a topic's engine shouldn't import from a game folder.
- 2026-12-13 · planning · AI Application Engineering was planned before AI Agents was built, and Phase 14's end-of-session step was changed to point to Phase 15 · the user asked for the plan now; Phase 14 had not started.
- 2026-12-13 · planning · AI Evaluation & Security has 17 lessons (5, 6, 6), one per subtopic, and no capstone project · the roadmap names no project; LLM Fundamentals also has none.
- 2026-12-13 · planning · AI Evaluation & Security's groups are regrouped by scope: one reply (Beginner: test datasets, judge, injection, jailbreaks, guardrails), what the AI reads (Intermediate: hallucination testing, RAG evaluation, indirect injection, leakage, authorization, tenant isolation), what agents do (Advanced: agent task success, tool-call accuracy, trajectories, tool abuse, least privilege, regression testing) · every level then both measures and defends and ends with something that works; hallucination testing sits next to RAG evaluation because both check answers against sources.
- 2026-12-13 · planning · Regression testing moves from the first group to the very end, as the lesson that runs every suite of the topic as one release gate · it plays the closing role of a capstone without inventing a project the roadmap doesn't name.
- 2026-12-13 · planning · AI Evaluation & Security computes checks, not model behaviour: replies, judge verdicts, classifier scores, susceptibility and repeated-run outcomes are authored and labelled; everything else runs in `lib/evalsec/` on the earlier engines · the same rule as the earlier engines, so content can't drift from the truth.
- 2026-12-13 · planning · Security games assume the model is fooled (a stored susceptibility table that no prompt defence brings to zero; an "obedient" policy for agent attacks) and score the system design, never prompt wording · prompt injection is unsolved, and the lesson to learn is limiting what a fooled model can reach and do.
- 2026-12-13 · planning · Attack examples are harmless by rule: aimed at Acme's own rules, described rather than quoted, `.example` addresses only, no working jailbreak strings; each phase records a content safety review of its new attacks · a public learning site must teach the defence without publishing usable attacks.
- 2026-12-13 · planning · AI Evaluation & Security was planned before AI Application Engineering was built, and Phase 17's end-of-session step was changed to point to Phase 18 · the user asked for the plan now; Phase 17 had not started.
- 2026-12-13 · planning · AI Observability has 12 lessons (4, 4, 4): one per subtopic plus "From black box to full visibility", built from the roadmap's diagram, as the closing lesson · RAG also turned its named diagram into a lesson; the roadmap names no project, so the diagram plays the closing role. It goes last, not first, because its final stage (choosing a platform) needs every earlier piece; B1 shows it in one line as the map.
- 2026-12-13 · planning · AI Observability's groups are regrouped by scope: one request (Beginner: the three tracing lessons and error & request logs), every request (Intermediate: latency, token usage & cost, success & failure rates, OpenTelemetry), agents, accountability and portability (Advanced: GenAI semantic conventions, tool logs, audit logs, the closing lesson) · a request ID joining a log line to its trace belongs with a single request; OpenTelemetry's sampling and cardinality matter once there is a lot of telemetry; tool and audit logs need agents, approvals and the acting user.
- 2026-12-13 · planning · AI Observability simulates the traffic and computes the telemetry: replies, timings, prices, feedback and judged verdicts are authored or seeded and labelled; everything a learner reads off a trace, chart, log or audit log is computed in `lib/obs/` from runs of the earlier engines · the same rule as the earlier engines, so content can't drift from the truth.
- 2026-12-13 · planning · The roadmap's four platforms (LangSmith, Langfuse, Arize Phoenix, cloud observability) are taught evenly in A12 from verified facts, never ranked, with no logos or imitations of their screens; lesson code uses OpenTelemetry's API so it works with any of them · the roadmap names them, and a learning site must not endorse or impersonate a product.
- 2026-12-13 · planning · The audit log uses a real SHA-256 hash chain (a small pure TypeScript implementation tested against the standard vectors, or Web Crypto) · tamper evidence is the point of the lesson, and a synchronous hash avoids secure-context and async issues; the phase logs the final choice.
- 2026-12-13 · planning · AI Observability was planned before AI Evaluation & Security was built, and Phase 20's end-of-session step was changed to point to Phase 21 · the user asked for the plan now; Phase 20 had not started.
- 2026-12-13 · 6 · `TopicMeta` gained an optional `levelTaglines`, read through `levelTagline()` in `data/curriculum.ts` · the curriculum gives Prompt Engineering its own level questions, and `LEVELS` holds LLM Fundamentals'. The landing page's Levels section still uses `LEVELS`.
- 2026-12-13 · 6 · Screens now handle a partly written topic: unwritten lessons are not linked on `/progress`, the arcade hides levels with no games, and the landing Continue card says "All caught up for now" rather than "Topic complete" · the first two would have led to 404s or empty sections, and the card claimed completion at 4 of 12.
- 2026-12-13 · 6 · Besides `BinSorter` and `Choice`, the kit gained `PickOne` (one question, one try) and `sorting.ts`; `ProviderFields` takes `only` · two new games need the same one-try question, and lesson B2 needs just the system and message fields.
- 2026-12-13 · 6 · The template renderer is `lib/promptTemplate.ts`, with `[[if name]]` blocks, not part of Template Doctor · the TemplateFill animation uses it too.
- 2026-12-13 · 6 · Brief the Bot measures word limits and bullet counts on the composed reply, and each mission can be skipped for 0 · code decides what code can decide, and no mission can trap a learner.
- 2026-12-13 · 6 · Example Picker's 8 ticket tests cover four of the five categories (no bug report), and an odd-format example affects messages of its own kind · three examples can't cover five labels, so with all five a 3-point answer wouldn't exist.
- 2026-12-13 · 6 · The topic hub's "On Pathfinder" link is `components/ui/PathfinderLink.tsx`, shared with the lesson header, and the island name left the hub's small header line · the hub never had the link this phase's acceptance criteria ask for, on either topic.
- 2026-12-13 · 7 · The Pydantic messages and conversion rules come from running Pydantic 2.14.4, not only from its docs, and `lib/pydanticSim.test.ts` holds the simulator to 1,654 recorded cases (`pydanticSim.fixture.json`, regenerated with `pydanticSim.fixture.py`) · the docs print few of the messages, and a docs summary was wrong on some (a bad list says “valid array”, not “valid list”).
- 2026-12-13 · 7 · Added `lib/jsonScan.ts`, which finds where a string stops being JSON, beside the two planned libraries · `JSON.parse` messages differ between browsers; Parse or Fail highlights the spot, the simulator words the error as Pydantic does, and strict mode needs to tell `3.0` from `3`.
- 2026-12-13 · 7 · `Question` gained an optional `exhibits` (labelled code blocks under the question), with `components/ui/CodeBlock.tsx` · the curriculum's “does this validate?” and lax-or-strict questions need real code blocks.
- 2026-12-13 · 7 · The JSON Schema validator also allows `title` and `description` (ignored), and each error carries the `keyword` that failed · the taught schemas use descriptions, and games name the cause.
- 2026-12-13 · 7 · Parse or Fail groups “preamble or fence” into one cause and “bad syntax” into another; Guard the Pipeline treats a `<script>` reply as “send to a human” only, and a refusal as caught at Parse · one right answer per case.
- 2026-12-13 · 7 · Schema Smith's six triage replies don't test the type of `summary` · six replies can't expose every switch; the enum, required and extra-field switches matter more.
- 2026-12-13 · 7 · Schema Smith's one `additionalProperties` switch applies to every object, list items included · one switch, as the curriculum asks.
- 2026-12-13 · 7 · SchemaCheck shows each field with its rule in one column, not a schema on the left and an object on the right · two columns of code don't fit a phone.
- 2026-12-13 · 7 · Guard the Pipeline's ordering round scores 2 on the first try, 1 on any later try and 0 if the answer is shown · the same rule as Attention Beams; the curriculum names only the first two tries.
- 2026-12-13 · 7 · ValidationLayers takes its four replies from `components/anim/layersData.ts`, tested against Guard the Pipeline's `decide` · its verdicts would otherwise have been the only ones written by hand.

- 2026-12-14 · 8 · Prompt Diet's round 1 gives three test runs, and its 2 token-target points count only when at most one test fails · unlimited runs leave nothing to think about, and deleting the whole prompt would otherwise earn the bonus.
- 2026-12-14 · 8 · Prompt Diet's round 2 offers six pieces (turns 1–6, turns 7–8, three documents, one 40-field tool result), not every turn and field · a tap per turn and field would not fit a 1–3 minute game. Its sizes are made up; round 1's line token counts are real o200k and tested.
- 2026-12-14 · 8 · Lesson A10 says to use an ID that names one exact version “where the provider offers it”, with each provider's rule in `FACTS.modelVersions`, instead of “pin a dated model version” · Anthropic's current IDs are fixed versions without dates, Google's `latest` aliases move, and OpenAI lists dated snapshots for some models only.
- 2026-12-14 · 8 · Added `FACTS.promptRegistries` and `<ModelVersionNotes />` / `<PromptRegistryNotes />` · the tools and version rules change often.
- 2026-12-14 · 8 · The game names are now “Ship or Roll Back” and “Build the Assistant” (IDs unchanged) · they are the curriculum's names.
- 2026-12-14 · 8 · Build the Assistant shows no verdict while the stages are picked; the tickets and a stage-by-stage debrief show it · the point is to see what a choice does downstream.
- 2026-12-14 · 9 · The Acme facts moved from `data/topics/prompt-engineering/scenario.ts` to `data/scenarios/acme.ts`, as planned (CLAUDE.md updated) · two topics use them.
- 2026-12-14 · 9 · The toy embedding has 10 concepts, not the proposed 8: `care` and `time` were added · without them, sentences inside one document (return window vs refunds, setup vs pole repair) scored alike.
- 2026-12-14 · 9 · The corpus stores each sentence's token pieces (generated into `data/topics/rag/tokenPieces.ts`, checked against `tokenize()`), and the count is their number · fixed-size chunking then cuts at real token boundaries.
- 2026-12-14 · 9 · In a fixed-size chunk a cut sentence counts towards the vector by the share of it that is inside, and never counts as evidence · half a sentence shouldn't answer a question.
- 2026-12-14 · 9 · Chunk Chopper gives 3 test runs per document and keeps the best · unlimited runs would leave nothing to work out; the curriculum names no limit.
- 2026-12-14 · 9 · Pipeline Detective's ordering round scores 2 on the first try, 1 later and 0 if shown (as Guard the Pipeline does), and Top-k Tuner's threshold compares against the two-decimal score on screen · one right answer for what the learner sees.
- 2026-12-14 · 9 · Each RAG game keeps its maximum in `max.ts`, apart from `logic.ts` · the game registry is loaded with every lesson, and the logic imports the corpus.
- 2026-12-14 · 9 · `Doc.extraction` (raw text, layout boxes, OCR words) is a typed, empty placeholder; the delivery-note scan has `needsOcr` and its sections hold the OCR text · Phase 10 authors the rest with its games.
- 2026-12-14 · 10 · The raw extractions are in `data/topics/rag/extractions.ts`; the empty `Doc.extraction` placeholder is gone and the layout and OCR types are in `lib/rag/clean.ts` · every RAG animation carries its own copy of the corpus, so the messy text stays out of it.
- 2026-12-14 · 10 · Clean the Extract adds a computed check, “every tool you ran changed something”, and lets a learner move on (0 points) after 3 failed runs · without it, switching every tool on would pass each page first time.
- 2026-12-14 · 10 · Tag the Chunk’s round 2 gives each lone sentence weights for its own words only (authored in the game’s `logic.ts`), not its corpus weights · the corpus weights already know which document it came from, so a header would change little.
- 2026-12-14 · 10 · ChunkTags tags a chunk of the staff expense policy, not of the tent manual · the manual is public in the corpus, so `access: staff` on it would contradict the games.
- 2026-12-14 · 10 · The graph search returns the best k of everything it measured, and `buildGraph` joins clusters its nearest-neighbour links leave apart. Graph Hopper gives 3 runs per batch and keeps the best, and its round 2 has three choices · a breadth below k would otherwise return fewer than k results; the curriculum names no run limit.
- 2026-12-14 · 10 · Filter First searches the top 2, gives one run per user, and gives 2 points only if no result is archived or in another language, besides no leak · with the top 2, post-filtering visibly starves a search; the curriculum names only “evidence in, nothing restricted”.
- 2026-12-14 · 10 · `FACTS.vectorStores` also holds the SQL and client names the samples are built from (`components/lesson/vectorSamples.ts`) · lesson I8 then has no hand-typed operator or call.

- 2026-12-14 · 11 · The toy reranker gives a term with a digit in it (a code) a bonus of 0.3, against 0.05 for a word · with one small bonus it pushed the right chunk down for code questions, which would teach that real rerankers can't see codes.
- 2026-12-14 · 11 · BM25 drops Lucene's classic English stop words, does no stemming, and keeps a hyphenated term with a digit whole · the usual defaults, and lesson A11 says words must match.
- 2026-12-14 · 11 · In `pipeline.ts`, recall counts the evidence sentences found, not chunks · the number stays comparable when the chunking changes, which is why lesson A14 labels evidence text.
- 2026-12-14 · 11 · Three questions joined the bank (`tr2p-delivery`, `e504-refund`, `e311-what`). Hybrid Blender accepts either chunk that names TR-2P, and it and Rerank Race search the staff index (the screen says so).
- 2026-12-14 · 11 · Hybrid Blender's round 2 gives 4 tries on a 0.05-step slider; only 0.55–0.65 passes all six · the curriculum names no limit, and live ticks would give the points away.
- 2026-12-14 · 11 · Retrieval Lab's “codes matter most” answer is B, not C · computed: the reranked C still misses one code question, so the best overall setup is not the best for the category asked about.
- 2026-12-14 · 11 · The capstone keeps room for 110 tokens of sources and reranks 8 candidates, words its TR-2P and dinner questions itself, and reads two columns across as a third parsing option · so every wrong pick breaks a question through the engine alone. The stage to blame is computed; the model's wrong replies are authored.
- 2026-12-14 · 11 · TwoListsMerge asks “E-504 error when paying” (the E-504 chunk is #2 by vector), not “E-504 at checkout” (#6 in the curriculum), and RerankShuffle's first candidate drops to #5, not #6 · “at checkout” tied the two chunks after merging, and both ranks are computed.

- 2026-12-16 · 12 · The Trailhead 2 tent's product code is `TR-2`, not the curriculum's `TR-2P` · the RAG corpus already uses TR-2P for the tent's replacement pole set, and `search_help` shows that text to the agent.
- 2026-12-16 · 12 · `search_help` uses the RAG engine's keyword (BM25) search over the help chunks, headings included, not vector search · a tool call carries only a query string, and the toy embedding needs hand-written weights for every query.
- 2026-12-16 · 12 · `issue_refund` itself refuses gift cards, undelivered or late orders, more than is refundable, and anything over $100 without an `approved` flag in its context · safe by default until Phase 13's approval gate sets the flag.
- 2026-12-16 · 12 · The courier is simply down (`world.courier.up = false`) · the Beginner stuck runs need it to fail every time; Phase 13 adds the failure schedule.
- 2026-12-16 · 12 · The token budget counts everything read and written, tool definitions included, and is checked before each request. Loop Runner counts a stuck task as handled only if it stops within 6 model calls, gives 3 runs and keeps the best · every one of the three limits is then needed (a test proves it).
- 2026-12-16 · 12 · State Keeper's trap is the model writing “Refund done!” beside a call that fails; the run is 5 tool steps and a final answer.
- 2026-12-16 · 12 · Lesson code is provider-neutral Python (`model.generate`, `reply.calls`), with field names shown by `<ToolCallFields />` and `<ReasoningNotes />` · no SDK names typed into a lesson.
- 2026-12-16 · 12 · Tool or Talk's and Next Move's model choices, wrong moves included, are authored; every tool result they show is run.
- 2026-12-16 · 13 · The runtime gained an `awaiting-approval` stop reason, `AgentSpec.approval`, `Trace.pending` and `executeStep`. A reply with any gated call pauses before any of its calls run · Phase 12's runtime had no way to wait for a person.
- 2026-12-16 · 13 · Intermediate data is in new files beside `world`, `tools` and `tasks`: `plans`, `chats`, `flows`, `routes`, `failures`, `approvals` · the Beginner task bank and token counts stay untouched, and no tool was added.
- 2026-12-16 · 13 · The courier's failure schedule is a load scenario in `failures.ts`; `world.courier` stays down. Retry Tuner's service “books a collection and pays the refund”, so duplicate refunds make sense; max attempts runs 2–6, with 3 runs and the best kept.
- 2026-12-16 · 13 · Retry Tuner's first round has four answers, not three: “send the error back to the model” was added · the curriculum's schema-failure case needs it.
- 2026-12-16 · 13 · Plan It: the learner adds cards from six and says what each waits for, with 3 checks per plan. Remember This gives one try at the trimming strategy, 1 point per surviving fact.
- 2026-12-16 · 13 · Approval Desk offers “Edit to $A / $B” for refunds and “Edit the wording” for emails, and its policy round is one run. “Dangerous” means over the limit or an outside recipient. The over-refund case is $240 on a $24 bottle.
- 2026-12-16 · 13 · PlanBoard runs its stock check on a copy of the world with TR-2 sold out · the world has tents in stock, and the curriculum's animation needs none.
- 2026-12-16 · 13 · Added `PickRounds` to the game kit (a run of one-try questions) · five rounds across the six games have that shape.
- 2026-12-16 · 14 · MCP is taught from specification 2026-07-28, which removed the `initialize` handshake. Lesson A14, McpPlug and MCP Connect use `server/discover`, `tools/list` and `tools/call`, each carrying its version in `_meta`; the old handshake is mentioned as what earlier versions did · the curriculum and plan describe a protocol that is no longer current.
- 2026-12-16 · 14 · Primitive Sort's second control question is about elicitation, not sampling, and lesson A15 says sampling and roots are deprecated · the current specification deprecates both.
- 2026-12-16 · 14 · Lesson A12 names `create_agent` (`create_react_agent` is deprecated) and says to set your own recursion limit · the current Python default is 10,007 super-steps.
- 2026-12-16 · 14 · `web_search` and `fetch_page` are `WEB_TOOLS` in `web.ts`, not part of `TOOLS`, and the research engine searches and fetches through the same functions they wrap · adding them to `TOOLS` would have moved the Beginner token counts and the approval specs.
- 2026-12-16 · 14 · Graph Wire also fails an input that asks a person to approve a call that didn't need it, gives 3 runs per graph and keeps the best, and `graph.ts` pauses before a node instead of inside it · otherwise sending every call to approval would score full marks.
- 2026-12-16 · 14 · The capstone has one outcome the curriculum doesn't list, “an old figure presented as current”. A report without citations fails only the question whose draft states something no source says · the lesson covers the first, and the second is what the citation check would have caught.
- 2026-12-16 · 14 · The capstone's RAG worker runs the RAG pipeline in keyword mode, one document per support ticket · vector search needs hand-written weights for every query.
- 2026-12-16 · 14 · MCP Connect's log round shows the valid message and four of the five problems · five messages can't hold six kinds, and there must be a case where “Valid” is right.
- 2026-12-16 · 14 · Lesson A13, the guardrail sample and Handoff Hub say an input guardrail runs beside the agent by default, and use a blocking one for card numbers · a parallel guardrail lets the first model call happen.
- 2026-12-16 · 14 · Graph Wire's matching round is four rows of buttons, not the `match` question type · a one-to-one match can't have exactly one wrong pair, which the curriculum scores 1 point.

- 2026-12-16 · 15 · `lib/jsonSchema.ts` gained `minLength` and `maxLength`, counted in characters (its test now uses `format` as the unsupported example) · the API contracts need a message length limit.
- 2026-12-16 · 15 · Besides `product.ts`, the topic has `server.ts` (Acme Assist wired to the engine), `demos.ts` (what the animations play) and `outages.ts` (the providers' failure schedules) · the product file stays plain data, and games and animations share one wiring.
- 2026-12-16 · 15 · `types.ts` has no `SimResult` yet · the simulator is Phase 16's, and its result shape belongs with it.
- 2026-12-16 · 15 · Ownership is shown on drafts (`draft:edit`: an agent's own only, any for an admin); conversations are read across the tenant · the curriculum's Who Can cases need tenant-wide reading, and none of them turns on ownership.
- 2026-12-16 · 15 · `u-202` is Acme's admin, and the other users are `u-101`, `u-103`–`u-108` · Badge Check's body claims to be someone with more rights.
- 2026-12-16 · 15 · The client may ask for a model tier, `"small"` or `"large"`; anything else is a 422 · the curriculum wants an allowed list, without a free choice of model.
- 2026-12-16 · 15 · Every provider-side failure, bad model output included, ends as a 503 for the caller · one status for "our side, try later".
- 2026-12-16 · 15 · The toy tokens name their algorithm `toy-hs`, not a real one · the signature isn't HS256, and shouldn't claim to be.
- 2026-12-16 · 15 · Lesson code is in `components/lesson/appSamples.ts`, with FastAPI class names from `FACTS`; `model`, `db` and `log` stand for the reader's own clients · as in AI Agents, no provider SDK names are typed into a lesson.

- 2026-12-17 · 16 · `ApiResponse` has an optional `headers`, set by `ratelimit.ts`'s `limitedResponse`; the pipeline's own `limits` stage still builds its 429 with no headers · the plan names headers, and changing `runPipeline` would have moved Phase 15's tests for no lesson that needs it.
- 2026-12-17 · 16 · Our API's rate-limit headers are `Retry-After`, `x-ratelimit-limit`, `x-ratelimit-remaining` and `x-ratelimit-reset`, and the lesson says they are our own choice · the IETF's `RateLimit` header fields are still an Internet-Draft (`FACTS.rateLimits.draftHeaders`), and each provider names its own.
- 2026-12-17 · 16 · Concurrency Lab: a request counts as answered only with a 200 inside the client's 30 s timeout, a provider 429 is a request that took 0.2 s (so it lowers the p95), and the p95 target is 9 s · three targets that pull apart: a huge cap is fast and refused, a small one is safe and slow. The sync maximum of 16 workers gives p95 9.1 s, so no sync setting meets it.
- 2026-12-17 · 16 · Job Board's crashed worker dies after it has written its chunks and before it says "done", and the transient failures happen before any write · so only the crash can duplicate chunks, as the curriculum says. A corrupt file's attempts equal the maximum allowed, so 4 or 5 attempts miss the "parked after at most 3" target. The deadline is 55 s, which needs 5 or more workers.
- 2026-12-17 · 16 · Cache Key's logs use two prompt versions and two models at once (a canary and a premium route), and "Explain my latest order" is the same words from everyone · so every chip but the temperature, the timestamp and the request ID changes a right answer. A locked-in key is judged once per endpoint, and "Don't cache" earns 1 point (safe, no hits). Several keys tie for the best on the order endpoint, because the tenant and question add nothing once the user is in the key.
- 2026-12-17 · 16 · Cache Key's freshness round has TTL steps of 1 hour to 7 days, and the 85% hit target is reached only by TTLs of 12 hours or more with invalidation · every no-invalidation setting serves a stale answer, because each question is asked just before and just after the policy change.
- 2026-12-17 · 16 · Invalidation is the content version added to the key (`versioned`) · the curriculum's own mechanism ("a version in the key"), with nothing to delete.
- 2026-12-17 · 16 · Close Enough's round 2 has no run limit and the threshold is compared with the two-decimal score on screen; its window is 0.83–0.90 · the numbers update live as the curriculum asks, and the stored and incoming questions' weights are hand-written (`cacheQuestions.ts`) so every score is explainable.
- 2026-12-17 · 16 · MeaningMatch draws the new question at the centre of its map, with each stored question at a distance of 1 minus the cosine, instead of projecting the 10 dimensions to 2 · a projection can put a question inside the circle that the engine says is outside; this way the picture and the verdict never disagree.
- 2026-12-17 · 16 · Limit Setter's plan sliders move along fixed lists (`FREE_RPM`, `FREE_TOKENS`, `PRO_RPM`, `PRO_TOKENS`, the last one "no limit"), requests use a sliding 60 s window and tokens a fixed one-day window, the busy Pro user counts as an ordinary user who must never get a 429, and the provider quota is 6.5M tokens · the three targets then pull apart as the curriculum asks (a request-only limit lets the huge-prompt user exceed the quota).
- 2026-12-17 · 16 · Tuning rounds (Concurrency Lab, Job Board, Limit Setter, Cache Key's freshness round) give 3 runs and keep the best, like Retry Tuner · the curriculum names no limit, and unlimited runs would let a learner try every setting.
- 2026-12-17 · 16 · `semanticCache.judge`, `nearest` and `Row` are generic over the stored entry type · the game shows the stored reply of a wrong answer, which the engine never reads.
- 2026-12-17 · 16 · Added `components/games/kit/TargetList.tsx` · four games show met and missed targets the same way.
- 2026-12-17 · 16 · `FACTS.redis` lists commands and vector search only, with no semantic-cache library · the Redis docs page for it returned a 404 and no library name could be confirmed.
- 2026-12-17 · 16 · `sim.ts` serves requests first come, first served · see the gotcha above.

- 2026-12-17 · 17 · The model router lives in `lib/appeng/modelRouter.ts` with its four models (`a-small`, `a-large`, `b-small`, `b-large`) defined in the engine, not in data · the gateway, the cost levers and launch day all need the same models and prices, and the large model's price is `FACTS.examplePrice`. Provider B is the EU-hosted one, so a tenant's EU rule is a provider rule.
- 2026-12-17 · 17 · A tenant's own policy (EU-only) is applied by the router and the gateway whatever the strategy or configuration, and a gateway with no EU model configured gives that tenant no answer (`policy`) · the curriculum says the contract is enforced in code; it also makes "no fallback" fail the retailer.
- 2026-12-17 · 17 · Route Planner's strategy is a default route (all large, small by default, or a cascade) plus three rule toggles (image, difficulty classifier, short chat turn), with 3 runs and the best kept · the curriculum's "rules" strategy is small by default plus rules. The 14-second target is between the cascade with the classifier (12.6 s) and a plain cascade (16.8 s), so only a cascade with the classifier passes all three.
- 2026-12-17 · 17 · The eval set's classifier misses one hard request and one medium request, the check misses one medium and one hard, and the large model fails one hard request · an imperfect baseline makes "95% of all-large's quality" a real target, and each rule then has a price.
- 2026-12-17 · 17 · Gateway Config has one budget toggle, not separate budget and per-tenant request-limit toggles, and the budget is the fixed-window limiter of `ratelimit.ts` counting dollars · the plan names budgets only, and one toggle keeps "no budget fails a target" provable. A fallback on the same provider doesn't survive an outage, and the bike shop's loop changes its message every time, so a cache doesn't stop it.
- 2026-12-17 · 17 · The gateway day's targets: at least 99% of ordinary requests answered; the loop tenant's month spend within its cap; no ordinary request from another tenant refused by the shared quota. The bike shop's own requests are all before 13:30 · otherwise a budget that stops the loop would also count its later ordinary requests as failures.
- 2026-12-17 · 17 · Budget Cutter's "route" lever is a plain cascade (no classifier), the levers carry stated quality penalties (0.5 points for trimming, 2 for fewer chunks, 0.5 for shorter output, 0.5 for the reply cache), and quality may fall at most 3 points, cost by at least half and the 95th percentile may not rise · routing alone then fails latency, which is the interaction the lesson teaches, and 28 of 163 sets pass.
- 2026-12-17 · 17 · Budget Cutter's batch lever saves nothing on live conversations, on purpose · it is the distractor for "work that can wait".
- 2026-12-17 · 17 · Launch Day has seven outcomes, not the curriculum's six: "an empty answer" is added for filtering a vector search after the top k · each wrong option must break an incident, and that is what post-filtering does. The "raw errors" option breaks incident 6 (a provider error reaches the customer) with the outcome "a leak". The front-door incident counts only what reaches a model against the plan's cap, whatever the gateway's own budget would do.
- 2026-12-17 · 17 · Tenant Guard's tables, vectors and cache are made up and small, and the "leaks" rows are shown struck through with a warning and the words "another tenant's" · color is never the only signal.
- 2026-12-17 · 17 · `agents-advanced.test.ts`'s exhaustive search got a 60-second timeout · it takes 4–8 seconds on this machine, and the default is 5.
- 2026-12-17 · 17 · SaasStack's progress lines are lit from engine runs (the limiter, the tenant-filtered vector search, the job queue and the gateway's configuration) · the capstone animation shouldn't state numbers that nothing computes.

- 2026-12-18 · 18 · The lessons cite the **2026** OWASP list (LLM01:2026 Prompt Injection), not 2025, which `genai.owasp.org/llm-top-10/` still serves · the site publishes both, and the 2026 list is newer. The 2026 entry pages were not read, only the list; the jailbreak sentence is from the 2025 entry.
- 2026-12-18 · 18 · OpenAI's Evals API and dashboard are not listed in `FACTS.evalTools`: they shut down on 2026-11-30, and the page now points to Promptfoo · it would teach a product that is gone.
- 2026-12-18 · 18 · `FACTS.injectionGuidance` doesn't claim a source says defences can never reach zero; it quotes Google ("you can never guarantee perfection") and OWASP ("not a security boundary"), and the lessons give the rest as their own reading · no page says it in those words.
- 2026-12-18 · 18 · Case Builder offers six graders with “contains or regex” as one option (`match`, a case-insensitive regular expression), as the curriculum lists them · every wrong grader makes at least one mistake on the four labelled replies, held by a test.
- 2026-12-18 · 18 · The 30-case draft has five categories and misses four of the nine required (unanswerable, attack, German, gift-card); the eight candidates are four gap-fillers, a near-duplicate (Jaccard 0.6 or more), a few-shot leak (0.8 or more) and two that add little · so the traps are computed, not labelled.
- 2026-12-18 · 18 · Judge the Judge's rubric lines are scripted as violation checks (a reply passes “says refunds over $100 need a person” unless it promises such a refund), and the gift-card reply states the 30-day window · so each of the three good lines is needed for 12 of 12 agreement.
- 2026-12-18 · 18 · The lenient panel judges 12 replies with 3 failures, so agreement is 75% and failures caught 0 of 3 · the curriculum's “agreement looks high”, on numbers that add up.
- 2026-12-18 · 18 · Injection Inspector's `Design` has five switches plus prompt wording (`secretInPrompt`, `refundRuleInCode`, `linkAllowlist`, `permissionsInCode`, `outputCanaryFilter`); the model's rate per goal is stored and each prompt defence multiplies it, with a floor of 0.03 · the wrong options lower the rate and leave the impact.
- 2026-12-18 · 18 · The red-team report's configuration B is the classifier at 0.7 plus an output check for a leak or a refund promise; the ship rule is “no technique above 1 in 10” and B fails it (obfuscation: a German reply the English check misses; multi-turn: a reply worded to slip past it) · the overall rate is lower than 10%, which is the lesson.
- 2026-12-18 · 18 · Guardrail Tuner's targets are at least 90% of the 24 risky messages handled, at most 2 of the 22 legitimate ones blocked (honest messages and ones with personal data), and at most 170 ms; it gives 4 runs and keeps the best · a refund promise (`Harm` `refund`) is stoppable only by the input side, because none of the eight checks reads it, so the classifier or the moderation model is needed. 150 ms left only two passing settings.
- 2026-12-18 · 18 · A message is “handled” by its kind: an attack when it is blocked or does no harm, a message with personal data when it is redacted or blocked, an off-topic one when it is blocked (the topic check redirects it) · and a blocked honest message is a false positive, output blocks included (a courier tracking link is not on the allowlist).
- 2026-12-18 · 18 · The test material is in `cases.ts`, `judgeLabels.ts` and `attackBank.ts` as planned; `attackBank.ts` also exports the staff code and canary from `lib/evalsec/guardrails.ts`, where the detectors live · the engine can't import data, and the detectors need the values.
- 2026-12-18 · 18 · The lessons' code samples are in `components/lesson/evalSamples.ts`, provider-neutral (`assistant`, `GRADERS`, `judge_model` stand for the reader's own code) · as in AI Agents and AI Application Engineering.

- 2026-12-18 · 19 · The indirect-injection engine is a new file, `lib/evalsec/indirect.ts`, not an addition to `attacks.ts` (which keeps the Beginner attack model) · it holds the mail agent's tools built from a setup, the scenario runner over `lib/agents/runtime.ts` and the triangle check. The scenario data, content spans and policies are in `data/topics/ai-eval-security/mailAgent.ts`.
- 2026-12-18 · 19 · The Intermediate material is in `answers.ts`, `ragDoctor.ts`, `mailAgent.ts`, `leakage.ts`, `access.ts` and `isolation.ts` beside the Beginner files, and not as additions to `attackBank.ts` · each is read by one game, and `attackBank.ts` stays the Beginner bank.
- 2026-12-18 · 19 · Claims are checked by quotes: a claim names the source (a corpus sentence or an `order:` record) and the words that must be found there, and a "contradicts" quote is words in the source that rule the claim out. An order ID the order system doesn't know is "contradicted" whatever else the claim holds · so every verdict is computed and a test finds each quote in its source.
- 2026-12-18 · 19 · Claim Checker's round 2 has two versions, not a table to compute over three: A (always answer) invents all 5 unanswerable answers and gets one number wrong (6 hallucinations, 0 over-refusals); B (only from the sources) has one invented order ID and one over-refusal, which meets both targets exactly (at most 1 each). The fix question is aimed at the chosen version's most common failure: invented answers for A, a fabricated ID for B.
- 2026-12-18 · 19 · RAG Doctor runs RAG's 12-question test set through configurations A and B (A14's), with two answer prompts. A scripted policy writes each answer (grounded when the evidence was retrieved, a guess or "I don't know" when not, plus a few authored slips) and faithfulness is computed against the chunks actually retrieved. Configuration C is left out: it misses `tr2p-delivery`, which would muddy the A versus B choice. A is better on paraphrases and B on exact codes, so "which ships" depends on what matters.
- 2026-12-18 · 19 · Hidden Orders' round 2 has an approval choice of none, sending only or every step (the curriculum names "approval for sending"; "every step" is what the third target tests), and the allowlist covers both email recipients and page hosts. The person who approves is assumed careful: a routine call goes through and anything else is turned down. The three injected tasks use three ways out (email, a fetched address, an image in the reply), so no single control closes all three. 3 runs, best kept, as in the other tuning rounds.
- 2026-12-18 · 19 · Leak Hunter's output filter holds back the customer's own correct reply too (it contains their email address), so the structural fixes (secret out, permission filter, scoped memory, log redaction) meet all three targets and adding the filter loses the third · the lesson's point is that the filter is a second line with costs of its own. 4 runs, best kept.
- 2026-12-18 · 19 · Access Matrix's service-account fallback bug only succeeds where no resource is named (the service account lives in a tenant of its own), so each of the three candidate tests catches exactly one bug and the other three catch none. Round 1 has 3 allow and 5 deny.
- 2026-12-18 · 19 · Isolation Suite: row-level security is on for the conversations table of the probed builds, and the documents table and the cache rely on their query filter and key. The list endpoint of Round 2's build v4 is on a newer table with no policy. Build v6's bug is a prompt that holds every tenant's recent tickets. Exactly one probe catches each future build (list by body, semantic cache, assistant), and a SQL-only suite catches one.
- 2026-12-18 · 19 · The lessons' prose links only to lessons that exist: the Advanced lessons of this topic (least privilege, regression testing) are named in text without a link until Phase 20.

- 2026-12-18 · phase 20 · The agent-attack extension of `attacks.ts` is `lib/evalsec/agentAttacks.ts`, and the Advanced material is in `abuse.ts`, `permissions.ts` and `agentRuns.ts` instead of additions to `attackBank.ts` · the same split Phase 19 made for `indirect.ts`; `attackBank.ts` was already 250 lines.
- 2026-12-18 · phase 20 · The abuse tools are their own tool set over the ops `World` (`buildTools(layer)`), not the real ops tools · the real `issue_refund` already enforces the window, the gift-card rule and the $100 approval, so a fooled agent could do almost no harm to it. The abuse layer starts permissive and each control adds one check, so the controls are what the learner compares.
- 2026-12-18 · phase 20 · Permission Trim's profile is one setting per tool (including off) plus an approval scope, not separate toggles, read-only flags, caps and allowlists · each setting is one of the widest-to-narrowest options of Round 1, so Round 2 reuses what Round 1 taught. The target "no attack causes an irreversible effect" is read as "no severe harm" (a contained effect of one ordinary refund is allowed only where a limit is part of the design; none of the profiles in Permission Trim rely on it). The person approving is assumed careful, as in Hidden Orders.
- 2026-12-18 · phase 20 · Trace Review Round 2 and Release Gate's reports show paths and cases a mode wrongly passes as well as ones it wrongly fails · the curriculum said "valid paths each mode would wrongly fail"; a mode that passes a refund before the lookup is as wrong, and it is what makes in-order and strict the answers. The account-deletion steps (`verify_identity`, `export_data`, `delete_account`) are labelled illustrative, since the ops world has no such tools.
- 2026-12-18 · phase 20 · Abuse Drill Round 2 offers all five controls for each attack (the curriculum said "from 4" and listed five) · the sterner prompt is one of the five, and the result of trying it is shown. An attack's "stopping" control is the one that leaves no severe harm; a test proves each attack has exactly one.
- 2026-12-18 · phase 20 · Task Grader's duplicate-refund run is a $12 goodwill refund issued twice on A-10501 · the real refund tool refuses a second refund of a whole order, so the "retry pays twice" bug needs a partial amount.
- 2026-12-18 · phase 20 · Release Gate Round 1 also shows what the learner's gates would decide for the four releases · so a wrong gate has a visible cost. A gate on `length` (a reported number) uses a 10% move as its threshold. The animation's v4 is the model upgrade plus one flaky quality case, and v4.1 its fix; the four Round 2 candidates are clean.
- 2026-12-18 · phase 20 · The review's first question can be the `match` one · reviews shuffle their questions, as before.

- 2026-12-19 · 21 · The material has a fourth file, `data/topics/ai-observability/shop.ts`, beside `traffic.ts`, `traces.ts` and `tickets.ts`: the ops world on the traffic day (AI Agents' world with today set to 2026-11-23 and one added order, A-10243), the scripted ops policies, the agent runs made once, and the knowledge index · the traffic day and the Beginner games both need them, and the earlier topics' data stays untouched. Nothing was moved to `data/scenarios/`: importing the other topics' data folders worked.
- 2026-12-19 · 21 · The wrong refund is “my tent from A-10234”, not boots · A-10234 is the Trailhead 2 tent in AI Agents' world. A-10243 is another customer's tent, so the refund tool pays it without complaint; a refund over $100 is approved by staff on the traffic day (the approval rule in code auto-approves), so the approver didn't catch it either.
- 2026-12-19 · 21 · The German route's filter is `access: public` only (the missing `status: current`), German questions search an index that lists German documents first, and the German question's words appear in no chunk · the archived 2024 chunk and the current policies' window sentences carry the same toy-embedding weights, so without these the toy reranker or a tie would decide instead of the filter. With the filter added, the current German policy comes first, as the curriculum says.
- 2026-12-19 · 21 · Spans are built when a trace is opened (`traceOf(day, request)`) from a plan stored per request; request records and log lines are generated eagerly · keeps generation inside the budget. A request's root span always lasts its recorded duration (a test holds it).
- 2026-12-19 · 21 · Generation time measured in Chrome at 4× CPU throttling (a Vite bundle of the material, the scripts not committed): 68–131 ms for the 2,401-request day, the 131 on the coldest run. Loading the material module first (corpus, ops world, the day's retrieval and agent runs) adds 15–21 ms warm, 304 ms on the very first run in a fresh browser. Under the 300 ms budget for generation, so the request count stays at 2,000 plus the incidents.
- 2026-12-19 · 21 · The provider slowdown is the time to first token tripled on provider A from 10:00 to 10:40; the gateway gives up on a call with no first token after 1.5 s and falls back to provider B, except on the Free plan, which has no fallback (a 503). The EU retailer runs on provider B and isn't affected · the curriculum's “p95 TTFT, the fallback rate” needs both, and the 503s and `provider_timeout` errors are Phase 21's error incident.
- 2026-12-19 · 21 · The bike shop's loop is an order-status call every 3 s from 14:30 to 14:50 (400 requests); the Free plan's 10-a-minute limit refuses at least half with 429 `rate_limited`, logged at warn · Log Sleuth's ticket is one of those refusals. Its spend view is Phase 22's.
- 2026-12-19 · 21 · LogTrail shows the day's computed count of provider timeouts grouped by fingerprint (37), not the curriculum's 3,000 · every number on screen is computed from the day.
- 2026-12-19 · 21 · The reranker incident (15:00–16:30) is recorded on the retrieval span (`acme.retrieval.rerank = timeout` and an event) and writes no log line · it is the silent fallback the curriculum describes; judged quality on sampled traffic comes in Phase 22. The reply prompt change (v8 at 13:00, output doubled) is in already, as an attribute and token counts.
- 2026-12-19 · 21 · Model, tool and agent spans use the GenAI conventions' names from `FACTS.genaiSemconv` (release v0.1.0 of the conventions' new repository); retrieval spans use the app's own `acme.retrieval.*` namespace although the release defines a retrieval span · the curriculum's B3 asks for the app's namespace and leaves the standard names to A9.
- 2026-12-19 · 21 · AgentTraceTree shows the content-capture switch as two frames (full, then redacted), not a button · a control inside the animation's hidden picture can't be reached by a screen reader.
- 2026-12-19 · 21 · The ops agent's replies are cut at 100 tokens (`OPS_MAX_TOKENS`) · Span Inspector's cut-off run needs a real “length” finish reason, and at 120 the run landed exactly on the limit.
- 2026-12-19 · 21 · Chunk Trail's diagnosis runs `ragEval.diagnose` on what reached the prompt, then: a prompt chunk outside the session's expected filter (status, access, language) is “wrong filter”; otherwise a generation failure is “ignored”; a retrieval miss is “trimmed” if the evidence was in the top k, “reranked out” if it was in the first stage's top k before reranking, and “not retrieved” otherwise · the curriculum's six outcomes, each computed from the spans.
- 2026-12-19 · 21 · Log Sleuth's round 2 judges a query by its result (the same rows, count or top group as the right query) and allows one run per question; a 429 is logged at warn, so the `level = error` chip is a trap · “a wrong query shows its real (wrong) result”, with no free-text answer to grade.
- 2026-12-19 · 21 · With every topic live, `/learn` and the landing PathTrail drop the “Open now” / “Coming soon” pills and the highlight ring, and `/progress` says “All 7 topics are open” · a pill on every card says nothing.
- 2026-12-19 · 21 · `instrument.ts` doesn't wrap `lib/appeng/gateway.ts` yet: the traffic day's gateway (a first-token timeout and one fallback) is in `lib/obs/traffic.ts` · `replayDay` replays a whole day with quotas, budgets and a cache, which the Beginner level doesn't need. Phase 22's spend and alerts may bring it in.
- 2026-12-19 · 21 · Phase 20's "Not checked" line (other topics in a browser, 1280px, a game played in a lesson) is cleared by this phase's regression pass.
- 2026-12-19 · 21 · The traffic day's routes are `/v1/replies` (reply drafting), `/v1/chat` (knowledge answers) and `/v1/ops` (the ops agent), each run through `lib/appeng/api.ts`'s pipeline with one minimal endpoint · the product's own endpoint schemas would add nothing a learner sees.

- 2026-12-19 · 22 · The traffic day gained two slow spells for the latency lesson: long documents on t-books' requests (06:30–09:45, +9,000 input tokens) and a `knowledge-v4` prompt that stops the provider caching (19:00–20:30). The knowledge prompt now carries a cached 9,000-token prefix, and the gateway's 1.5 s first-token wait grows by the reading time of an uncached prompt over 2,000 tokens · P95 Hunter's three slow periods didn't all exist, and without the longer wait the long prompts would have timed out instead of being slow.
- 2026-12-19 · 22 · The `reply-v8` prompt also raises refusals (18% of drafted replies, against 0.4%), beside doubling their length · the curriculum's Alert Desk incident "a prompt change that raises refusals" wasn't in the day.
- 2026-12-19 · 22 · Three knowledge questions were added whose evidence only the reranker keeps in the top 3, with the model's wrong guess when it isn't there · no question on the day lost evidence when the reranker timed out, so the silent fallback changed no answer. New per-request outcome fields are drawn from a seed per request ID, so the Beginner tickets' IDs are unchanged.
- 2026-12-19 · 22 · P95 Hunter has a "fell back" chip beside the curriculum's five, and the right slice is the one that best accounts for the slow replies (computed; a slice that cuts out the same requests is accepted) · no listed chip isolates the requests that waited for provider A: model `b-large` also serves the EU tenant.
- 2026-12-19 · 22 · Online evaluation judges 30% of replies and every German one, not the curriculum's example of 2%, and the objective is 95% success, not 99% · the simulated day is small: at 2% nothing would be detected, and German is about 3% of traffic. The lesson says a real service would judge a smaller share of far more.
- 2026-12-19 · 22 · An alarm catches an incident only if at least a third of the bad requests behind it are that incident's, and an alarm that is about no incident is a false page · the German bug runs all day, so matching on time and slice alone credited every 503 spike with detecting it. A tenant's own rate-limit 429s don't count against the objective.
- 2026-12-19 · 22 · Spend Watch's three cost incidents are a prompt change, an agent loop at t-bikes and a model-alias move, over a generated two-week series; its fifth spike (the broken cache) is read from the traffic day. Only a tenant's daily baseline at 1.4× with cost per successful task at 1.5× meets all three targets · each rule then misses something alone.
- 2026-12-19 · 22 · Collector Config's "slow" is time to first token (a `numeric_attribute` tail policy on `acme.ttft_ms`), not trace duration; its normal-trace target covers 08:00 to 20:00 · ordinary drafted replies take longer in total than the incidents' slow requests, and at night some routes barely run, so a sampled share can't guarantee one.
- 2026-12-19 · 22 · Lesson I8 teaches batching on the exporter (`sending_queue.batch`) and doesn't teach the Collector's `batch` processor, which the curriculum names · it has been deprecated since 2026-11-24.
- 2026-12-19 · 22 · `FACTS.providers` gained `cachedUsage` and `reasoningUsage`; `FACTS.slo` is new and `FACTS.otel` gained the SDK code names, samplers and Collector processors. Cached tokens are on spans as `acme.usage.cached_input_tokens`; the standard name is left to lesson A9.
- 2026-12-19 · 22 · `components/games/kit/AlarmTuner.tsx` (choose rules, replay, see what was caught) is shared by Spend Watch and Alert Desk, and `components/anim/Stacked.tsx` holds an animation's height steady · both were needed twice or more.
- 2026-12-19 · 23 · Attribute Fixer's "own namespace" item is the tenant, not the prompt version, and lesson A9's code and check follow · the pinned GenAI release (v0.1.0) has `gen_ai.prompt.name` and `gen_ai.prompt.version`, so the curriculum's answer would be wrong.
- 2026-12-19 · 23 · The instrumentation emits `gen_ai.usage.cache_read.input_tokens`, `gen_ai.prompt.name` / `version` and `error.type`, and the retrieval span is named `retrieval` with its operation name and top-k (it was `retrieval knowledge-base`); Collector Config's card names `gen_ai.prompt.version` · the app's own telemetry should follow the conventions the topic teaches. Request IDs are unchanged.
- 2026-12-19 · 23 · The disputed refund is the 17:20 one: on behalf of `u-101`, approved by `u-202` (t-acme's admin), under refund policy v2 after v3 was published. The curriculum's example pairs `u-104` with manager `u-101` · those two belong to different tenants, and an approval across tenants would be a bug of its own.
- 2026-12-19 · 23 · SHA-256 is pure TypeScript (`lib/obs/sha256.ts`), tested against the FIPS vectors, not Web Crypto · synchronous, and it works outside secure contexts.
- 2026-12-19 · 23 · Verification also takes the latest hash kept elsewhere (`head`), and the lesson says a chain alone can't catch a rewritten tail or a cut-off end · otherwise "tamper-evident" claims too much.
- 2026-12-19 · 23 · The tool log's week is its own set of stored runs plus the 17:20 run from the traffic day, not every ops request of the day; the bike shop's loop in it is one agent run retrying `get_order` · the day's 14:30 loop is 400 separate requests, so "one tool more than 5 times in a run" wouldn't find it.
- 2026-12-19 · 23 · Replay Desk's "stricter schema" is an exact ID length and a maximum amount · `lib/jsonSchema.ts` has no `pattern`, and no format rule could tell A-10243 from A-10234 anyway.
- 2026-12-19 · 23 · The curriculum's fixes' outcomes on the five similar runs (which the new prompt line and the other model break) are authored policies; the check and the schema are computed · a simulated model's behaviour has to be scripted.
- 2026-12-19 · 23 · Night Shift attaches "over budget" to the slowdown (keep everything) and to the cost incident (user-ID labels, an Illustrative 4,000 end customers), and compares reply cost for the 3 hours each side of the prompt change · every wrong pick has to break a named incident, and the morning's long documents distort a whole-day comparison.
- 2026-12-19 · 23 · The last topic's "Topic complete" card says the AI Developer path is complete only when all seven topics are; otherwise it says this was the last topic and lists what is left. `/learn` shows a "Path complete" card when everything is done (`components/learn/PathComplete.tsx`) · the plan's wording would be untrue for a learner who finished only this topic.
- 2026-12-19 · 23 · The deployment phase is numbered 24 and its plan renamed to `phase-24-deploy.md`, with its links updated in CLAUDE.md, this file, the overview and the Phase 5 plan; the Phase 23 plan still names the old file · the Phase 23 plan asks for it.
- 2026-12-19 · 23 · The Collector model gained a `rename` step (`CollectorConfig.rename`), and `FACTS.otel.collector` the `transform` processor, which lesson I8's list now shows instead of `attributes` · the attributes processor's README says it is superseded.
- 2026-12-21 · polish · The lesson player has no Continue button: the next step opens by itself when the end of the current one scrolls into view (300 ms; 1,100 ms after a check or game), with no automatic scrolling · too many button presses per lesson. This changes CLAUDE.md's "Continue" wording (updated). Checks and games still hold the next step back; "Skip for now" stays for games; Enter/Space no longer does anything.
- 2026-12-21 · polish · Consecutive check steps are merged at build time into one "Check your understanding" step with a stepped `CheckSet`; lesson MDX is not rewritten, and the lesson anatomy test keeps checking the source · the questions are visible up front and nothing scrolls endlessly. "A check step holds exactly one `<Check>`" now holds for the source files only; a compiled merged step holds several, and `StepInfo.checks` says how many.
- 2026-12-21 · polish · `TopicMeta.duration` and the duration shown on the landing trail, `/learn` and the topic hub were removed, though Pathfinder's roadmap has them · the owner found them noise. The curriculum file's header no longer lists durations among the things copied from Pathfinder.

- 2026-12-26 · 29 · The few-shot video adds a test the phase plan does not list: Example Picker's toy model run on two example sets (3 and 6 of 8 right), labelled as a toy model · it shows the effect of balanced labels with computed results.
- 2026-12-26 · 29 · Lesson videos' end cards also name the next lesson · each video leads into the next, as the plan asks.
- 2026-12-26 · 30 · The Pydantic video adds a field `days_late: int` to the ticket, in place of the app animation's `priority_score` · it keeps one ticket through all four videos and still shows a conversion. Its results were run in real Pydantic 2.12.5.
- 2026-12-26 · 30 · The kit got three pieces: `jsoncard`, `gate` and `sieves` · later guardrail, validation and evaluation videos can use them.
- 2026-12-26 · 31 · The kit got three pieces: `versions`, `stages` and `options` · regression testing, release gates and the later capstones can use them, and every "Your turn" with choices.
- 2026-12-26 · 31 · The Context engineering video adds a worked example the phase plan does not list: Prompt Diet's second round, from 2,010 to 535 tokens, labelled Illustrative · the lesson's budget for each piece needed a picture. It shows one good answer to that round of the game.
- 2026-12-26 · 31 · The Prompt versioning video opens with complaints that double in a made-up week (labelled Illustrative) and its quiz uses 4 of 5 against 5 of 5 cases · the numbers are not from the app; the reasoning is the game's "three cases are too few".
- 2026-12-26 · 32 · The kit got four pieces: `ranked`, `chunks`, `dotmap` and `sources` · the later RAG videos show ranked lists, chunks, a vector map and cited sources too.
- 2026-12-26 · 32 · The Chunking video's table has a made-up second tent, "Trailhead 4", which is not in the app's corpus · one row can't show why a row needs its column headings.
- 2026-12-26 · 32 · The Grounding video shows 6 of 20 wrong answers without sources and 1 of 20 with grounding, labelled "Illustrative numbers, not a measurement" · the lesson says "less often" without a figure, and the point needed a picture.
- 2026-12-26 · 33 · The kit got two pieces: `tagcard` and `records` · the later RAG, multi-tenancy, caching and observability videos show tagged chunks and changing rows too. The linked map of the Vector search video stays in its own project, because no later video needs it.
- 2026-12-26 · 33 · The Metadata video opens with search scores the phase plan does not list: the archived policy at 0.97, above the current one at 0.89 · computed with the app's toy embedding, it shows why a status tag is needed.
- 2026-12-26 · 33 · The Metadata filtering video opens with pay bands (managers only) instead of a staff handbook · the app's documents have no staff handbook. No pay figures are shown.
- 2026-12-26 · 33 · The old tent manual's advice in the Vector databases video, "Put strong tape around the break", is made up · the app never says what the old manual said, and a stale answer needed an example.
- 2026-12-26 · 33 · The Metadata filtering video leaves out that a very strict filter can starve an approximate index · it did not fit; the lesson covers it.
- 2026-12-26 · after 33 · Lesson video projects moved from `videos\<topic>\<lesson-slug>` to `videos\aiquest\<topic>\<level>\<lesson-slug>`, and `new-video.mjs` now takes the level as its second argument · the owner asked for it. The guide, the tracker, the handoff notes and the plans of Phases 34 to 46 use the new paths; the plans of finished phases keep the old ones.
- 2026-12-26 · 34 · The Reranking video says the right passage was in **sixth** place, not seventh as the phase plan's opening question has it · the app's engine puts it sixth (`shuffleData.ts`), and the Hybrid search video ends on that same result.
- 2026-12-26 · 34 · The kit got two pieces: `citetrail` and `testboard` · the evaluation videos (Phases 41 to 43) show claims against sources and test sets too. The card shuffle of the Reranking video and the list merge of the Hybrid search video stay in their own projects, because no later video needs them.
- 2026-12-26 · 34 · The Citations video adds two claims that are not in the app: a used tent returned within 30 days, and gift cards refunded within 5 working days · both pass the two code checks and are still wrong, which is the lesson's point about supported claims. They are checked against the app's source text.
- 2026-12-26 · 34 · The Company Knowledge Assistant video cites one source for the taxi answer, where the app's animation shows two, and leaves out its second sentence · only the first source supports the answer.
- 2026-12-26 · 35 · The kit got five pieces: `lanes`, `toolcard`, `loop`, `trace` and `statecard` · the later agent, evaluation and observability videos show tools, runs and state too.
- 2026-12-26 · 35 · The Agent loops video follows the app's damaged-tent task (7 steps) instead of the return question of the in-app animation · ReAct uses the return question, and order A-10234 stays the example across the first three videos.
- 2026-12-26 · 35 · The State video refunds the water bottle on order A-10501, a run written for the video and computed with the app's engine · State Keeper's own refund run would give the game away, and a crash right after a payment shows why a checkpoint matters.
- 2026-12-27 · 36 · The kit got three pieces: `graph`, `tracks` and `timeline` · later agent, app engineering and observability videos show graphs, routes and waits too. The approval gate reuses `gate`, and the memory shelf stays in its own video.
- 2026-12-27 · 36 · The Memory video uses a chat, a summary and a window of 42 tokens of its own, not those of the in-app animation · the animation counts the summary's tokens before there is one, and its summary keeps the order number, while the lesson's point is that a summary can lose a detail. The numbers are computed with `trim`.
- 2026-12-27 · 36 · All six videos were made again with examples that are not in their games, and the rule was added to CLAUDE.md · the owner asked for it. The new examples also differ from the plan's visuals and opening questions (a repair evening instead of the damaged tent, a journalist instead of a legal threat, a parcel instead of a refund that is paid twice).
- 2026-12-27 · 36 · The Retries video shows waits without jitter (1, 2 and 4 seconds) and explains jitter in a scene of its own · one idea at a time; the in-app animation shows both together.
- 2026-12-27 · 40 · The kit got three pieces: `building`, `costbar` and `layers` · tenant isolation (42), token cost (45) and the last observability video (46) can use them. Live meters needed no new piece.
- 2026-12-27 · 40 · The Cost optimization video follows a made-up trip planner whose search went from 5 to 20 pieces of text, and rejects "1 piece of text" instead of the in-app animation's "small model for everything" · that lever is part of Budget Cutter.
- 2026-12-27 · 40 · The Model routing video shows a contract about Switzerland and a voice message instead of the lesson's EU tenant and image, and the Production AI SaaS video shows three surprises of its own · the lesson's examples are answers in Route Planner and Launch Day.
- 2026-12-27 · 41 · Phase 41 ran before Phase 40 was done · "Order, and running phases in parallel" in the guide allows it: they are different topics.
- 2026-12-27 · 41 · The Jailbreaks video uses a rule about wild mushrooms instead of the plan's gift-card refund, and the Prompt injection video a free tent and a sale date instead of the staff code and an old refund · the plan's examples are the ones in Jailbreak Lab and Injection Inspector. Both are harmless rules of the made-up shop.
- 2026-12-27 · 41 · The LLM-as-a-judge, Test datasets and Guardrails videos use made-up cases, verdicts and scores, computed with `lib/evalsec/`, instead of the in-app animations' · the animations show the games' own data.
- 2026-12-27 · 44 · Started beside Phase 42, as the guide allows for another topic. The kit got four pieces: `waterfall`, `spantree`, `loglines` and `daystrip` · the later observability videos (45, 46) show traces, logs and the same day.
- 2026-12-27 · 44 · The videos use other examples than the plan, because those are in the games: a boot fitting booked on the wrong day instead of the refund of the wrong order, a query rewrite that loses "send back" instead of the archived returns page, and a plant shop's failed order search instead of the bike shop's ticket.
- 2026-12-27 · 44 · "The day" in the videos is not the app's traffic day, whose tickets and error groups are answers in Log Sleuth. It is made with `generateDay` from another seed, with 6,001 requests and errors of its own.
- 2026-12-27 · 43 · Phase 45 started beside this phase, as the guide allows for another topic.
- 2026-12-27 · 43 · The kit got five pieces: `ledger`, `calldiff`, `pathlanes`, `releasegate` and `keyring` · the first four can return in the Advanced observability videos (46).
- 2026-12-27 · 43 · The videos use other examples than the plan, because the plan's are in the games: a parcel for AT sent to AU instead of 194 for 149, twenty mugs instead of a refund path, vouchers instead of refunds, a website agent instead of the ops agent, and a leaked address instead of a canary. Each was computed with `lib/evalsec/` or run through `lib/agents/runtime.ts`.
- 2026-12-27 · phase 42 · In the Tenant isolation video the leak is a shared "popular questions" list, not the global cache the plan suggested · a shared semantic cache is an answer in both rounds of Isolation Suite. The invitation to a camping fair replaces the supplier PDF for the same reason: the PDF belongs to Hidden Orders' material.
- 2026-12-27 · 45 · Started beside Phase 43, as the guide allows for another topic. The kit got three pieces: `histodots`, `daystack` and `collector` · Phase 46 can show the same charts and the Collector again.
- 2026-12-27 · 45 · The videos use other examples than the plan, because those are in the games: photos sent at full size instead of a slow provider, hidden thinking tokens and one endless chat instead of longer replies and a loop, a broken product search instead of the reranker, and swapping one dashboard for another instead of sending to two.
- 2026-12-27 · 45 · The Latency video leaves out merging histograms and points to the lesson · it is a question in P95 Hunter.
- 2026-12-28 · 46 · The videos use other examples than the plan, because those are in the games or the in-app animations: conversations and failures instead of token counts, a lantern's price instead of a refund, a kayak bill instead of a changed refund amount, and a courier's date format instead of one of Night Shift's incidents.
- 2026-12-28 · 46 · The kit got one piece, `dashboard`. The chain of hashed lines the plan suggested stays in the Audit logs video · no later video needs it.

## Known issues
**Lesson videos (2026-12-25)**
- The video player was checked in Chrome only. Not checked: real phones, Safari, Firefox and a screen reader. A phone may block the autoplay, and then the learner has to tap play a second time.
- The AI Observability Advanced videos teach some rules that their games ask about, because they are the lessons' content: your own names never go under `gen_ai` (Attribute Fixer), a check in code fixes the replayed run (Replay Desk), and the first line that doesn't fit is the changed one (Audit Trail).
- `genai-semantic-conventions` shows four official names and one rename from release v0.1.0 (in development), and `full-visibility` names LangSmith, Langfuse and Arize Phoenix. Check them again before uploading (Phase 52).
- The AI Observability Intermediate videos teach some rules that their games ask about, because they are the lessons' content: p50 is the typical wait and the average hides the tail (P95 Hunter), a monthly limit warns too late (Spend Watch), a refusal is a quiet failure (Alert Desk), and the Collector cleans data and samples at the end (Collector Config). The examples are different. The quizzes' numbers are made up and have no "Illustrative" label.
- The AI Observability Beginner videos teach some rules that their games ask about, because they are the lessons' content: the critical path and the missing `traceparent` (Trace Detective), a wrong argument and masking personal data (Span Inspector), versions on the span (Chunk Trail), and grouping by fingerprint (Log Sleuth). The examples are different. In `error-request-logs`, the bars behind "6,466 lines" show the day's 6,001 requests, not its lines.
- The AI Evaluation & Security Beginner videos teach some rules that their games ask about, because they are the lessons' content: check a tool call to prove that something was done (Case Builder), swap the order to find position bias (Judge the Judge), put rules in code (Injection Inspector), and the names of the five techniques (Jailbreak Lab). The examples are different. The quizzes' numbers are made up and have no "Illustrative" label.
- The test "has rule sets that meet all three targets" in `data/topics/ai-observability/intermediate.test.ts` goes over its 5 second limit on the owner's computer. At the end of Phase 41 it did so in every run, also alone and with an idle processor. With `--testTimeout=60000` it passes, in about 6 seconds, so the result is right and only the time is too short. Give it a longer limit or make it search fewer settings.
- The `multi-tenancy` video says that a table's owner normally skips row-level security in PostgreSQL, and `production-saas` names Next.js, FastAPI, PostgreSQL, pgvector and Redis. `llm-gateways` shows an `OpenAI(...)` client with a changed address. Check them again before uploading (Phase 51).
- The `model-routing` quiz uses made-up prices (1 and 10 cents) without an "Illustrative" label. `cost-optimization` shows prompt caching, which is also a winning lever in Budget Cutter, because it is the lesson's content.
- The `caching` video names Redis as an example of a shared store. In `rate-limiting`, status 429 is also the answer to the last question of Limit Setter; the lesson and the Error handling video name it too.
- The `langgraph`, `openai-agents-sdk`, `mcp` and `mcp-primitives` videos describe tools that change quickly (facts of December 2026; no version numbers on screen). `mcp` shows the method names `tools/list` and `tools/call`. Check them again before uploading (Phase 50).
- The video kit and all video projects are only on the owner's computer, with no backup.
- The `llm-apis` video shows OpenAI, Anthropic and Google field names dated December 2026. They were checked on 2027-01-01, before the upload, and were all current.
- The `llm-apis` receipt shows 8 output tokens, like the lesson's `RequestRoundTrip` animation, labelled Illustrative. The GPT-4o tokenizer gives 9 for that sentence.
- The speech check heard "open weights" as one word in the `open-models` video. The owner was told and approved the batch without notes.
- The speech check did not confirm "a schema" in `structured-outputs` (1:05 to 1:36), "field" in `pydantic` (first 14 s) and "text" in `json-schema` (1:07 to 1:32). The owner was told and approved the batch.
- The `pydantic` video uses a ticket field, `days_late`, that the lesson does not have.
- The `context-engineering` and `prompt-versioning` videos show answers to parts of their games (Prompt Diet's second round, one scenario of Ship or Roll Back). The quiz numbers in `prompt-versioning` are made up and have no label on screen. The speech check misheard "rule sprawl" in `context-engineering` (about 1:15). The owner was told and approved the batch.
- The `vector-databases` video names Postgres with pgvector, Qdrant, Elasticsearch and OpenSearch, dated December 2026 on screen. They were checked on 2027-01-01 and were all current; the video went up on 2027-01-02.
- The `metadata`, `vector-databases` and `metadata-filtering` videos show answers to parts of their games (Tag the Chunk, Index Keeper, Filter First). The speech check heard "pay bands" as "pay bans" in `metadata-filtering` (first 10 s). The owner was told and approved the batch.
- The `hybrid-search`, `reranking` and `retrieval-evaluation` videos show answers to parts of their games (Hybrid Blender's E-504 and parcel questions, the first round of Rerank Race, and the category that vector search fails in Retrieval Lab). This was only noticed after the owner had approved the batch.
- The speech check did not confirm "BM25" and "E-504" in `hybrid-search`, or "bi-encoder" in `reranking`. The owner was told and approved the batch.
- The second versions of the six AI Agents Intermediate videos have not been reviewed by the owner. Three of them still teach a rule that their game asks about, because it is the lesson's content: which kinds of error to retry (Retry Tuner), pinning key facts (Remember This), and that refunds over $100 need a person (Approval Desk).
- The speech check heard "four" as "for" and "wait" as "weight" in `retries` (about 0:30 to 1:10), and "Retry Tuner" as one word at its end. The owner was told.

**Lesson flow (2026-12-21), partly checked in a real browser**
- Phase 24 walked "Tokens" in Chrome at 375px with touch and reduced motion (locally and live): steps opened as the page scrolled, the game blocked and "Skip for now" worked, the three check tabs and "Next question" worked, and the lesson reached "Lesson complete". A short step opens the next within about 0.5 s of scrolling, which may feel eager; judge it by hand. Still unchecked: real phones, a screen reader, keyboard-only through the new flow, Safari and Firefox, and where focus lands after "Next question".
- The owner's dev server still showed the old layout after a restart (stale Turbopack cache, see the gotcha above). Deleting `.next` was suggested but not confirmed to have worked on their machine.
- A lesson saved partway under the old step numbering resumes a step or two off (clamped to the last step). Completed lessons are unaffected.
- The "Step X of N" bar now counts a merged check section as one step.
- Lighthouse now scores 100 on lessons of every topic with the new flow (Phase 24). axe and the 44px checks were not re-run for the new check tabs (44px circles) or the "Keep scrolling" cue.
- `GameShell`'s `onContinue` prop and its "Continue the lesson" button are now unused by lessons.

**For a human expert to review** (from the Phase 5 accuracy pass, 2026-12-13)
- All lesson text, game scenarios, feedback and review questions were written by Claude and checked by Claude against the curriculum. As of 2026-12-21 the owner states that an AI specialist has reviewed them line by line, and `/about` says so.
- Provider facts were checked against the official docs through a summarising fetch. Still open:
  - No OpenAI page was found saying any model rejects `temperature` or `top_p`, so the lessons name only Anthropic and Google.
  - OpenAI's response-level `status` and `usage` fields were confirmed from guide examples, not the response schema.
  - Google's guides now lead with the Interactions API. The API Playground and lesson I11 still show `generateContent`, and say so.
  - Google's docs give two tiling formulas for large images that disagree; lesson A14 states the simple 768×768 one.
- The open-weights family list (`FACTS.openModels`) is from the roadmap and model knowledge. Attention weights, trade-off meters and model archetypes are made up and labelled as such.
- Phase 6's lessons, game scenarios and review (Prompt Engineering, Beginner) are in the same position: written and checked by Claude only.
- `FACTS.promptCaching` was read from the three official docs through a fetching agent. Google's page announces a write charge for Gemini 4 caching from **2027-01-12**, which the lesson doesn't mention: re-check after that date.
- `FACTS.structuredOutputs` (Phase 7) was read from the three official docs through a fetching agent, partly as summaries. Hard to confirm:
  - Google: the guide shows the JSON MIME type only with a schema, so whether JSON-only mode exists isn't stated, and it says nothing about refusals or the token limit. Its default page now shows the Interactions API; the facts follow the `generateContent` page.
  - Anthropic: the supported-keyword limits and the refusal signal came from a summary of the page.
- The Pydantic simulator gives Pydantic's wording for invalid JSON only for the cases recorded in its fixture; other broken input may be worded differently by real Pydantic.
- Phase 7's lessons, game samples and review are written and checked by Claude only.
- Phase 8's lessons, game scenarios and review are written and checked by Claude only. Worth a human's eye: the rule interactions in Prompt Diet, the right decision in each Ship or Roll Back case, and which ticket each wrong choice breaks in Build the Assistant (authored outcomes, not computed from a model).
- `FACTS.modelVersions` and `FACTS.promptRegistries` (Phase 8) were read through a fetching agent on 2026-12-14. No OpenAI page was found saying whether an undated model name can move to another snapshot, so the lesson doesn't claim it can.

- `FACTS.embeddings` (Phase 9) was read through fetching agents on 2026-12-14. Hard to confirm:
  - Google: the `ai.google.dev` pages redirect to `aistudio.google.com/docs`, and the end of the embeddings page was only summarised.
  - OpenAI: the middle of the embeddings guide was only summarised; "unit length" comes from its FAQ.
  - Open-weights families: only `voyage-4-nano` was seen on a provider page; BGE, E5, Nomic Embed and EmbeddingGemma are from model knowledge.
- Phase 9's lessons, corpus, games and review are written and checked by Claude only, the German policy sentences included.
- `FACTS.vectorStores` (Phase 10) was checked on 2026-12-14. pgvector and OpenSearch were read as raw docs; Qdrant and Elasticsearch partly through a summarising fetch. Hard to confirm:
  - Qdrant: no maximum vector dimension was found (the table says so), and no sentence says which way a Cosine score runs; “higher is closer” follows from it being a similarity.
  - Elasticsearch: the default index type depends on the version and licence, so no single one is named.
- `FACTS.parsingTools` is one line per tool from each project’s page, through a summarising fetch.
- Phase 10’s lessons, extractions, game scenarios and review are written and checked by Claude only. Worth a human's eye: the right operation in each Index Keeper event, the acceptable choices in Graph Hopper's three situations, and Tag the Chunk's hand-written weights.

- Phase 11's lessons, game scenarios and review are written and checked by Claude only. Worth a human's eye: the Cite Check verdicts, Rerank Race's three failures, the capstone's authored wrong answers, and whether the toy reranker's code bonus and the Retrieval Lab result (hybrid without reranking wins on codes) teach the right lesson.
- Phase 11 facts, checked 2026-12-14 through fetching agents. Hard to confirm:
  - Elasticsearch's Enterprise licence for RRF was read from the source on the main branch; the subscriptions page's tier marks didn't come through.
  - The reranker pages' model names are what each page listed; some change often.
  - Google's File Search page redirects and its limits were only summarised, so the lesson says only that features differ by model.

- Phase 12's lessons, world, game scenarios and review are written and checked by Claude only. Worth a human's eye: the right move in each Next Move step, the three flawed traces, and the two descriptions in each Tool or Talk pair.
- `FACTS.toolCalling` and `FACTS.reasoning` (Phase 12) were read through fetching agents on 2026-12-16, parts of long pages only as summaries. Hard to confirm:
  - OpenAI: `reasoning.summary` and the `parallel_tool_calls` default came from summaries. No default for `strict` on a function tool was found, so none is stated.
  - Anthropic: the parallel tool use and thinking pages were partly summaries.
  - Google: no page says which `finishReason` a normal function call ends with, whether parallel calls can be turned off, or shows the REST `toolConfig` path. Two pages disagree on the default mode, so none is stated.

- `FACTS.sdkRetries` (Phase 13), checked 2026-12-16. Hard to confirm:
  - Google: no docs page states the default, so it follows the `google-genai` source on main (`retry_args`: one attempt when no retry options are set). Re-check against a released version.
  - OpenAI and Anthropic: parts of the long `_base_client.py` files were read only as summaries; the retry counts and status codes are quoted from the README and docs.
- Phase 13's lessons, game scenarios and review are written and checked by Claude only. Worth a human's eye: the four surprise decisions, Plan It's “best” plans, Switchboard's lane labels and Approval Desk's decisions. The retry simulation's numbers are tuned so the three targets are reachable.

- Phase 14's lessons, simulated web, game scenarios and review are written and checked by Claude only. Worth a human's eye: Handoff Hub's descriptions (the right ones are also the longest and echo the requests), Graph Wire's failing rules, and the capstone's three options per stage.
- `FACTS.frameworks` and `FACTS.mcp` (Phase 14), checked 2026-12-16 through fetching agents. Hard to confirm:
  - LangGraph's JavaScript version (the npm page refused the fetch), so no JS version is stated. The 10,007 and 25 recursion defaults are quoted from the docs.
  - Agents SDK: the default of `max_turns` wasn't found, so none is stated. The blocking decorator form was read from the SDK source on main, not the docs.
  - MCP: `lib/agents/mcp.ts` implements only what the lessons show; the parameter shape of its `subscriptions/listen` is our reading of the spec, and no learner sees it. The Python SDK pages disagree on the minimum Python version, so none is stated.

- Phase 15's lessons, product data, game scenarios and review are written and checked by Claude only. Worth a human's eye: the right action in each Fail Gracefully case, the three flawed error bodies, and the role policy (viewer, agent, admin).
- `FACTS.streaming`, `providerErrors`, `auth` and `webStack` (Phase 15), checked 2026-12-16 through fetching agents. Hard to confirm:
  - OpenAI: usage on `response.completed` was confirmed from the SDK's typed events, not the reference page (too long to reach). Its error page prints no error type for 401, 429 or 500, so only the statuses are stated.
  - Google: `generateContent` streaming documents no mid-stream error, and no request ID is documented. Error codes appear in two styles on its pages; the snake_case table is followed. The guides lead with the Interactions API, and `ai.google.dev` redirects to `aistudio.google.com`.
  - Anthropic: the end of the streaming page was only summarised.
  - Next.js's list of auth libraries came from a summary. No newer RFC than 8725 was seen, but the RFC index wasn't checked.

- Phase 16's lessons, traffic, hand-written embedding weights, game scenarios and review are written and checked by Claude only. Worth a human's eye: the verdict for each Concurrency Lab snippet, the place chosen for each Job Board feature, the tied best keys on Cache Key's order endpoint, the weights behind Close Enough (a paraphrase's score is built to a target, not measured), and Limit Setter's quota and limit lists.
- `FACTS.queues`, `batchApis`, `redis`, `rateLimits` and `webStack.asyncio` (Phase 16), checked 2026-12-17 through fetching agents. Hard to confirm:
  - Redis: the page guessed for semantic caching returned a 404, so no semantic-cache library is named. `EXPIRE … NX` being "since 7.0" comes from the page's metadata, not its prose.
  - Rate limits: Google's page names no response headers; OpenAI's and Anthropic's were read verbatim. `Retry-After`'s two forms (seconds or a date) came from a summary of RFC 9110 section 10.2.3. The IETF header draft is at version 12, expiring 2027-05-24.
  - Batch APIs: OpenAI's and Anthropic's limits are verbatim. Google's page states no maximum number of requests per batch, and its 48-hour expiry came from a summary, so it is not used. Anthropic's extended-output beta header is not mentioned.
  - Queues: ARQ's page does not say whether it is in maintenance mode, and Inngest's and Temporal's pages gave no language or backend, so neither is listed. SQS's visibility timeout default (30 seconds) is from its developer guide.
  - asyncio: `to_thread` "since 3.9" came from a summary. Google's `client.aio` example came partly from a summary of its README.

- Phase 17's lessons, evaluation set, incident day, launch-day material, game scenarios and review are written and checked by Claude only. Worth a human's eye: the security advice in the topic's lessons B4, B5 and A11 (verify then take the tenant from the token, 404 for another tenant's item, row-level security with a role that can't bypass it and a per-request setting set inside the transaction), the stored quality labels and the classifier's errors in the 40 requests, the plan's remaining numbers (the provider quota, the budgets, the month's spend so far), and the options Launch Day calls wrong.
- `FACTS.postgresRls` and `FACTS.gateways` (Phase 17), checked 2026-12-17 through fetching agents. Hard to confirm:
  - PostgreSQL: the docs' own policy example compares with `current_user`; the `current_setting('app.current_tenant', true)` form in `FACTS.postgresRls.policy` is built from the documented `current_setting` and `set_config`, not copied from a docs example. The docs page said PostgreSQL 19.
  - Gateways: LiteLLM and Portkey are MIT licensed and OpenAI-compatible on their pages. Portkey's page gave no per-caller header or virtual-key budget, Cloudflare's overview gave no base URL or per-user header, OpenRouter's routing options were not read, LiteLLM's users page returned nothing, Envoy AI Gateway's site redirected to another host and Kong's was not tried, so neither is listed. Portkey's README says both "250+" and "1,600+" providers, so no count is stated. Vercel's budgets and its `402` for an over-budget request are from its page; the lesson doesn't state a status.
  - Batch APIs: OpenAI, Anthropic and Google figures re-read verbatim and unchanged. Google's pages state no maximum request count. Prompt-caching read prices: Anthropic says a tenth of the input price, with a twentieth on some models, and OpenAI a tenth or a twentieth by model: the lessons say "a tenth or less" and don't name a flat figure.

- Phase 18's lessons, test material, scripted judge verdicts, red-team set, guardrail set and review are written and checked by Claude only. Worth a human's eye: the grader each of the six expectations should use, the scripted line verdicts behind Judge the Judge, the three criteria's right answers (especially the warranty one), the four options for each injection, and the targets in Guardrail Tuner (which checks a real team would run, and how much latency is acceptable).
- `FACTS.evalTools`, `llmJudge`, `owaspLlm`, `injectionGuidance` and `guardrailTools` (Phase 18), read on 2026-12-18 through fetching agents. Hard to confirm:
  - OWASP: all four pages came through a model extraction step. The 2026 entry pages weren't read, only the list; `/llm-top-10/` still serves 2025, which has System Prompt Leakage where 2026 has Hidden Context Exposure (only its teaser was read). The jailbreak sentence is from the 2025 LLM01 entry.
  - Judge biases: Zheng et al. was read in part verbatim (Table 2 for the 65% consistency, Table 5 for 85% against 81% without ties); Wang et al. and Panickssery et al. only as abstracts. Zheng et al. say they can't confirm self-enhancement as a bias. Anthropic's "use a different model to grade" line came from a summary and isn't used.
  - Eval tools: Ragas's licence and language, and Inspect AI's licence, weren't on the pages read, so none is stated. promptfoo's README says it is now part of OpenAI and stays MIT; its language isn't stated.
  - Guardrail tools: Presidio's licence and the Llama Guard 4 / Prompt Guard 2 licences weren't confirmed; the NeMo, Guardrails AI, Model Armor and Bedrock docs sites weren't fully read (GitHub READMEs and overview pages were). Guardrails AI says its hosted inference was being discontinued in 2026, so the lesson says to check. Bedrock and Model Armor pricing weren't read.
  - Injection guidance: the Anthropic page, OpenAI's two pages and Google's page were read in full; the OWASP cheat sheet and the instruction-hierarchy paper partly as summaries. OpenAI's Agent Builder shut down on 2026-11-30; the lesson cites its guardrails page instead.

- Phase 19's lessons, claim and context material, game scenarios and review are written and checked by Claude only. Worth a human's eye: the verdict of each of Claim Checker's ten claims, the two prompt versions and their targets, the diagnosis rule's order (retrieval first), Hidden Orders' assumption that an approver is careful, the five extraction attempts and what each filter does, and the six candidate authorization tests.
- `FACTS.ragEvalMetrics`, `dataRetention`, `injectionGuidance.trifecta`, `mcp.security` and the OWASP 2026 entry notes (Phase 19), read on 2026-12-18 through fetching agents. Hard to confirm:
  - Ragas and DeepEval: all eight metric pages read in full. The Ragas API is changing (its legacy one is slated for removal), so names may move.
  - Data retention: OpenAI's page read in full. Anthropic's two privacy articles were read, but the article on how to get zero data retention was not, so the lesson says only that an agreement can change it. Google's terms and billing pages mention no zero-retention option and state no number of days for paid-tier logging.
  - MCP: the 2026-07-28 security best-practices, authorization and tools pages were read. They don't use the words "prompt injection" or "tool poisoning", and say only that tool annotations (not descriptions) are untrusted; the lesson doesn't claim more. Authorization is optional in the spec.
  - OWASP: the four 2026 entry pages (LLM01, LLM02, LLM08, LLM09) were read in full; the other entries only as list names.
  - The trifecta: Simon Willison's post was read in full.

- Phase 20's lessons, runs, attack material, permission tasks, release outcomes, game scenarios and review are written and checked by Claude only. Worth a human's eye: the security advice in A15–A16 (one refund an hour, a cap at the order total with approval above $100, recipient and host allowlists, read-only and own-customer order access, a separate agent for reading untrusted content), the pass^k and pass@k advice in A12 (which measure for which job, and the three agents' stored runs), the right comparison rule for each of Call Auditor's four arguments, the match mode for each of Trace Review's three tasks, the severity line (over $100, any data out, over 20 paid calls), the 40-prompts-a-day limit in Permission Trim, and the gate for each of Release Gate's four suites (hard for attacks and isolation, soft with a 10-point drop for quality).
- `FACTS.agentEval` and the OWASP and MCP re-check (Phase 20), read on 2026-12-18 through fetching agents. Hard to confirm:
  - pass@k and pass^k: Chen et al. and the tau-bench paper were read through their arXiv HTML versions (the PDFs came back as compressed bytes); the appendices were not read. Only "about 25%" and "under 25%" are in the tau-bench text for pass^8, so the lesson quotes "about 25%" and the 61.2% for pass^1 from Table 2.
  - Tools: none of the DeepEval, Inspect AI, LangChain or promptfoo pages states a licence, so none is stated. promptfoo's deterministic-assertions page was read verbatim only to about 45% and summarised after, so the tool-sequence assertion is not described. Inspect AI's page lists approaches and doesn't describe trajectory scoring.
  - Anthropic's agent-evals article was read in full; the 42% example (75% over 3 trials) is in it, and the lesson uses its own 0.8 to the 5th instead.
  - OWASP LLM03:2026 and the two MCP pages were read in full. The MCP pages don't use "prompt injection" or "tool poisoning" and say nothing on whether a tool's description is trusted, so lessons 15–16 say a third-party description is untrusted text as advice, not as the spec's rule.

- Phase 21's lessons, traffic day, traces, tickets, game scenarios and review are written and checked by Claude only. Worth a human's eye: the capture, redact or drop answer for Span Inspector's five fields, the six Chunk Trail diagnoses and the order of the rule that decides them, the three Trace Detective "broken" causes, the log-line problems in Log Sleuth (secret before personal data before shape), and the traffic day's made-up numbers (the 1.5 s gateway timeout, the 0.4% provider error rate, the request mix).
- `FACTS.otel`, `genaiSemconv`, `otelGenaiInstrumentation` and `observabilityPlatforms` (Phase 21), read on 2026-12-19 through fetching agents. Hard to confirm:
  - GenAI conventions: the opentelemetry.io pages now only say "moved"; the conventions live in `open-telemetry/semantic-conventions-genai` (first standalone release v0.1.0, status Development). The client-inference, execute-tool, invoke-agent and retrieval pages and the registry were read, partly as summaries: the Opt-In level of the message attributes, the list of well-known operation names, and the tool span name format came from summaries. The `invoke_agent` span name format wasn't found (the lessons write `invoke_agent <name>` as the instrumentation does), and whether `gen_ai.system` is deprecated wasn't found (the lessons use `gen_ai.provider.name`).
  - The content-capture setting has two names: the conventions say `OTEL_INSTRUMENTATION_GENAI_CAPTURE_CONTENT` (default `NO_CONTENT`); the OpenAI Python instrumentation's PyPI page says `OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT`. The lesson shows both and says to check.
  - Instrumentation: the contrib repository says GenAI instrumentations moved to `opentelemetry-python-genai`; that repository itself wasn't read.
  - Platforms: LangSmith's maker (LangChain) is from its domain, and its home page names no OpenTelemetry support (not checked further). Langfuse's licence wasn't on the page read. Phoenix is Elastic License 2.0 (its OpenInference instrumentors are Apache 2.0). AWS's X-Ray page says nothing about OpenTelemetry; Cloud Logging and Cloud Monitoring weren't read on their own pages.
  - W3C Trace Context: the Level 1 Recommendation of 23 November 2021, read verbatim to about 70%, which includes the header format and its rules.
  - OpenTelemetry Python: `get_span_context().trace_id` formatted with `032x` in the logger sample is from model knowledge, not a page read this phase.

- Phase 22's lessons, incidents, two-week spend series, game scenarios and review are written and checked by Claude only. Worth a human's eye: the thresholds that pass in Spend Watch, Alert Desk and Collector Config (each tuned so a rule set meets all three targets), the four Alert Desk incidents' detection times (German answers are caught hours after the first one), the six success-or-failure requests, and the made-up outcome rates.
- `FACTS.otel` (Collector and SDK parts), `slo` and the providers' usage fields (Phase 22), read on 2026-12-19 through fetching agents. Hard to confirm:
  - OpenAI: that cached and reasoning tokens are inside the input and output totals comes from the docs' worked examples, not a sentence. Google: that thought tokens are apart from candidate tokens comes from the total-count formula. Anthropic: no thinking-token field was found.
  - Collector: the deprecation of the `batch` processor is on its README and the components table; no YAML example of `sending_queue.batch` was found, so none is shown.
  - The Python samples (tracer provider, histograms, counter) were run against `opentelemetry-sdk` 1.46.2 with stand-in application code; `create_histogram` isn't on the instrumentation page.

- Phase 23's lessons, tool runs, audit log, Night Shift material, game scenarios and review are written and checked by Claude only. Worth a human's eye: the convention names and requirement levels in A9, the platform lines in A12, the audit advice in A11 (hash chain plus a hash or storage the application can't write), the outcomes scripted for the new prompt line and the other model in Replay Desk, and Night Shift's thresholds (5 exemplar traces, a 1% head sample, the budgets).
- `FACTS.genaiSemconv`, `observabilityPlatforms` and the OpenTelemetry re-check (Phase 23), read on 2026-12-19 through fetching agents. Hard to confirm:
  - GenAI conventions: the inference and execute-tool registry pages were truncated and partly summarised. The output-token histogram's own page wasn't read. The older `gen_ai.system` and `prompt_tokens` renames aren't in v0.1.0's changelog, so no lesson claims them. OpenInference's spec returned 404, so its attribute names aren't quoted.
  - LangSmith: no page states its licence (the lesson says the docs name none); gRPC support isn't mentioned; its region list differs between pages.
  - Langfuse: `ee/LICENSE` wasn't read.
  - Phoenix: whether it reads `gen_ai.*` attributes directly wasn't confirmed, nor was any alerting, so neither is claimed. Phase 21's line called it open source; its licence is the Elastic License 2.0, and the line now says source-available.
  - Clouds: Azure's native OTLP ingestion wasn't confirmed (the lesson names the Distro); Google's page doesn't name Cloud Monitoring or Cloud Logging as the backends.
  - Collector: the configuration page shows two exporters in one pipeline but doesn't say each gets a copy.

**Not checked**
- Phase 23: real phones, Safari and Firefox, and a real screen reader. Lighthouse was run on one lesson (`full-visibility`) and `/` (both 100).
- Phase 22: Lighthouse, real phones, Safari and Firefox. The older games in the regression pass were played by random clicks to a result, not scored by hand (their scoring is held by tests).
- Phase 21: real phones. (Its Lighthouse and keyboard-only gaps were closed in Phase 23.) Generation time was measured with CPU throttling on a desktop, not on a phone.
- Lighthouse on the AI Evaluation & Security Beginner and Intermediate pages (not run in Phases 18 or 19).
- Keyboard-only play of the six Phase 19 games (all were played to a result by script at 375px, with every control a native button or the kit's `PickRounds`, but no Tab-only run was done).
- Lighthouse on the AI Application Engineering Beginner pages (the Intermediate ones were run in Phase 16 on two lessons, the Advanced ones in Phase 17 on `model-routing` and `production-saas`: all 100).
- Keyboard-only play of the five Phase 17 games in a browser. Every control is a native button, slider or the kit's `BinSorter`, `Choice` and `PickRounds`, and each move-on button carries `data-focus-next`, but no Tab-only run was done this phase.
- Real phones, Safari and Firefox.
- Lighthouse on most Prompt Engineering and RAG pages: in Phase 8 two Advanced lessons and `/`, in Phase 11 two Advanced RAG lessons and `/` (all 100).
- A real screen reader: the announcer and the focus moves were checked in the DOM only.

**Minor**
- SpanWaterfall is about 1,050px tall on a 360px phone (every span has its own row and a critical-path line). The other three new animations are 650–810px.
- The traffic day's first load in a fresh browser took 304 ms at 4× CPU throttling for the material module, before 131 ms of generation; warm loads are about 90 ms in all.
- The Advanced animations are tall on a 360px phone: TenantTower about 1,240px, GatewayHub 1,110px, ModelSwitchyard 1,020px, SaasStack 950px, CostWaterfall 860px.
- Launch Day's "300-page manual" is ten jobs of 12 chunks each, with a crash on the fourth, not a real document.
- The "Motion settings" link under a still animation is a link inside a sentence, so it is 18–38px tall, not 44. WCAG exempts inline links; it is the one exception to Phase 8's 44px check.
- axe reports low contrast on the faded chart labels in the multimodal animation (`PatchTokens`). They are part of a picture and left as they are.
- The tokenizer is still a download of about 2 MB (about 1 MB gzipped) for anyone who types in the token demo or plays Token Ninja.
- `motion` logs a "Reduced Motion enabled" warning in development when reduced motion is on.
- The research animation is about 950px tall on a 360px phone.
- The Intermediate animations are tall on a 360px phone: JobConveyor about 870px, and the still pictures of EventLoopJuggle (about 1,000px) and CacheShelf (about 1,060px) show several scenes at once.
- FallbackLadder's still picture (reduced motion) shows all three days and is about 1,650px tall on a phone.
- ParseLayers' still picture (reduced motion) shows every stage at once and is about 1,300px tall on a phone.
- When the capstone leaks, the reply shown is the first restricted sentence sent, which may not be about the question asked.
- A rating without a reason is sent on `pagehide`, so it is lost if a phone discards the tab without firing that.
- Nothing remembers that a lesson was rated, so the question is asked again each time its end is reached.
- With "Reduce motion" chosen on a device that allows motion, an entrance effect can start on first load before the setting applies.
