# Phase 48: Publish videos: Prompt Engineering and the first half of RAG

**Goal:** upload **18 videos** to YouTube as public, and show each one in its AI Quest lesson. They are the other 10 Prompt Engineering videos, and the first 8 RAG videos (Beginner, and Intermediate up to Vector databases).

**When:** after Phase 47, and after the API quota has reset since the last batch (1:00 PM in Pakistan, or 12:00 noon while US daylight saving time applies). The upload needs about 9,000 of the day's 10,000 quota units.

## Read first
- [publishing-videos.md](publishing-videos.md): the steps, the limits and what to do when an upload stops. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already linked.
- [status.md](../../status.md): the handoff notes of Phase 47 (the player and `link-videos.mjs`), and the "Lesson videos" list under Known issues.

## Videos
In upload order, which is also the order in the playlists. `youtube-batch.mjs 18 --list` shows the same list, unless an earlier batch left some behind.

| # | Lesson | Folder and lesson ID | Title on YouTube | Length |
|---|---|---|---|---|
| 1 | Few-shot prompting | `prompt-engineering/beginner/few-shot-prompting` | Few-Shot Prompting: Teach AI With Examples, No Training | 3:06 |
| 2 | Prompt templates | `prompt-engineering/beginner/prompt-templates` | Prompt Templates: Write Once, Fill In Every Time | 3:03 |
| 3 | Structured outputs | `prompt-engineering/intermediate/structured-outputs` | Structured Outputs: AI Answers Your Code Can Read | 3:24 |
| 4 | JSON Schema | `prompt-engineering/intermediate/json-schema` | JSON Schema for LLMs: Get the Exact Answer You Want | 3:10 |
| 5 | Pydantic | `prompt-engineering/intermediate/pydantic` | Pydantic for LLM Apps: One Class That Describes and Checks | 3:12 |
| 6 | Validating LLM output | `prompt-engineering/intermediate/output-validation` | How to Validate LLM Output: 4 Checks Before You Trust It | 3:05 |
| 7 | Context engineering | `prompt-engineering/advanced/context-engineering` | Context Engineering: Why Longer Prompts Get Worse | 3:43 |
| 8 | Prompt versioning | `prompt-engineering/advanced/prompt-versioning` | Prompt Versioning: Change One Line Safely | 3:21 |
| 9 | Business logic belongs in code | `prompt-engineering/advanced/business-logic` | Prompt or Code? Where AI Business Rules Belong | 3:27 |
| 10 | AI Customer Support Assistant | `prompt-engineering/advanced/support-assistant` | Build an AI Customer Support Assistant: Full Pipeline | 3:25 |
| 11 | The RAG pipeline | `rag/beginner/rag-pipeline` | What Is RAG? How AI Answers From Your Own Documents | 2:56 |
| 12 | Chunking | `rag/beginner/chunking` | RAG Chunking Explained: Where to Cut a Document | 2:58 |
| 13 | Embeddings for retrieval | `rag/beginner/embeddings` | Embeddings for RAG: How Search Finds Meaning | 3:05 |
| 14 | Similarity search | `rag/beginner/similarity-search` | Similarity Search: Top K, Scores and When to Say No | 3:06 |
| 15 | Grounding | `rag/beginner/grounding` | Grounding in RAG: Answer From the Sources or Say So | 3:00 |
| 16 | Parsing & OCR | `rag/intermediate/parsing-ocr` | PDF Parsing and OCR for RAG: Get Clean Text | 2:59 |
| 17 | Metadata | `rag/intermediate/metadata` | Metadata in RAG: Which Document Is Current? | 2:47 |
| 18 | Vector databases | `rag/intermediate/vector-databases` | What Is a Vector Database? Keep Your RAG Index Fresh | 3:09 |

## Facts to check before the upload
- `vector-databases` names pgvector (and its `<=>` operator), Qdrant, Elasticsearch and OpenSearch. **Already checked on 2027-01-01, nothing out of date.** Check again only if this phase runs after January 2027.
- `pydantic` and `structured-outputs`: compare with the current `data/facts.ts` and the lessons.

If something is wrong, ask the owner before uploading that video.

## Notes for this phase
- If Phase 47 left `user-prompts` and `system-instructions` private, make them public first. All of this phase then needs about 9,150 quota units.
- The RAG playlist is new. It is created with the first RAG video, as public.
- After this phase, Prompt Engineering is complete on YouTube and in the app.

## Tasks
1. **Check** the list, the texts and the facts (steps 1 to 3 of the guide).
2. **Upload** with `node videos/_ai-quest/youtube-batch.mjs 18 --public`, from `C:\Users\Zeeshan\.explainroo`.
3. **Link** with `node videos/_ai-quest/link-videos.mjs`.
4. **Check in the app:** one new lesson of each level in this batch, on desktop and at 375px.
5. **Push and check the live site**, as the guide describes.

## Acceptance criteria
- All 18 videos meet the criteria in the guide, or are listed as carry-overs with the reason.
- The checks above are recorded in the handoff notes, with their date.

## End of session
Run `/end-phase`, and record what the guide asks for. Set **Next up** in `status.md` to Phase 49.
