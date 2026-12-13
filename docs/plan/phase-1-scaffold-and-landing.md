# Phase 1: Scaffold, design system & landing page

**Goal:** a running Next.js app with AI Quest's design system, a polished landing page with a live token demo, the AI Developer path page, and the tested progress store that later phases build on.

## Read first
- [CLAUDE.md](../../CLAUDE.md): all of it, especially the Contracts, Hydration rule, Design and Environment gotchas.
- [00-overview.md](00-overview.md).
- [docs/curriculum/ai-developer-path.md](../curriculum/ai-developer-path.md).
- Pathfinder references:
  - `E:\Projects\Claude Code\4_Others\Roadmaps\lib\palette.ts`
  - `store\progress.ts`
  - `lib\storageKeys.ts`
  - `app\layout.tsx`
  - `lib\seo.ts`
  - `app\globals.css`
  - `components\landing\ChoosePath.tsx`
  - `app\page.tsx`
  - `data\roadmap.ts` (the Developer phases start at lines 438, 489, 548, 610, 679, 740, 802)

## Scope
**In scope:** scaffold, tooling, design tokens and UI primitives, layout (header and footer), landing page, `/learn`, the LLM Fundamentals hub placeholder, the `/progress` placeholder, 404, the progress store with selectors and tests, the tokenizer adapter, Umami wiring and `lib/seo.ts`.

**Out of scope:** MDX, lessons, games, the real topic hub, the real dashboard and deployment.

## Tasks
1. **Scaffold**
   - The project folder isn't empty and its name has a space, so run `create-next-app` in the session scratchpad: `npx create-next-app@latest ai-quest --ts --tailwind --eslint --app --turbopack --no-src-dir --import-alias "@/*" --use-npm`.
   - Copy the result into the project root, **without overwriting** `CLAUDE.md`, `status.md`, `docs/` or `.claude/`.
   - Next 16's scaffold also writes its own `AGENTS.md` and `CLAUDE.md`. Keep the generated `AGENTS.md` (Next.js agent rules pointing to `node_modules/next/dist/docs/`), drop the generated `CLAUDE.md`, and add `@AGENTS.md` as the first line of our CLAUDE.md.
   - Run `npm install` in the root. Package name `ai-quest`. Pin Next 16.x (Pathfinder uses 16.3.8; the latest 16.x is fine).
   - `git init` if the repo doesn't exist yet. Check that `.gitignore` covers `.env*`, `node_modules`, `.next`.
2. **Dependencies**
   - Runtime: `zustand`, `motion`, `lucide-react`, `gpt-tokenizer`.
   - Dev: `vitest`, `vite-tsconfig-paths`, `jsdom`.
   - Scripts: `test` (`vitest run`), `test:watch`, `typecheck` (`tsc --noEmit`). Add `vitest.config.ts` with the path alias and a jsdom environment for the store tests.
3. **Design tokens:** in `app/globals.css`, set `@theme` colors (ink, soft, line, brand green scale, level colors, focus), radii, shadows, fonts (`--font-sans` Instrument Sans, `--font-mono` Geist Mono) and the base cursor rule copied from Pathfinder. Add `lib/palette.ts` with `TRACK_COLORS` and `CATEGORY_TINTS` copied from Pathfinder, plus `LEVEL_COLORS`.
4. **UI primitives** in `components/ui/`:
   - `Button` (primary, secondary, ghost; also usable as a link)
   - `Card`, `Pill`/`LevelPill`, `ProgressBar`, `ProgressRing`, `Container`, `SectionHeading`
   - `Logo`: an SVG mark, for example a quest flag or a compass-and-spark, plus the "AI Quest" wordmark
   - `Header`: Logo, Learn, Progress, "Roadmap ↗" (link to Pathfinder), with a mobile menu
   - `Footer`
5. **Layout and SEO**
   - `app/layout.tsx`: fonts, metadata from `lib/seo.ts` (`SITE_NAME`, `SITE_URL` from `NEXT_PUBLIC_SITE_URL` with a localhost fallback, title, description), viewport, Header and Footer.
   - Umami `<Script>`, gated on its env vars, following the Pathfinder pattern.
   - The site pages scroll normally. Don't copy Pathfinder's full-viewport game lock.
6. **Shared types and curriculum data**
   - `data/types.ts`: `TopicId`, `LevelId`, `LessonId`, `GameId`, `ReviewId`, `TopicMeta`, `LessonMeta`, `LEVELS` (an ordered array with label, tagline and color key).
   - `data/curriculum.ts`: the 7 AI Developer topics with id, title, Pathfinder island name, `pathfinderPhaseId`, summary (verbatim from roadmap.ts), duration, subtopic groups, emoji/icon, and `status: 'live' | 'soon'` (only `llm-fundamentals` is live).
