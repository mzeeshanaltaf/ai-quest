# Phase 9: RAG, topic setup & Beginner level

**Goal:** open the third topic. Make the app run with **three live topics**, add the RAG manifest (all 15 lessons' metadata), build the shared **Acme knowledge base** and the core of the **retrieval engine**, and build the **5 Beginner lessons**, each with its explanation, animation and game, plus the Beginner review.

## Read first
- [CLAUDE.md](../../CLAUDE.md), especially the Contracts and the Hydration rule.
- [status.md](../../status.md): the Phase 2 "how to add a lesson / animation / game" checklists, the Phase 6–8 notes (two live topics, `BinSorter`, `Choice`, the Acme scenario, the `a` mapping), and the **quality bar for each new topic** in the Phase 5 notes.
- [docs/curriculum/rag.md](../curriculum/rag.md): "Topic hub copy", "Lesson map", "The running example", "The retrieval engine", "General game rules" and the whole **Beginner** section.
- One complete Prompt Engineering lesson with its animation and game, to match structure and tone (Phase 8's capstone is a good one).
- The LLM Fundamentals embeddings lesson (`content/llm-fundamentals/intermediate/07-embeddings.mdx`) and `components/games/embedding-galaxy/`, so B3 and B4 link back to it rather than repeat it.
- `lib/tokenizer.ts` and `components/landing/samples.ts` with its test (the pattern for stored token counts).
- Pathfinder: `data\roadmap.ts`, phase `dev-rag-library` (about lines 547–608), to check names and bites.

## Scope
**In scope:** the three-topic groundwork, the RAG manifest, moving the Acme facts to a shared file, the corpus and question bank, `lib/rag/` core modules, Beginner content, animations, games and review, and `FACTS.embeddings`.

**Out of scope:** Intermediate and Advanced content; the `lib/rag/` modules for cleaning, ANN, filters, BM25, fusion, reranking and metrics (Phases 10–11); the topic's full quality pass (Phase 11); deployment.

## Tasks
1. **Make the app run with three live topics**
   - `data/topics/rag.ts`: `LessonMeta` for all 15 lessons from the curriculum's lesson map. Only the Beginner lessons get `available: true`.
   - Register it in `TOPIC_LESSONS`, add its loaders and `REVIEWS` entry, set `status: "live"` and `lessonCount: 15` in `data/curriculum.ts`, and add the 15 GameIds to `data/games.ts`.
   - Walk every screen that lists topics with three live topics: `/learn`, both earlier hubs (Prompt Engineering's "Topic complete" card now has a live "Up next"), `/progress` and export → reset → import, the header badge, the landing Continue card, the arcade, `sitemap.xml`, share cards and the `Course` JSON-LD. Phase 6 made these multi-topic; this is a check, fix anything that assumed two.
   - Landing copy that names the live topics (FAQ, PathTrail).
   - `topics.test.ts`: add `rag` with level sizes `[5, 5, 5]`.
2. **Shared scenario:** move the Acme facts from `data/topics/prompt-engineering/scenario.ts` to `data/scenarios/acme.ts` and update the Prompt Engineering imports (no behaviour change; regression-test one Prompt Engineering game that uses them). Log it in the decisions log.
3. **Corpus and question bank** (`data/topics/rag/corpus.ts`, `questions.ts`), as the curriculum's tables describe:
   - About 10 documents with sections, sentences and metadata, all fictional; the returns policy's rules read from `data/scenarios/acme.ts`.
   - Each sentence: ID, text, toy concept vector, o200k token count. Fix the list of concept dimensions and document it at the top of the file.
   - About 30 questions with asker, category, vector, evidence sentence IDs and a canned grounded answer.
   - Fill in the metadata, layout boxes, OCR text and raw extractions that Phase 10 needs now, if it is cheap; otherwise leave a typed placeholder and say so in the handoff.
   - Tests: token counts match `tokenize()`; every evidence ID exists; every question's vector is normalised; no two documents share a `doc_id`.
4. **Retrieval engine core** in `lib/rag/`: `vectors.ts`, `toyEmbed.ts` (chunk vector = normalised mean of its sentences; optional header), `chunk.ts` (fixed tokens, sentences, sections; overlap; chunks keep sentence IDs and their document's metadata), `search.ts` (exact top-k, threshold). Pure functions with tests, including the "big chunks blur" effect the curriculum relies on.
5. **Facts:** `FACTS.embeddings`, verified against each provider's official docs, with `asOf` and docs URLs. Where a doc can't be found or two disagree, say so in Known issues instead of guessing.
6. **Content:** 5 MDX lessons in `content/rag/beginner/`: `01-rag-pipeline`, `02-chunking`, `03-embeddings`, `04-similarity-search`, `05-grounding`. Follow the curriculum's explanation, points to cover, checks and key terms. Refreshers link to the earlier lessons in one line.
7. **Animations:** `RagFlow`, `ChunkSlicer`, `EmbedTwice`, `CosineCompass`, `GroundedOrNot`. Numbers they show (token counts, scores) come from the engine or the corpus.
8. **Games**
   - `pipeline-detective`: an ordering round, then 6 traces whose retrieved lists come from the engine.
   - `chunk-chopper`: chunks computed by `lib/rag/chunk.ts`; tests prove each round has a setting that passes all 3 questions.
   - `same-space`: scores computed with the toy embedding; tests that each paraphrase really beats its word-sharing trap.
   - `top-k-tuner`: lists computed; tests that full score is reachable in both rounds.
   - `stay-grounded`: canned answers; chip scoring in `logic.ts`.
   - Every retrieval verdict a learner sees is computed; tests assert the authored expectations match.
9. **Review:** `data/topics/rag/reviews/beginner.ts`, 10 questions as the curriculum describes.

## Acceptance criteria
- `/learn` shows RAG as live. Its hub shows the 5 Beginner lessons available, the other 10 as "Coming in a later update", and "On Pathfinder: RAG Library ↗".
- All 5 Beginner lessons can be completed on desktop and at 375px, each with its explanation, animation and playable game. Every game reaches its result screen, the best score persists, and Play again works.
- Every rank, score and pass/fail a learner sees in a RAG game is computed, and the tests prove the authored expectations match. The toy embedding and the token counts carry their labels.
- The corpus is not in the bundle of a lesson page until its animation or game loads (check the build output).
- The Beginner review works and its best score shows on the hub.
- With progress in all three topics: `/progress`, `/learn`, the header badge and the landing Continue card agree, and export → reset → import restores everything.
- Regression: one lesson each from LLM Fundamentals and Prompt Engineering, and a Prompt Engineering game that reads the Acme facts. No hydration warnings. Lesson text is in the server HTML.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. In the handoff notes, record:
- the corpus's shape, the concept dimensions, and what Phase 10 still has to add to it,
- the `lib/rag/` API so far,
- the `FACTS.embeddings` values that were hard to confirm, in Known issues,
- Beginner inventory: slug, animation, GameId, max.
