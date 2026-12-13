# Phase 3: Intermediate level

**Goal:** all **6 Intermediate lessons**, each with its explanation, animation and game, plus the Intermediate review, built with the Phase 2 engine and without changing it (beyond small, logged fixes).

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): the Phase 2 handoff notes, especially the **"how to add a lesson / animation / game" checklist** and the component props.
- [docs/curriculum/llm-fundamentals.md](../curriculum/llm-fundamentals.md): the **Intermediate** section and the "General game rules".
- Read one complete Beginner lesson (MDX + animation + game) to match its structure and tone.
- Pathfinder, to port: `components\minigames\sims\Temperature.tsx`, the `TEMPERATURE` config in `data\sims.ts` (lines 68–91), and `components\minigames\sims\simKit.tsx` (Slider, Illustrative).

## Scope
**In scope:** Intermediate content, its animations, its games, `lib/sampling.ts`, the review, and `data/facts.ts` additions.

**Out of scope:** Advanced, `/progress`, the arcade, engine redesigns.

## Tasks
1. **Sampling library**
   - `lib/sampling.ts`: port `distribution(logits, temperature, topP)` from Pathfinder's `Temperature.tsx` (temperature-scaled softmax, then nucleus filtering), and add `topK` and `sample(dist, rng)`.
   - Tests:
     - T = 0 gives the argmax.
     - Higher T increases entropy.
     - top-p keeps the smallest set whose total is ≥ p.
     - p = 1 keeps everything.
     - The probabilities sum to 1.
2. **Content:** 6 MDX lessons in `content/llm-fundamentals/intermediate/`: `06-inference`, `07-embeddings`, `08-temperature`, `09-top-p`, `10-model-limitations`, `11-llm-apis`. Use the curriculum doc's explanation, the points to cover, the checks and the key terms.
3. **Animations:** `TrainVsInfer`, `EmbeddingSpace`, `SoftmaxBars` (driven by `lib/sampling.ts`), `NucleusCut`, `StrawberryTokens` (use real token chips from `lib/tokenizer.ts`, or a hard-coded split checked against it), `RequestRoundTrip`.
4. **Games**
   - `latency-race`: pure timing and cost model in `model.ts` with tests. Illustrative.
   - `embedding-galaxy`: 3 rounds, hand-authored 2D coordinates in `config.ts`. Illustrative.
   - `turn-the-dial`: port the Pathfinder sim onto GameShell and AI Quest's Slider. It supports a `mode: 'temperature' | 'top-p'` config so it serves both I8 (`turn-the-dial`, top-p locked) and I9 (`turn-the-dial-top-p`, new tasks). Register both GameIds.
   - `limit-or-not`: 3-bin sorter (tap a card, then tap a bin; drag optional). 10 cards with feedback.
   - `api-playground`: simulated request builder with OpenAI / Anthropic / Google tabs rendered from one internal request model.
     - 5 missions, with canned responses picked from the settings.
     - Verify each provider's current request field names (system prompt placement, max-tokens field, finish/stop reason values) against official docs, and keep them in the config or `data/facts.ts` with `asOf`.
     - No network calls and no real keys.
5. **Manifest:** flip the Intermediate lessons to `available: true` and add their loader entries.
6. **Review:** `data/topics/llm-fundamentals/reviews/intermediate.ts`, 10 questions, including one top-p calculation and one temperature scenario.
7. **Facts:** add the price examples (input vs output), the per-provider field names and the temperature range notes to `data/facts.ts`.
8. **Tests:** sampling, the latency model, scoring for embedding-galaxy, limit-or-not and the api-playground missions.

## Acceptance criteria
- All 6 Intermediate lessons can be completed on desktop and mobile, each with its explanation, animation and playable game. The hub shows the Intermediate level as available, with correct progress.
- Turn the Dial behaves exactly like Pathfinder's sim in temperature mode, and its top-p tasks can be solved.
- The API Playground's three tabs stay in sync with the builder, and every mission can be completed.
- Illustrative numbers are labelled. Provider facts carry an `asOf` date.
- The Intermediate review works and saves its best score.
- Beginner lessons still work (a regression pass on one lesson and one game). No hydration warnings.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. Record any engine fixes in the decisions log, and any content accuracy points a reviewer should double-check in Known issues.
