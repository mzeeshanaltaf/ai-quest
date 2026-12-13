# Phase 10: RAG, Intermediate level

**Goal:** all **5 Intermediate lessons** (parsing & OCR, metadata, vector databases, vector search, metadata filtering), each with its explanation, animation and game, plus the Intermediate review. Also the engine pieces they need: **text cleaning**, a simplified **ANN graph index**, and **metadata filters**.

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): the Phase 9 handoff notes (corpus shape, concept dimensions, `lib/rag/` API, what the corpus still lacks) and the Phase 2 checklists.
- [docs/curriculum/rag.md](../curriculum/rag.md): "The running example", "The retrieval engine", "General game rules", the whole **Intermediate** section and the `data/facts.ts` additions.
- One Phase 9 lesson with its animation and game, to match structure and tone.
- `components/games/host-or-hosted/` (scenario picks with a reason, a model for Index Keeper's round 2).

## Scope
**In scope:** `lib/rag/clean.ts`, `lib/rag/ann.ts`, `lib/rag/filter.ts`; the corpus additions they need; `FACTS.vectorStores` (without hybrid search) and `FACTS.parsingTools`; Intermediate content, animations, games and review.

**Out of scope:** Advanced content, BM25, fusion, reranking, metrics; a real OCR engine or PDF parser in the browser; engine changes beyond small logged fixes.

## Tasks
1. **Facts first:** `FACTS.vectorStores` for PostgreSQL + pgvector, Qdrant, Elasticsearch and OpenSearch (index types, build and search setting names, distance operators or metrics, filtered search, any setting for very selective filters, maximum indexed dimensions where documented, docs URLs) and `FACTS.parsingTools` (examples, one line each). Check each against official docs, with `asOf`. Record anything unconfirmed in Known issues. A small `components/lesson/` component shows the per-tool values, in the style of `ProviderFields`.
2. **Corpus additions** (whatever Phase 9 left as placeholders): the raw extractions for I6 (help page with boilerplate, interleaved two-column page with its layout boxes, repeated header/footer with hyphenated breaks, the scan's stored OCR text with errors), and complete metadata on every document (`status`, `access`, `language`, `pages`, `updated_at`).
3. **`lib/rag/clean.ts`:** the cleaning steps as pure functions over raw extractions, plus the per-round checks. Tests prove each round's checks pass with the right steps and fail without them.
4. **`lib/rag/ann.ts`:** build a k-nearest-neighbour graph over the fixed 200-point synthetic set (seeded), run greedy beam search with a breadth setting, count distance computations, and compute recall against exact search. Tests: breadth 1 can miss, wide breadth reaches recall 1, computation counts grow with breadth, and each Graph Hopper batch has a breadth that meets both targets.
5. **`lib/rag/filter.ts`:** filters over chunk metadata, applied before ranking (pre) or after top-k (post). Tests that post-filtering can starve results and pre-filtering never returns a chunk the filter excludes.
6. **Content:** 5 MDX lessons in `content/rag/intermediate/`: `06-parsing-ocr`, `07-metadata`, `08-vector-databases`, `09-vector-search`, `10-metadata-filtering`. SQL and Python samples read their operators, settings and client calls from `FACTS.vectorStores`.
7. **Animations:** `ParseLayers`, `ChunkTags`, `VectorRecord`, `GraphHop`, `FilterFunnel`. Interleaved columns use tint plus a marker, not tint alone; excluded chunks are struck through with an icon, not faded.
8. **Games**
   - `clean-the-extract`: output and checklist computed live by `clean.ts`; OCR labelled "Simulated OCR".
   - `tag-the-chunk`: round 2's before/after ranks computed with the toy embedding and headers.
   - `index-keeper`: 6 events + 3 store situations; store claims come from `FACTS.vectorStores`.
   - `graph-hopper`: the real beam search on the synthetic map; labelled "Simplified: one layer".
   - `filter-first`: results computed with `filter.ts`; a test proves every case's best filter scores 2 and that any leak scores 0.
9. **Manifest:** flip the Intermediate lessons to `available: true` and add their loaders.
10. **Review:** `data/topics/rag/reviews/intermediate.ts`, 10 questions as the curriculum describes, including one `match` question.

## Acceptance criteria
- All 5 Intermediate lessons can be completed on desktop and at 375px, each with its explanation, animation and playable game. The hub shows the level as available, with correct progress.
- Every extraction result, recall figure, computation count and filter result a learner sees is computed, and tests prove the authored expectations match.
- Tool facts carry an `asOf` date and a docs URL. Simulated parts (OCR, the toy embedding, the one-layer graph) are labelled.
- The Graph Hopper map stays usable at 360px (tap targets for the slider and Run; no horizontal scroll).
- SQL and Python blocks scroll sideways inside their box on a 360px screen, with no page overflow.
- The Intermediate review works and saves its best score.
- Regression: one Phase 9 lesson and one lesson from each earlier topic. No hydration warnings.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. Record:
- the cleaning steps, the ANN settings and the filter API, and what Phase 11's `pipeline.ts` can reuse,
- the tool facts that were hard to confirm, in Known issues,
- Intermediate inventory: slug, animation, GameId, max.
