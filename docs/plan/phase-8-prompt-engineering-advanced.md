# Phase 8: Prompt Engineering, Advanced level & topic finish

**Goal:** all **4 Advanced lessons**, each with its explanation, animation and game, ending in the **AI Customer Support Assistant** capstone, plus the Advanced review. That completes Prompt Engineering. Then run the **quality bar for a new topic** over the whole topic.

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): the Phase 6 and 7 handoff notes, and the **quality bar for each new topic** in the Phase 5 notes.
- [docs/curriculum/prompt-engineering.md](../curriculum/prompt-engineering.md): "General game rules", "The running example" and the whole **Advanced** section.
- `components/games/model-matchmaker/` (the LLM Fundamentals capstone game, a model for `support-builder`) and `components/learn/TopicComplete.tsx`.

## Scope
**In scope:** Advanced content, animations, games and review; the topic-complete experience; the quality pass for the whole topic; README and `CONTENT_UPDATED`.

**Out of scope:** the next topic (RAG), deployment (Phase X), engine redesigns.

## Tasks
1. **Content:** 4 MDX lessons in `content/prompt-engineering/advanced/`: `09-context-engineering`, `10-prompt-versioning`, `11-business-logic`, `12-support-assistant`. Lesson 12 is the capstone: it walks the whole pipeline and names the lesson each stage came from (linking to it).
2. **Animations:** `PromptBloat`, `VersionTimeline`, `RuleSplit`, `SupportPipeline`.
3. **Games**
   - `prompt-diet`: the line/test dependency rules in `logic.ts` (a test passes when every line it needs is kept and no line that breaks it is kept), token counts per line, round 2's keep/summarise/drop budget. Tests prove each round has a full-score answer.
   - `ship-or-rollback`: 5 scenarios, decision + reason.
   - `prompt-or-code`: 10 cards on the kit `BinSorter`.
   - `support-builder`: 6 stage picks, then 6 tickets whose outcomes follow from the picks through a pure function in `logic.ts`, with tests that the best picks handle every ticket and each wrong pick breaks at least one.
4. **Manifest and review:** flip the Advanced lessons to available. Add `reviews/advanced.ts` (10 questions, including 2 capstone scenarios tagged `support-assistant`).
5. **Topic complete:** the Prompt Engineering hub shows "Topic complete" after all 12 lessons, with "Up next: Retrieval-Augmented Generation (coming soon)". Check LLM Fundamentals' card still points to Prompt Engineering as live.
6. **Quality pass over all 12 lessons** (the Phase 5 quality bar):
   - Accuracy: every provider claim against official docs; `data/facts.ts` values with `asOf`; simulated parts labelled; every "correct" answer in a game really correct. Record anything a human expert should check in Known issues.
   - Keyboard: every game playable to the end; move-on buttons carry `data-focus-next`; feedback goes through `Feedback`.
   - Color never the only signal; AA contrast (audit with reduced motion on); struck through, not faded.
   - Reduced motion: static frames under both settings.
   - Mobile: no horizontal scroll at 360–414px, 44px targets, a tap alternative for every drag.
   - Performance: games lazy; Lighthouse Performance and Accessibility ≥ 90 on a Prompt Engineering lesson.
   - SEO: lessons have title, description and canonical and no `openGraph`; the sitemap and share cards include the topic.
7. **Finish:** bump `CONTENT_UPDATED` in `lib/seo.ts`; update the README's topic list; update the landing copy that names the live topics if it changed.
8. **Tests:** the four games' logic, the review references, and the full-topic manifest checks (all 12 available).

## Acceptance criteria
- All 12 Prompt Engineering lessons and 3 reviews can be completed, ending in "Topic complete". Each lesson has its explanation, animation and playable game.
- The capstone's ticket outcomes follow from the learner's stage picks, and its explanations name the responsible stage.
- The quality bar's items are all ticked for this topic, with exceptions recorded in Known issues.
- `/progress` and the arcade cover both topics; the arcade plays all 12 Prompt Engineering games and records best scores.
- Regression on one lesson from each LLM Fundamentals level. No hydration warnings.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. In the handoff notes, include the complete Prompt Engineering inventory (lessons, animations, games, IDs, max scores). Set "Next up" to Phase 9, [RAG: setup & Beginner](phase-9-rag-beginner.md) (the RAG curriculum and phase plans were written before Phase 6 started).