7. **Progress store and logic** (contract in CLAUDE.md)
   - `lib/storageKeys.ts` (`ai-quest-progress`).
   - `store/progress.ts`:
     - Actions: `markStep(lessonId, step)`, `recordCheck(lessonId, firstTryCorrect: boolean)`, `completeLesson(lessonId)`, `recordReview(reviewId, score, total)`, `recordGame(gameId, score, max)`, `setSetting`, `resetProgress`, `exportProgress(): string`, `importProgress(json): { ok, error? }`.
     - persist with `version: 1`, migrate, merge (drops unknown IDs; it receives a known-ID set so it stays generic) and partialize.
     - Timestamps are created inside actions, never during render.
   - `lib/progress.ts`: pure selectors `lessonStatus`, `levelProgress`, `topicProgress`, `suggestedNext`, `continueTarget`. They take the topic's lesson list as an argument because manifests arrive in Phase 2.
   - `hooks/useHydrated.ts`, `hooks/useReducedMotionPref.ts` (the system preference combined with the store setting).
   - Tests in `store/progress.test.ts` and `lib/progress.test.ts`.
8. **Tokenizer:** `lib/tokenizer.ts`, async `tokenize(text) → { tokens: {text, id}[], count }`. It dynamic-imports `gpt-tokenizer/encoding/o200k_base`, decodes each token for display, handles emoji and multi-byte text without crashing, and exports a `TOKENIZER_LABEL` constant. Tests cover a few known counts (assert ranges or snapshot real outputs; don't hand-guess counts).
9. **Landing page (`/`)** (use the `frontend-design` / `design-taste-frontend` skill)
   - **Sections:**
     1. **Hero:** headline (e.g. "Master AI, one quest at a time"), a subline about learning AI development with explanations, animations and games, a primary CTA "Start LLM Fundamentals" and a secondary "See the path". Next to it, the **TokenChipper**: an input with sample prompts that live-tokenizes into colored chips with a count, loaded client-side only (`dynamic`, `ssr: false`), with a label naming the tokenizer.
     2. **How it works:** Explain → See it → Play it → Check, as 4 cards with small looping `motion` illustrations.
     3. **Three levels:** Beginner, Intermediate and Advanced, with their taglines and colors and example lessons.
     4. **AI Developer path:** the 7 topics as a connected trail, with LLM Fundamentals open and the others "Coming soon", built from `data/curriculum.ts`.
     5. **Mini-game teaser:** a static or lightly animated preview card of *Token Ninja* or *Turn the Dial*.
     6. **Pathfinder band:** "Plan your route on Pathfinder → master it on AI Quest".
     7. **FAQ:** free? (yes); account needed? (no, progress stays in your browser); prerequisites? (basic programming); which topics are next?
     8. **Final CTA.**
   - **"Continue where you left off":** a hydration-gated client island shown only when progress exists.
   - Make it responsive (360px and up), keyboard-accessible, with reduced-motion fallbacks.
10. **`/learn` page:** path header (AI Developer: "Build applications powered by LLMs"; the roadmap link reads "See the full AI Developer roadmap on Pathfinder ↗"), then the topic cards in order, each showing the subtopic groups, the duration and a status. The live card links to `/learn/llm-fundamentals` and shows a progress bar (hydration-gated).
11. **Placeholders**
    - `app/learn/[topic]/page.tsx`: renders a "Lessons are on the way" hub header for live topics using curriculum data. `generateStaticParams` covers live topics, and `dynamicParams = false` makes the rest 404.
    - `/progress`: empty state with a link to `/learn`.
    - `app/not-found.tsx`.
12. **Docs:** fill in any contract details decided in this phase (e.g. the exact store action names) in CLAUDE.md.

## Acceptance criteria
- `npm run dev` serves `/`, `/learn`, `/learn/llm-fundamentals` and `/progress`. `/learn/rag` returns a 404.
- The TokenChipper tokenizes typed text live, shows a correct count and its tokenizer label, and doesn't block the first paint (it is lazy).
- The landing page looks polished at 360px, 768px and 1280px. All links work. Pathfinder links open https://pathfinder.zeeshanai.cloud.
- No hydration warnings in the console, and buttons respond on first load.
- The store survives a reload, and export → reset → import round-trips. The tests pass.
- `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` all pass.

## End of session
Run `/end-phase`. In the handoff notes, record:
- the design tokens and primitive names,
- the store action signatures,
- how the TokenChipper loads,
- anything Phase 2 must know (e.g. pieces of the hub placeholder it should replace).
