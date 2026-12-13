# Phase 7: Prompt Engineering, Intermediate level

**Goal:** all **4 Intermediate lessons** (structured outputs, JSON Schema, Pydantic, validating output), each with its explanation, animation and game, plus the Intermediate review. Also the two pieces of logic they share: an in-browser **JSON Schema validator** for the subset the games use, and a **Pydantic simulator**.

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): the Phase 6 handoff notes (two-topic changes, `BinSorter`/`Choice`, the Acme scenario) and the Phase 2 checklists.
- [docs/curriculum/prompt-engineering.md](../curriculum/prompt-engineering.md): "General game rules", "The running example", the whole **Intermediate** section and the `data/facts.ts` additions.
- One Phase 6 lesson with its animation and game, to match structure and tone.
- `components/check/QuestionCard.tsx` (the `order` logic Guard the Pipeline reuses, and `match`, which no lesson has used yet).

## Scope
**In scope:** `lib/jsonSchema.ts`, `lib/pydanticSim.ts`, `FACTS.structuredOutputs` and `FACTS.pydantic`, Intermediate content, animations, games and review.

**Out of scope:** Advanced content, a full JSON Schema implementation, running real Python, engine changes beyond small logged fixes.

## Tasks
1. **Facts first** (the lessons and games read them)
   - `FACTS.structuredOutputs` per provider (OpenAI, Anthropic, Google): feature name, request fields, JSON-only mode, strict-mode schema rules, refusal signal, SDK helpers for Pydantic and Zod, docs URL. Check each against the provider's official docs, with `asOf`. Where a doc can't be found or two disagree, say so in Known issues instead of guessing.
   - `FACTS.pydantic`: the version (v2) and the exact error messages the simulator shows, copied from the Pydantic docs.
   - A small `components/lesson/` component that shows `structuredOutputs` per provider, in the style of `ProviderFields`.
2. **`lib/jsonSchema.ts`:** `validate(schema, value) → { valid, errors: { path, message }[] }` for the subset the games need: `type` (including `integer` and type arrays with `null`), `properties`, `required`, `enum`, `items`, `additionalProperties`, `minimum`/`maximum`. Unsupported keywords throw, so an authored schema can't silently pass. Plain, readable messages. No new dependency; label it "a subset of JSON Schema" where users see it.
3. **`lib/pydanticSim.ts`:** a model described as data (`{ name, type, required, description, constraints }`) that can:
   - render itself as Python source for display,
   - produce its JSON Schema (through the same shape the validator reads),
   - validate a raw string the way Pydantic v2 does in lax mode for the types the game uses (`str`, `int`, `float`, `bool`, `Literal`, `Optional`, `list[str]`): which values it converts, which it rejects, and the error location and message (from `FACTS.pydantic`). A strict-mode flag for the lesson's lax/strict example.
   - Tests check each conversion rule against the Pydantic docs, and are labelled as the documented behaviour they encode.
4. **Content:** 4 MDX lessons in `content/prompt-engineering/intermediate/`: `05-structured-outputs`, `06-json-schema`, `07-pydantic`, `08-output-validation`. I6 uses the `match` question type: check that it reads well on a phone, since this is its first use in lesson content.
5. **Animations:** `ConstrainedDecode`, `SchemaCheck`, `ValidateGate`, `ValidationLayers`. Struck-through, not faded, for ruled-out tokens; color is never the only signal for pass/fail.
6. **Games**
   - `parse-or-fail`: verdicts computed with `JSON.parse` and `lib/jsonSchema.ts`; the explanation highlights the offending characters.
   - `schema-smith`: per-field controls (type, required, enum chips, `additionalProperties`), samples validated live with `lib/jsonSchema.ts`. Check every round can reach full score.
   - `validation-station`: model shown as Python from `lib/pydanticSim.ts`; verdicts and messages from the simulator.
   - `guard-the-pipeline`: an ordering round, then 8 cases with action + layer.
   - Tests assert that every authored sample's expected verdict equals the computed one, so content and code can't drift apart.
7. **Manifest:** flip the Intermediate lessons to `available: true` and add their loaders.
8. **Review:** `data/topics/prompt-engineering/reviews/intermediate.ts`, 10 questions as the curriculum describes.

## Acceptance criteria
- All 4 Intermediate lessons can be completed on desktop and at 375px, each with its explanation, animation and playable game. The hub shows the level as available, with correct progress.
- Every structured-output verdict a learner sees is computed by code, and the tests prove the authored expectations match it.
- Provider facts carry an `asOf` date and a docs URL. The Pydantic messages match the Pydantic docs. Simulated parts are labelled.
- Python and JSON code blocks scroll sideways inside their box on a 360px screen, with no page overflow.
- The Intermediate review works and saves its best score.
- Regression: one Phase 6 lesson and one LLM Fundamentals lesson. No hydration warnings.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. Record:
- the validator's supported keywords and the simulator's supported types (and what to do when a later topic needs more),
- the provider facts that were hard to confirm, in Known issues,
- Intermediate inventory: slug, animation, GameId, max.
