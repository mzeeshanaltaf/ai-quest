# Phase 2: Lesson engine & Beginner level

**Goal:** the complete lesson experience (MDX lessons, the step-by-step player, checks, the animation and game frameworks, the topic hub) proven end-to-end with all **5 Beginner lessons**, each with its explanation, animation and game, plus the Beginner review.

## Read first
- [CLAUDE.md](../../CLAUDE.md), especially the Contracts (Lesson MDX, Progress store, Game, Animation) and the Hydration rule.
- [status.md](../../status.md): the Phase 1 handoff notes (store API, primitives, tokens).
- [docs/curriculum/llm-fundamentals.md](../curriculum/llm-fundamentals.md): the "Topic hub copy", the "General game rules" and the whole **Beginner** section.
- Pathfinder: `components\minigames\kit.tsx`, `components\minigames\complete.ts`, `components\minigames\sims\simKit.tsx` for patterns (Feedback, ProgressDots, star thresholds, the Illustrative tag).

## Scope
**In scope:**
- MDX pipeline and lesson components
- AnimFrame and GameShell kits
- The topic manifest (all 15 lessons' metadata)
- The real topic hub, the lesson route and the review route
- Beginner content, animations, games and review

**Out of scope:** Intermediate and Advanced content, `/progress`, the arcade, deployment.

## Tasks
1. **MDX pipeline**
   - Install `@next/mdx`, `@mdx-js/loader`, `@mdx-js/react`, `@types/mdx`.
   - Set `pageExtensions` in `next.config.ts` and add `mdx-components.tsx` that maps the lesson components.
   - Write a remark plugin (`lib/mdx/remark-step-index.mjs`) that adds `index` (0-based) and the total `count` to each top-level `<Step>`. Turbopack needs it referenced **by string name**.
   - **Verify early that it works under `next build`.** If Turbopack won't take the plugin, fall back to an explicit `n` prop on `Step`, or to having LessonPlayer count its children. Record the choice in CLAUDE.md under Lesson MDX.
2. **Topic manifest:** `data/topics/llm-fundamentals.ts` holds `LessonMeta` for **all 15 lessons**, taken from the curriculum doc (id, slug, level, order, title, summary, minutes, roadmapTopics, gameId, animation). Only the Beginner lessons get `available: true`. Add the loader map (slug → `() => import('@/content/llm-fundamentals/beginner/01-what-llms-are.mdx')`) and a topic registry keyed by `TopicId`, so the routes stay generic.
3. **Lesson components** (`components/lesson/`)
   - `LessonPlayer` (client):
     - Reveals steps one after another and smooth-scrolls to each new step.
     - The Continue button respects lock rules: a check must be answered; a game must be finished or skipped.
     - Writes `markStep` to the store and offers "Resume at step N?" when there is saved progress.
     - Shows a progress bar of steps.
     - On the last step, shows a completion card with first-try accuracy and a CTA to the next lesson (or the level review).
     - The keyboard works: Enter/Space presses Continue.
   - `Step`: renders its kind's heading/icon; hidden until reached.
   - `Check`: types `mcq`, `true-false`, `order` (drag plus up/down buttons for keyboard and touch), `match`.
     - It has an explanation for each option and allows retries. Only the first try is recorded (`recordCheck`).
     - It is also used by reviews.
   - `Callout` (tip, warning, remember), `Analogy`, `KeyTerms` (a term-and-definition grid), `Reveal` (click to show).
   - `LessonHeader`: level pill, minutes and roadmap topic chips, plus "On Pathfinder: LLM Lighthouse ↗".
   - `LessonNav`: previous/next lesson and a back link to the hub.
4. **Animation kit** (`components/anim/AnimFrame.tsx`, contract in CLAUDE.md)
   - Uses `motion`, an IntersectionObserver for auto play and pause, and a reduced-motion static frame (each animation exports or receives a `static` prop).
   - Has play/pause/replay controls and a caption slot.
5. **Game kit** (`components/games/kit/`)
   - `GameShell`: intro and how-to, start, the game area, a result screen with score/max and best, Play again, and Continue in lesson mode. It calls `recordGame`.
   - Also: `Feedback`, `GameButton`, `ProgressDots`, `seededRandom`/`shuffle` (seeded after mount), and a `registry.ts` that maps `GameId` to a `next/dynamic` import plus its metadata (title, how-to, max). The arcade in Phase 4 reuses the registry.
6. **Topic hub** (`app/learn/[topic]/page.tsx`, replacing the Phase 1 placeholder)
   - A hero with the title, the Pathfinder summary, the duration and the tools, plus a progress ring and a Continue button (both hydration-gated).
   - Three level sections showing each level's tagline, color and lesson rows (number, title, summary, minutes, game name, and a status: not started, in progress at step x/y, done ✓). Lessons that aren't available yet say "Coming in a later update".
   - A review card per level, with the best score.
7. **Lesson route:** `app/learn/[topic]/[level]/[lesson]/page.tsx` uses `generateStaticParams` over the available lessons and `generateMetadata` (title, summary). It renders LessonHeader, then LessonPlayer around the MDX, then LessonNav. Unknown or unavailable lessons return a 404.
8. **Review route:** `app/learn/[topic]/[level]/review/page.tsx` with a `LevelReview` component.
   - 10 questions from `data/topics/llm-fundamentals/reviews/beginner.ts`, shuffled after mount, one at a time, with feedback.
   - The result screen breaks the score down by lesson and links to the lessons to revisit. It saves through `recordReview`.
   - It isn't a gate: shown on the hub as "Recommended after the 5 lessons".
9. **Beginner content** (follow the curriculum doc's lesson blocks exactly)
   - 5 MDX lessons in `content/llm-fundamentals/beginner/`: `01-what-llms-are`, `02-tokens`, `03-tokenization`, `04-context-window`, `05-hallucination`. Each has explain step(s), an analogy, the animation step, the game step, 2–3 check steps and a key-terms recap. 8–12 steps in total.
   - 5 animations in `components/anim/`: `NextTokenLoop`, `TokenStream`, `BpeMerges`, `ContextSlide`, `FactCheckSweep`.
   - 5 games in `components/games/`: `next-token-roulette`, `token-ninja` (uses `lib/tokenizer.ts`), `merge-master` (pure logic in `bpe.ts`), `context-packer`, `fact-or-fabrication`.
   - Game configs live next to each game (`config.ts`).
   - Start `data/facts.ts` with the values the Beginner lessons need (token rule of thumb, context window ranges, a price example), with `asOf`.
10. **Tests:**
    - Check grading (each type).
    - LessonPlayer lock logic (as a pure reducer if possible).
    - `bpe.ts` merges.
    - Context Packer budget and truncation logic.
    - Token Ninja scoring.
    - Review scoring.
    - Selectors working with the real manifest.

## Acceptance criteria
- From `/learn/llm-fundamentals`, all 5 Beginner lessons can be completed start to finish on desktop and on a 375px mobile viewport. Every lesson visibly has an explanation, an animation and a playable game.
- Continue stays locked until the check is answered. A game can be skipped. After a reload the lesson offers to resume at the saved step, and the hub ticks persist.
- Every game reaches its result screen, the best score persists, and Play again works.
- With reduced motion (the OS setting or the in-app setting), the animations show static frames.
- The Beginner review works end to end and its best score shows on the hub.
- No hydration warnings. Lesson text is present in the server HTML (view source).
- lint, typecheck, test and build pass. Lesson pages are generated statically (check the build output).

## End of session
Run `/end-phase`. The handoff notes must record:
- the final step-index mechanism,
- the component props for Check, AnimFrame and GameShell, with a short "how to add a lesson / animation / game" checklist that Phases 3–4 will follow,
- where the configs live,
- any unfinished polish.

Update CLAUDE.md's Lesson MDX contract if anything changed.
