# Phase 6: Prompt Engineering, topic setup & Beginner level

**Goal:** open the second topic. Make the app run with **two live topics**, add the Prompt Engineering manifest (all 12 lessons' metadata), and build the **4 Beginner lessons**, each with its explanation, animation and game, plus the Beginner review.

## Read first
- [CLAUDE.md](../../CLAUDE.md), especially the Contracts and the Hydration rule.
- [status.md](../../status.md): the Phase 2 "how to add a lesson / animation / game" checklists, the Phase 3–5 notes, and the **quality bar for each new topic** in the Phase 5 notes.
- [docs/curriculum/prompt-engineering.md](../curriculum/prompt-engineering.md): "Topic hub copy", "Lesson map", "The running example", "General game rules" and the whole **Beginner** section.
- One complete LLM Fundamentals lesson with its animation and game, to match structure and tone: `content/llm-fundamentals/intermediate/10-model-limitations.mdx` with `components/anim/StrawberryTokens.tsx` and `components/games/limit-or-not/` (its bin sorter is reused here).
- `components/lesson/ProviderFields.tsx` and `FACTS.providers` (reused in B2).
- `data/topics/topics.test.ts`, `components/games/games.test.ts`, `lib/dashboard.test.ts`: they assume a single topic.
- Pathfinder: `data\roadmap.ts`, phase `dev-prompt-workshop` (about lines 489–546), to check names and bites.

## Scope
**In scope:** the multi-topic groundwork, the Prompt Engineering manifest, the shared Acme Outdoor scenario, two kit extractions, Beginner content, animations, games and review, and `FACTS.promptCaching`.

**Out of scope:** Intermediate and Advanced content, `lib/jsonSchema.ts` and the Pydantic simulator (Phase 7), the topic's full quality pass (Phase 8), deployment.

## Tasks
1. **Make the app run with two live topics**
   - `data/topics/prompt-engineering.ts`: `LessonMeta` for all 12 lessons from the curriculum's lesson map (`roadmapTopics` from its table). Only the Beginner lessons get `available: true`.
   - Register it in `TOPIC_LESSONS` (`data/topics/index.ts`) and add its loaders and `REVIEWS` entry in `data/topics/loaders.ts`.
   - `data/curriculum.ts`: Prompt Engineering gets `status: "live"` and `lessonCount: 12`.
   - Add the 12 GameIds to `data/games.ts`. `KNOWN_IDS` picks up the lessons, games and reviews by itself.
   - Walk every screen that lists topics and check it with two live topics: `/learn` cards and %, the hub (LLM Fundamentals' "Topic complete" card now has a live "Up next"), `/progress` (path totals, both topics' sections, export → reset → import), the header badge, the landing Continue card (it should follow `lastLesson` across topics), the arcade per topic, `sitemap.xml`, share cards and the hub's `Course` JSON-LD. Fix what assumes one topic.
   - Landing copy: update the FAQ's "what's next" answer and the PathTrail line, which say only LLM Fundamentals is out. The Hero CTA and the Levels section stay on LLM Fundamentals (the first topic).
   - **Tests:** make `topics.test.ts` run its manifest, lesson-file anatomy and review checks for **every live topic** (a small table of expected level sizes per topic: `[5, 6, 4]` and `[4, 4, 4]`). Keep the existing LLM Fundamentals assertions passing.
2. **Lesson helpers**
   - Add an `a` mapping to `mdx-components.tsx`: internal links through `next/link`, styled to match the reading text, with a visible focus ring. Lessons use it for one-line refreshers that link back to LLM Fundamentals lessons.
   - `data/topics/prompt-engineering/scenario.ts`: the Acme Outdoor facts from the curriculum (categories, order ID format, business rules). Games and lessons import it.
3. **Kit extractions** (no behaviour change; regression-test the original games)
   - Extract Limit or Not's bin sorter into `components/games/kit/` as `BinSorter` (tap a card, then a bin; drag optional; keyboard; feedback per card). It is written inline in `limit-or-not/Game.tsx` today, so this is a real refactor: Limit or Not then uses `BinSorter` too. System or User? uses it now; Prompt or Code? uses it in Phase 8.
   - Move `Choice` from `api-playground/Game.tsx` to the kit; several new games need one-of-many buttons.
4. **Content:** 4 MDX lessons in `content/prompt-engineering/beginner/`: `01-user-prompts`, `02-system-instructions`, `03-few-shot-prompting`, `04-prompt-templates`. Follow the curriculum's explanation, points to cover, checks and key terms. Code samples follow the curriculum's rules (Python first, ≤ 15 lines).
5. **Animations:** `PromptSharpen`, `SystemPin`, `ShotsToPattern`, `TemplateFill`. Register them in `components/anim/Animation.tsx`.
6. **Games**
   - `brief-the-bot`: missions in `config.ts`; the response composer (one "met"/"missed" segment per criterion, distractor effects) as pure logic in `logic.ts` with tests.
   - `system-or-user`: two rounds on the kit `BinSorter`.
   - `example-picker`: the toy model in `logic.ts` (coverage, format consistency, label pull), with tests that each round has a 3-point answer and that its rules match the on-screen explanation.
   - `template-doctor`: rendering in `logic.ts` really fills the templates (so the bugs are produced, not typed in), with tests.
7. **Review:** `data/topics/prompt-engineering/reviews/beginner.ts`, 10 questions as the curriculum describes.
8. **Facts:** `FACTS.promptCaching` (for B4), verified against each provider's official docs, with `asOf`. Hedged wording in the lesson.
9. **Tests:** the composer, the toy model, template rendering, the multi-topic manifest checks, and dashboard/progress selectors with lessons from two topics.

## Acceptance criteria
- `/learn` shows Prompt Engineering as live. Its hub shows the Beginner lessons available, the other 8 as "Coming in a later update", and "On Pathfinder: Prompt Workshop ↗".
- All 4 Beginner lessons can be completed on desktop and at 375px, each with its explanation, animation and playable game. Every game reaches its result screen, the best score persists, and Play again works.
- The Beginner review works and its best score shows on the hub.
- With progress in both topics: `/progress`, `/learn`, the header badge and the landing Continue card agree, and export → reset → import restores both topics exactly.
- Regression: one LLM Fundamentals lesson, Limit or Not and the API Playground still work after the kit moves.
- No hydration warnings. Lesson text is in the server HTML. Lesson pages are generated statically.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. In the handoff notes, record:
- what changed for two live topics, and anything still single-topic,
- the `BinSorter` and `Choice` props,
- where the Acme scenario lives and what it holds,
- Beginner inventory: slug, animation, GameId, max.
