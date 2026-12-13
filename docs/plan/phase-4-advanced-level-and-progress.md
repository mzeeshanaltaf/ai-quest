# Phase 4: Advanced level, progress dashboard & arcade

**Goal:** all **4 Advanced lessons**, each with its explanation, animation and game, plus the Advanced review, which completes LLM Fundamentals. Also the **`/progress` dashboard** (with export/import) and the **arcade** for replaying games.

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): the Phase 2 checklist for adding a lesson, animation or game, and the Phase 3 notes.
- [docs/curriculum/llm-fundamentals.md](../curriculum/llm-fundamentals.md): the **Advanced** section and the "General game rules".
- Pathfinder, to port: `components\minigames\sims\AttentionBeams.tsx` and its config in `data\sims.ts` (search for `AttentionBeams`).

## Scope
**In scope:** Advanced content, animations, games and review; `/progress`; `/learn/[topic]/arcade`; header and landing touches that depend on progress.

**Out of scope:** the deployment and the final accessibility/SEO pass (Phase 5).

## Tasks
1. **Content:** 4 MDX lessons in `content/llm-fundamentals/advanced/`: `12-transformer`, `13-open-models`, `14-multimodal`, `15-model-selection`. Lesson 15 is the capstone and recaps the whole topic.
2. **Animations:** `TransformerFlow`, `DataRoutes`, `PatchTokens`, `SelectionFunnel`.
3. **Games**
   - `attention-beams`: port Pathfinder's sim onto GameShell and add the 5-stage "Build the Pipeline" ordering round (reuse `Check` type `order` logic or its reducer).
   - `host-or-hosted`: 6 scenarios with animated trade-off meters.
   - `modality-match`: 8 tasks; pick the input and output modality.
   - `model-matchmaker`: 6 scenarios × 4 archetypes, plus a routing toggle and a reason for each mismatch.
4. **Manifest and review:** flip the Advanced lessons to available. Add `reviews/advanced.ts` (10 questions, including 2 capstone scenarios that span all levels).
5. **Topic completion:** when all 15 lessons are complete, the hub shows a "Topic complete" card with an accuracy summary and "Up next: Prompt Engineering (coming soon)". It is a calm celebration (a light confetti burst, disabled under reduced motion).
6. **`/progress` dashboard** (client, hydration-gated):
   - Overall: AI Developer path progress (live topics only) and LLM Fundamentals %.
   - Per level: a progress bar, lessons done out of the total, average first-try accuracy and the review's best score.
   - Lesson list with status and a "Continue" target.
   - Games: best scores and plays, linking to the arcade.
   - Data controls:
     - **Export** downloads `ai-quest-progress-YYYY-MM-DD.json`.
     - **Import** takes a file, checks it through the store's migrate/merge, and shows a preview before applying.
     - **Reset** needs typed confirmation.
   - A note that progress is stored in this browser only.
   - Empty state for new visitors.
7. **Arcade:** `app/learn/[topic]/arcade/page.tsx` shows a grid of all available games from the game registry, grouped by level. Each opens in `mode: 'arcade'` (no lesson Continue), with "Learn the concept" linking back to the lesson.
8. **Small touches:**
   - The Header's "Progress" link shows a small completion indicator (hydration-gated).
   - The landing page's "Continue" island uses `continueTarget`.
   - `/learn` shows the topic %.
9. **Facts:** add example open-model families, local runners, image-token notes and model tier examples to `data/facts.ts` with `asOf`.
10. **Tests:** scoring for the four games, export/import validation (bad JSON, unknown IDs, an old version), and dashboard selectors.

## Acceptance criteria
- All 15 LLM Fundamentals lessons and 3 reviews can be completed. The hub shows "Topic complete" at the end.
- Each Advanced lesson has its explanation, animation and playable game. Attention Beams matches Pathfinder's behaviour, plus the pipeline round.
- On `/progress`, the numbers match the hub. Export → reset → import restores everything exactly. A broken file shows a clear error and changes nothing.
- The arcade plays every game outside its lesson and records best scores.
- Regression pass on one Beginner and one Intermediate lesson. No hydration warnings. Mobile layout checked at 375px.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. In the handoff notes, include a complete inventory: lessons, animations, games and their IDs, so that Phase 5 can audit it.
