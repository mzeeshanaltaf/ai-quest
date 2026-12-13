# Phase 14: AI Agents, Advanced level & topic finish

**Goal:** all **5 Advanced lessons** (LangGraph, OpenAI Agents SDK, MCP, MCP primitives), ending in the **AI Research Agent** capstone, plus the Advanced review. That completes AI Agents. Then run the **quality bar for a new topic** over the whole topic.

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): the Phase 12 and 13 handoff notes, and the **quality bar for each new topic** in the Phase 5 notes.
- [docs/curriculum/ai-agents.md](../curriculum/ai-agents.md): "The running example" (the simulated web), "The agent engine", "General game rules", the whole **Advanced** section and the `data/facts.ts` additions.
- `components/games/knowledge-builder/` (the RAG capstone game, the model for `research-builder`), `components/games/cite-check/` (citation checks the report reuses) and `components/learn/TopicComplete.tsx`.
- `lib/rag/bm25.ts` and `lib/rag/pipeline.ts`, which the research pipeline's workers call.

## Scope
**In scope:** the remaining engine modules, the simulated web, Advanced content, animations, games and review; the topic-complete experience; the quality pass for the whole topic; README and `CONTENT_UPDATED`.

**Out of scope:** the next topic (AI Application Engineering), deployment (Phase X), engine redesigns, running real LangGraph, Agents SDK or MCP code in the browser.

## Tasks
1. **Facts:** `FACTS.frameworks` (`langgraph`, `openaiAgentsSdk`, `others`) and `FACTS.mcp`, verified against official docs and the current MCP specification, with `asOf` and docs URLs. Framework APIs change often: check every class, function and method name a lesson shows. Unconfirmed items go in Known issues.
2. **Simulated web** (`data/topics/ai-agents/web.ts`): about 10 fictional pages on `.example` domains, as the curriculum lists, with dates; the `web_search` and `fetch_page` tools (the timeout on first fetch comes from a fixed schedule).
3. **Engine** (`lib/agents/`, pure, tested):
   - `graph.ts`: nodes, edges, conditional edges, reducers, a checkpoint after each node, interrupt and resume, a recursion limit. Tests that each Graph Wire graph has a wiring that passes all 3 inputs, and that a graph without the approval edge fails.
   - `handoffs.ts`: agents with descriptions, tools and handoffs; agent-as-tool; input and output guardrails; max turns. Tests that one set of descriptions routes all 6 Handoff Hub requests and the vague options misroute at least one.
   - `mcp.ts`: an in-memory server and client exchanging JSON-RPC 2.0 messages for the lifecycle, tools, resources and prompts, using the method names and protocol version in `FACTS.mcp`; a message checker for the five log problems. Tests that the session order and each verdict match.
   - `research.ts`: planner, router, web worker (BM25 from `lib/rag/bm25.ts`), RAG worker (`lib/rag/pipeline.ts`), writer, citation check, approval. Tests that the best picks handle all 6 questions and each wrong pick breaks at least one.
4. **Content:** 5 MDX lessons in `content/ai-agents/advanced/`: `12-langgraph`, `13-openai-agents-sdk`, `14-mcp`, `15-mcp-primitives`, `16-research-agent`. Code samples read their names from `FACTS.frameworks` and `FACTS.mcp`. Lesson 16 is the capstone: it walks the whole pipeline and names the lesson each stage came from (linking to it).
5. **Animations:** `GraphRun`, `HandoffRelay`, `McpPlug`, `PrimitiveTrio`, `ResearchPipeline`. Paths, messages and findings come from the engine. The framework animations carry "Simplified: modelled on …'s concepts".
6. **Games**
   - `graph-wire`: graphs run by `graph.ts`; wiring by tap and keyboard as well as drag.
   - `handoff-hub`: routing computed by `handoffs.ts`, the simulated triage labelled.
   - `mcp-connect`: order and verdicts from `mcp.ts`.
   - `primitive-sort`: round 1 uses `BinSorter`.
   - `research-builder`: 6 stage picks, then 6 questions whose outcomes follow from the picks through `research.ts`.
7. **Manifest and review:** flip the Advanced lessons to available. Add `reviews/advanced.ts` (10 questions, including 2 capstone scenarios tagged `research-agent`).
8. **Topic complete:** the AI Agents hub shows "Topic complete" after all 16 lessons, with "Up next: AI Application Engineering (coming soon)". Check the RAG card points to AI Agents as live.
9. **Quality pass over all 16 lessons** (the Phase 5 quality bar):
   - Accuracy: every provider, framework and MCP claim against official docs; `data/facts.ts` values with `asOf`; simulated parts labelled (scripted model choices, token estimates, the failure schedule, the simplified graph and handoff runners, the fictional web); every "correct" answer in a game really correct. Record anything a human expert should check in Known issues.
   - Safety in content: no game rewards an irreversible action without the required approval, or following instructions found in a tool result.
   - Keyboard: every game playable to the end, including the wiring games; move-on buttons carry `data-focus-next`; feedback goes through `Feedback`.
   - Color never the only signal (trace row icons, approval locks, struck-out steps); AA contrast (audit with reduced motion on); struck through, not faded.
   - Reduced motion: static frames under both settings.
   - Mobile: no horizontal scroll at 360–414px, 44px targets, a tap alternative for every drag; traces, graphs and JSON-RPC envelopes readable on a phone (code blocks scroll inside their box).
   - Performance: games lazy; the world, tasks and web only in game and animation chunks; Lighthouse Performance and Accessibility ≥ 90 on an AI Agents lesson.
   - SEO: lessons have title, description and canonical and no `openGraph`; the sitemap and share cards include the topic.
10. **Finish:** bump `CONTENT_UPDATED` in `lib/seo.ts`; update the README's topic list; update the landing copy that names the live topics.
11. **Tests:** the engine modules, the five games' logic, the review references, and the full-topic manifest checks (all 16 available).

## Acceptance criteria
- All 16 AI Agents lessons and 3 reviews can be completed, ending in "Topic complete". Each lesson has its explanation, animation and playable game.
- The capstone's outcomes follow from the learner's stage picks, and its explanations name the responsible stage.
- Every tool result, run, path, message verdict and outcome in the topic is computed by `lib/agents/`, and the tests prove the authored expectations match.
- The quality bar's items are all ticked for this topic, with exceptions recorded in Known issues.
- `/progress` and the arcade cover all four topics; the arcade plays all 16 AI Agents games and records best scores.
- Regression on one lesson from each level of RAG, and one lesson from each earlier topic. No hydration warnings.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. In the handoff notes, include the complete AI Agents inventory (lessons, animations, games, IDs, max scores) and the final `lib/agents/` API. Set "Next up" to Phase 15, [AI Application Engineering: setup & Beginner](phase-15-ai-app-engineering-beginner.md); its curriculum and plans are already written.
