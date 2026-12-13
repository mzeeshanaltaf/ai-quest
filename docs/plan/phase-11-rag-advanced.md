# Phase 11: RAG, Advanced level & topic finish

**Goal:** all **5 Advanced lessons** (hybrid search, reranking, citations, retrieval evaluation), ending in the **Company Knowledge Assistant** capstone, plus the Advanced review. That completes RAG. Then run the **quality bar for a new topic** over the whole topic.

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): the Phase 9 and 10 handoff notes, and the **quality bar for each new topic** in the Phase 5 notes.
- [docs/curriculum/rag.md](../curriculum/rag.md): "The retrieval engine", "General game rules", the whole **Advanced** section and the `data/facts.ts` additions.
- `components/games/support-builder/` (the Prompt Engineering capstone game, the model for `knowledge-builder`) and `components/learn/TopicComplete.tsx`.

## Scope
**In scope:** the remaining engine modules, Advanced content, animations, games and review; the topic-complete experience; the quality pass for the whole topic; README and `CONTENT_UPDATED`.

**Out of scope:** the next topic (AI Agents), deployment (Phase X), engine redesigns.

## Tasks
1. **Facts:** the hybrid-search part of `FACTS.vectorStores` (BM25, sparse vectors, built-in RRF and any licence-tier condition), `FACTS.rerankers` and `FACTS.citations`, verified against official docs with `asOf` and docs URLs. Unconfirmed items go in Known issues.
2. **Engine** (`lib/rag/`, pure, tested):
   - `bm25.ts`: real BM25 over chunk text (k1 = 1.2, b = 0.75); codes such as `tr-2p` and `e-504` stay one term. Test against a small hand-worked example.
   - `fusion.ts`: RRF (constant 60) and weighted fusion over normalised scores.
   - `rerank.ts`: the toy reranker (best sentence cosine plus an exact-term bonus).
   - `metrics.ts`: hit rate@k, recall@k, precision@k, reciprocal rank and MRR. Test each against a worked example.
   - `pipeline.ts`: a configuration (chunking, search mode, filter, rerank, k) → ranked results and metrics for a question set. Retrieval Lab and the capstone use it.
3. **Content:** 5 MDX lessons in `content/rag/advanced/`: `11-hybrid-search`, `12-reranking`, `13-citations`, `14-retrieval-evaluation`, `15-knowledge-assistant`. Lesson 15 is the capstone: it walks the whole pipeline and names the lesson each stage came from (linking to it).
4. **Animations:** `TwoListsMerge`, `RerankShuffle`, `CiteTrail`, `RecallMeter`, `KnowledgePipeline`. Ranks and metrics they show come from the engine.
5. **Games**
   - `hybrid-blender`: three real ranked lists per query; tests that a full-score fusion weight exists and that each query's "right set" matches the computed lists.
   - `rerank-race`: the new order computed by `rerank.ts`.
   - `cite-check`: fake IDs and quotes computed; tests that each "supported" evidence string is in the cited chunk and each "wrong source" string is only in the other one.
   - `retrieval-lab`: metric options computed by `metrics.ts`; the three configurations run through `pipeline.ts`; tests that each decision's right answer follows from the computed table.
   - `knowledge-builder`: 6 stage picks, then 6 questions whose outcomes follow from the picks through a pure function in `logic.ts`, built on `pipeline.ts` where it can be. Tests that the best picks handle every question and each wrong pick breaks at least one.
6. **Manifest and review:** flip the Advanced lessons to available. Add `reviews/advanced.ts` (10 questions, including 2 capstone scenarios tagged `knowledge-assistant`).
7. **Topic complete:** the RAG hub shows "Topic complete" after all 15 lessons, with "Up next: AI Agents (coming soon)". Check the Prompt Engineering card points to RAG as live.
8. **Quality pass over all 15 lessons** (the Phase 5 quality bar):
   - Accuracy: every tool and provider claim against official docs; `data/facts.ts` values with `asOf`; simulated parts labelled (toy embedding, toy reranker, simulated OCR, the one-layer graph); every "correct" answer in a game really correct; metric definitions match their standard meanings. Record anything a human expert should check in Known issues.
   - Keyboard: every game playable to the end; move-on buttons carry `data-focus-next`; feedback goes through `Feedback`.
   - Color never the only signal (ticks, locks, strike-through); AA contrast (audit with reduced motion on); struck through, not faded.
   - Reduced motion: static frames under both settings.
   - Mobile: no horizontal scroll at 360–414px, 44px targets, a tap alternative for every drag; ranked lists and the Retrieval Lab table readable on a phone.
   - Performance: games lazy; the corpus only in game and animation chunks; Lighthouse Performance and Accessibility ≥ 90 on a RAG lesson.
   - SEO: lessons have title, description and canonical and no `openGraph`; the sitemap and share cards include the topic.
9. **Finish:** bump `CONTENT_UPDATED` in `lib/seo.ts`; update the README's topic list; update the landing copy that names the live topics.
10. **Tests:** the engine modules, the five games' logic, the review references, and the full-topic manifest checks (all 15 available).

## Acceptance criteria
- All 15 RAG lessons and 3 reviews can be completed, ending in "Topic complete". Each lesson has its explanation, animation and playable game.
- The capstone's outcomes follow from the learner's stage picks, and its explanations name the responsible stage.
- Every retrieval rank, score and metric in the topic is computed by `lib/rag/`, and the tests prove the authored expectations match.
- The quality bar's items are all ticked for this topic, with exceptions recorded in Known issues.
- `/progress` and the arcade cover all three topics; the arcade plays all 15 RAG games and records best scores.
- Regression on one lesson from each level of the two earlier topics. No hydration warnings.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. In the handoff notes, include the complete RAG inventory (lessons, animations, games, IDs, max scores) and the final `lib/rag/` API. Set "Next up" to Phase 12, [AI Agents: setup & Beginner](phase-12-ai-agents-beginner.md); its curriculum and plans are already written.
