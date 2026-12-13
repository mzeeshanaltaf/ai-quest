# Phase 12: AI Agents, topic setup & Beginner level

**Goal:** open the fourth topic. Make the app run with **four live topics**, add the AI Agents manifest (all 16 lessons' metadata), build the shared **Acme ops world** (orders, stock, tickets, tools, tasks) and the core of the **agent engine**, and build the **5 Beginner lessons**, each with its explanation, animation and game, plus the Beginner review.

## Read first
- [CLAUDE.md](../../CLAUDE.md), especially the Contracts and the Hydration rule.
- [status.md](../../status.md): the Phase 2 "how to add a lesson / animation / game" checklists, the Phase 6–11 handoff notes (multi-topic engine, `BinSorter`, `Choice`, `data/scenarios/acme.ts`, `lib/jsonSchema.ts`, the `lib/rag/` API), and the **quality bar for each new topic** in the Phase 5 notes.
- [docs/curriculum/ai-agents.md](../curriculum/ai-agents.md): "Topic hub copy", "Lesson map", "The running example", "The agent engine", "General game rules" and the whole **Beginner** section.
- One complete RAG lesson with its animation and game, to match structure and tone (Phase 11's capstone is a good one).
- `components/games/api-playground/` and `components/lesson/ProviderFields.tsx`: the pattern for per-provider field names, which B2's `ToolCallFields` follows.
- `lib/jsonSchema.ts` (Phase 7), and `lib/rag/pipeline.ts` with its search functions (Phase 11), which `search_help` calls.
- Pathfinder: `data\roadmap.ts`, phase `dev-agent-hq` (about lines 610–677), to check names and bites.

## Scope
**In scope:** the four-topic groundwork, the AI Agents manifest, the world, tools and task bank, the `lib/agents/` core modules, `FACTS.toolCalling` and `FACTS.reasoning`, and Beginner content, animations, games and review.

**Out of scope:** Intermediate and Advanced content; the `lib/agents/` modules for plans, memory, workflows, routing, retries, approvals, graphs, handoffs, MCP and the research pipeline (Phases 13–14); the simulated web (Phase 14); the topic's full quality pass (Phase 14); deployment.

## Tasks
1. **Make the app run with four live topics**
   - `data/topics/ai-agents.ts`: `LessonMeta` for all 16 lessons from the curriculum's lesson map. Only the Beginner lessons get `available: true`.
   - Register it in `TOPIC_LESSONS`, add its loaders and `REVIEWS` entry, set `status: "live"` and `lessonCount: 16` in `data/curriculum.ts`, and add the 16 GameIds to `data/games.ts`.
   - Walk every screen that lists topics with four live topics: `/learn`, the earlier hubs (RAG's "Topic complete" card now has a live "Up next"), `/progress` and export → reset → import, the header badge, the landing Continue card, the arcade, `sitemap.xml`, share cards and the `Course` JSON-LD. This is a check; fix anything that assumed three.
   - Landing copy that names the live topics (FAQ, PathTrail).
   - `topics.test.ts`: add `ai-agents` with level sizes `[5, 6, 5]`. Check that nothing assumes equal level sizes across topics.
2. **World, tools and tasks** (`data/topics/ai-agents/`), as the curriculum's tables describe:
   - `world.ts`: the fixed "today", orders, stock, about 20 tickets, an empty refunds ledger, outbox and memory slots. All fictional; customers are IDs. Acme's rules read from `data/scenarios/acme.ts`.
   - `tools.ts`: every tool in the curriculum's list except `web_search` and `fetch_page` (Phase 14), each with a description, a JSON Schema in the subset `lib/jsonSchema.ts` supports, a risk level and a pure implementation over a copy of the world. `search_help` runs the RAG engine over the RAG corpus.
   - `tasks.ts`: the Beginner tasks with their scripted policies and expected outcomes. Fix the policy format (a decision table over state and the last observation) and document it at the top of the file.
   - Tests: day counts come from the fixed "today"; every tool's schema is accepted by the validator; every authored expected outcome equals the computed one; no tool mutates the shared world.
3. **Agent engine core** in `lib/agents/`: `types.ts`, `tools.ts` (validate, run, errors as results), `runtime.ts` (loop, max steps, token budget, repeated-call guard, stop reasons), `state.ts` (reducer, checkpoint and resume), `tokens.ts` (the "about 4 characters per token" rule from `data/facts.ts`). Pure functions with tests, including: a stuck policy is stopped by each stop rule; resuming from any checkpoint gives the same trace as an uninterrupted run; an invalid argument comes back as an error result, not an exception.
4. **Facts:** `FACTS.toolCalling` and `FACTS.reasoning` for OpenAI, Anthropic and Google, verified against each provider's official docs, with `asOf` and docs URLs. Where a doc can't be found or two disagree, say so in Known issues instead of guessing. A `components/lesson/ToolCallFields.tsx` shows the per-provider field names, in the style of `ProviderFields`.
5. **Content:** 5 MDX lessons in `content/ai-agents/beginner/`: `01-tool-calling`, `02-function-calling`, `03-agent-loops`, `04-react`, `05-state`. Follow the curriculum's explanation, points to cover, checks and key terms. Refreshers link to the earlier topics' lessons in one line.
6. **Animations:** `ToolHandshake`, `CallRoundTrip`, `LoopOrbit`, `ThinkActObserve`, `StateLedger`. Tool results, dates, step counts and token estimates they show come from the engine and the world. Thought / Action / Observation rows carry an icon and a label.
7. **Games**
   - `tool-or-talk`: chosen tools really run on the world; round 2's simulated choices are labelled.
   - `call-builder`: verdicts computed by `lib/agents/tools.ts`; the round 2 order reuses the `order` question logic.
   - `loop-runner`: runs computed by `runtime.ts`; tests that at least one setting handles all 5 tasks.
   - `next-move`: each pick runs for real; the trace continues from the right move.
   - `state-keeper`: updates computed by the state reducer.
   - Every run, verdict and stop reason a learner sees is computed; tests assert the authored expectations match. Policy choices carry the "Simulated model" label.
8. **Review:** `data/topics/ai-agents/reviews/beginner.ts`, 10 questions as the curriculum describes.

## Acceptance criteria
- `/learn` shows AI Agents as live. Its hub shows the 5 Beginner lessons available, the other 11 as "Coming in a later update", and "On Pathfinder: Agent HQ ↗".
- All 5 Beginner lessons can be completed on desktop and at 375px, each with its explanation, animation and playable game. Every game reaches its result screen, the best score persists, and Play again works.
- Every tool result, verdict, step count and stop reason a learner sees in an AI Agents game is computed, and the tests prove the authored expectations match. Scripted choices and token estimates carry their labels.
- The world and task data are not in the bundle of a lesson page until its animation or game loads (check the build output).
- Nothing in the topic reads the real clock.
- The Beginner review works and its best score shows on the hub.
- With progress in all four topics: `/progress`, `/learn`, the header badge and the landing Continue card agree, and export → reset → import restores everything.
- Regression: one lesson each from LLM Fundamentals, Prompt Engineering and RAG, and the RAG game that calls the search used by `search_help`. No hydration warnings. Lesson text is in the server HTML.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. In the handoff notes, record:
- the world's shape, the fixed "today", the policy format, and what Phases 13–14 still have to add (memory slots in use, the simulated web),
- the `lib/agents/` API so far,
- the `FACTS.toolCalling` and `FACTS.reasoning` values that were hard to confirm, in Known issues,
- Beginner inventory: slug, animation, GameId, max.
