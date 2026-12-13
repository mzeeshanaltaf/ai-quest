# Project Status: AI Quest

> Update this file at the end of every session (`/end-phase`). See the session workflow in [CLAUDE.md](CLAUDE.md).

**Next up:** Phase 3, [Intermediate level](docs/plan/phase-3-intermediate-level.md). Start a new session and run `/start-phase`.
**Last updated:** 2026-12-13 (Phase 2 built and verified)

## Phase overview
| # | Phase | Status | Session date |
|---|---|---|---|
| 1 | [Scaffold, design system & landing page](docs/plan/phase-1-scaffold-and-landing.md) | ✅ Done | 2026-12-13 |
| 2 | [Lesson engine & Beginner level](docs/plan/phase-2-lesson-engine-and-beginner.md) | ✅ Done | 2026-12-13 |
| 3 | [Intermediate level](docs/plan/phase-3-intermediate-level.md) | ⬜ Not started | |
| 4 | [Advanced level, progress dashboard & arcade](docs/plan/phase-4-advanced-level-and-progress.md) | ⬜ Not started | |
| 5 | [Polish, feedback hooks & deployment](docs/plan/phase-5-polish-and-deploy.md) | ⬜ Not started | |

Status legend: ⬜ Not started · 🟨 In progress · ✅ Done · ⚠️ Done with carry-overs

## Phase checklists

### Phase 1: Scaffold, design system & landing page
- [x] Next.js scaffold (via a temp folder), dependencies, scripts, Vitest, git initialised
- [x] Design tokens (`globals.css` @theme), `lib/palette.ts`, UI primitives, Logo, Header, Footer
- [x] `app/layout.tsx` with fonts, `lib/seo.ts` metadata, env-gated Umami
- [x] `data/types.ts`, `data/curriculum.ts` (7 topics, summaries verbatim from Pathfinder)
- [x] `store/progress.ts` + `lib/progress.ts` selectors + `useHydrated` / `useReducedMotionPref` + tests
- [x] `lib/tokenizer.ts` (lazy o200k_base) + tests
- [x] Landing page (all sections + live TokenChipper + Continue island)
- [x] `/learn` path page; `/learn/[topic]` placeholder; `/progress` placeholder; 404
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 2: Lesson engine & Beginner level
- [x] MDX pipeline + step-index mechanism verified under `next build` (recorded in CLAUDE.md)
- [x] Topic manifest (all 15 lessons' metadata) + loader map + topic registry
- [x] LessonPlayer, Step, Check (mcq / true-false / order / match), Callout, Analogy, KeyTerms, Reveal, LessonHeader, LessonNav
- [x] AnimFrame kit; GameShell kit + game registry
- [x] Topic hub (`/learn/[topic]`), lesson route, review route
- [x] Beginner lessons 01–05 (MDX)
- [x] Animations: NextTokenLoop, TokenStream, BpeMerges, ContextSlide, FactCheckSweep
- [x] Games: next-token-roulette, token-ninja, merge-master, context-packer, fact-or-fabrication
- [x] Beginner review (10 questions); `data/facts.ts` started
- [x] Tests; "how to add a lesson / animation / game" checklist in the handoff notes
- [x] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 3: Intermediate level
- [ ] `lib/sampling.ts` (ported `distribution` + topK + sample) + tests
- [ ] Intermediate lessons 06–11 (MDX)
- [ ] Animations: TrainVsInfer, EmbeddingSpace, SoftmaxBars, NucleusCut, StrawberryTokens, RequestRoundTrip
- [ ] Games: latency-race, embedding-galaxy, turn-the-dial (+ top-p mode), limit-or-not, api-playground
- [ ] Intermediate review; facts added with `asOf`
- [ ] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 4: Advanced level, progress dashboard & arcade
- [ ] Advanced lessons 12–15 (MDX)
- [ ] Animations: TransformerFlow, DataRoutes, PatchTokens, SelectionFunnel
- [ ] Games: attention-beams (+ pipeline round), host-or-hosted, modality-match, model-matchmaker
- [ ] Advanced review; "Topic complete" card
- [ ] `/progress` dashboard with export / import (with preview) / reset
- [ ] Arcade (`/learn/[topic]/arcade`)
- [ ] Progress touches: header indicator, landing Continue, `/learn` %
- [ ] Inventory of lessons, animations and games in the handoff notes
- [ ] Acceptance criteria verified; lint, typecheck, test and build pass

### Phase 5: Polish, feedback hooks & deployment
- [ ] Content and accuracy pass (`data/facts.ts` re-verified, `asOf` updated)
- [ ] Accessibility (keyboard games, ARIA, contrast, reduced motion) and mobile pass
- [ ] Performance (lazy chunks, Lighthouse ≥ 90)
- [ ] SEO/social: metadata, OG images, sitemap, robots, manifest, icons
- [ ] Error states + localStorage-unavailable fallback
- [ ] Per-lesson feedback (Umami events) + footer feedback link
- [ ] GitHub repo, Coolify app, domain + DNS, env vars, deploy.yml + secrets, Umami website
- [ ] README; status updated for v1 shipped
- [ ] Acceptance criteria verified on the live site

## Handoff notes
<!-- One subsection per phase, newest last. Record: what exists and where, contracts and props added,
     anything half-done, and what the next phase must know. -->

### Planning session (2026-12-12)
- The plan was agreed with the user. Decisions are in [docs/plan/00-overview.md](docs/plan/00-overview.md) and the locked list is in CLAUDE.md.
- The lesson content spec is [docs/curriculum/llm-fundamentals.md](docs/curriculum/llm-fundamentals.md): an explanation, an animation, a game, checks and key terms for all 15 lessons.
- The topic list is [docs/curriculum/ai-developer-path.md](docs/curriculum/ai-developer-path.md). Pathfinder phase IDs were checked against `data/roadmap.ts`.
- Session commands: `.claude/commands/start-phase.md` and `.claude/commands/end-phase.md`.
- No code has been written yet. The folder holds only the docs.

### Phase 1 (2026-12-13)
**What exists**
- Next.js 16.5.1, React 19.3, Tailwind 4.3, Vitest 5; git initialised on `main`.
- Remote `origin`: https://github.com/mzeeshanaltaf/ai-quest (public). Created by the user and pushed at the end of Phase 1, so Phase 5 only needs the deploy workflow, secrets and Coolify setup.
- Pages: `app/page.tsx` (landing), `app/learn/page.tsx`, `app/learn/[topic]/page.tsx` (placeholder hub), `app/progress/page.tsx` (placeholder), `app/not-found.tsx`, `app/layout.tsx`, `app/icon.svg`.
- Landing sections: `components/landing/` (Hero, TokenChipper + TokenChipperLazy, HowItWorks + StepArt, Levels, PathTrail, GameTeaser, PathfinderBand, Faq, FinalCta, ContinueCard).
- Shared: `components/ui/` (primitives), `components/learn/` (TopicProgress, SubtopicGroups), `components/TopicIconBadge.tsx`.
- Logic: `data/{types,curriculum,knownIds}.ts`, `lib/{progress,progressSchema,tokenizer,palette,seo,storageKeys}.ts`, `store/progress.ts`, `hooks/`.

**Design tokens** (`app/globals.css` `@theme`): colors `ink`, `soft`, `line`, `line-strong`, `mist`, `focus`, `brand[-light|-dark|-bright|-ink]`, and `beginner` / `intermediate` / `advanced` each with `-light`, `-dark`, `-ink`. Use the `-ink` shade for colored text (the `-dark` shades are too pale on white). Radii `rounded-control` (10px), `rounded-card` (16px). Shadows `shadow-soft`, `shadow-lift`. Animations `animate-rise`, `animate-chip`. Utility `bg-trail-dots`. JS equivalents are in `lib/palette.ts` (`LEVEL_COLORS`, `tint(i)`).

**Primitive props**
- `Button({ variant: primary|secondary|ghost|inverse, size: md|lg, href? })`: a link when `href` is set; `http` links open in a new tab. `buttonClasses()` for other elements.
- `Pill({ tone })`, `LevelPill({ level })`, `ProgressBar({ value, label, color? })`, `ProgressRing({ value, label, size?, stroke? })`, `SectionHeading({ id?, eyebrow, title, children? })`.

**Store:** action signatures are in CLAUDE.md under Contracts. `createProgressStore(known)` builds a separate store for tests; the app uses `useProgress`.

**TokenChipper:** `TokenChipperLazy` (client) loads `TokenChipper` with `next/dynamic`, `ssr: false`. `lib/tokenizer.ts` then dynamic-imports `gpt-tokenizer/encoding/o200k_base` (`preloadTokenizer()` is exported). `TokenChip` is a ready-made chip for lesson animations and games.

**What Phase 2 must do with Phase 1 code**
1. Add `lessons` and `games` sets to `data/knownIds.ts`. Until then the store keeps any lesson or game ID.
2. Replace the "Lessons are on the way" card in `app/learn/[topic]/page.tsx`. Keep `dynamicParams = false` and `generateStaticParams`.
3. Replace the hardcoded lesson titles in `components/landing/Levels.tsx` with the manifest's.
4. Use the manifest for `ContinueCard` (it links to the topic hub now; `continueTarget()` in `lib/progress.ts` gives the lesson) and for `TopicProgress` (it counts against `TopicMeta.lessonCount`; `topicProgress()` takes the lesson list).
5. LessonPlayer: when restoring a half-done lesson, show checks before `stepReached` as already answered, or `recordCheck` counts them twice.
6. Start `data/facts.ts` (not created in Phase 1).

**Gotchas**
- `motion` takes keyframes per property (`{ x: [0, 10] }`), not an array of frame objects, and may animate through WAAPI, so compare pixels (not style attributes) when testing.
- After stopping `npm run dev`, the child node process can keep the port; check with `netstat` and kill it by PID.
- `npm run dev` manages a block in `AGENTS.md`. Next can print an upgrade reminder that stops the command once; report it to the user instead of upgrading unasked.

### Phase 2 (2026-12-13)
**What exists**
- Routes: `app/learn/[topic]/page.tsx` (real hub), `app/learn/[topic]/[level]/[lesson]/page.tsx`, `app/learn/[topic]/[level]/review/page.tsx`. All static.
- Content: `content/llm-fundamentals/beginner/01…05-*.mdx` (9–10 steps each).
- Data: `data/topics/{index,loaders,llm-fundamentals}.ts`, `data/topics/llm-fundamentals/reviews/beginner.ts`, `data/games.ts`, `data/facts.ts` (token rule, context window range, example price).
- Components: `components/lesson/`, `components/check/QuestionCard.tsx` (shared by checks and reviews), `components/anim/`, `components/games/`, `components/review/LevelReview.tsx`, `components/learn/HubStatus.tsx`, `mdx-components.tsx`.
- Logic: `lib/{lessonFlow,checks,random,review}.ts`, `lib/mdx/remark-step-index.mjs`.
- Step index: the remark plugin adds `index`/`count` and exports `steps` (details in CLAUDE.md, Lesson MDX).
- The Phase 1 to-do list (known IDs, hub card, landing titles, Continue card, progress bars, resume double counting, `facts.ts`) is done.

**Props**
- `AnimFrame({ label, caption, illustrative?, frames, frameMs?, staticFrame?, children(frame, { isStatic, playing }) })`.
- `GameShell({ gameId, game: GameDefinition, mode, onFinished?, onContinue? })`; `components/games/registry.ts` exports `GAMES[id]`. The arcade (Phase 4) can render `<GameShell mode="arcade">` from the registry.
- `Check` in MDX takes a `Question` as props. `QuestionCard({ question, mode: "lesson" | "review", solved?, onFirstAnswer?, onSolved? })`.
- Kit: `Feedback({ tone: good|bad|info, title })`, `GameButton({ state })`, `ProgressDots({ results: 0–1[], total, label? })`, `formatScore()` (writes ½).

**Game configs** sit next to each game: `components/games/<gameId>/config.ts`; pure logic in `logic.ts` (Merge Master: `bpe.ts`).

**How to add a lesson**
1. Write `content/<topic>/<level>/<nn>-<slug>.mdx`: top-level `<Step>` blocks, 8–12 of them, starting with `explain`, ending with `recap`, one `animation`, one `game`, 2–3 `check` steps with one `<Check>` each. Leave a blank line inside every tag so markdown parses.
2. In `data/topics/<topic>.ts` set the lesson's `available: true`.
3. Add its loader to `data/topics/loaders.ts`.
4. Extend `data/topics/topics.test.ts`: its file checks currently read only the `beginner` folder and expect only Beginner lessons to be available.

**How to add an animation**
1. `components/anim/<Name>.tsx` (client), drawing one frame inside `AnimFrame`. Use `initial={isStatic ? false : …}` on motion elements and pick a `staticFrame` that makes sense on its own.
2. Register it in `components/anim/Animation.tsx` under the manifest's `animation` name.

**How to add a game**
1. `components/games/<gameId>/{config.ts,logic.ts,Game.tsx}`. `Game.tsx` takes `GameProps`, shows feedback after every answer and calls `onComplete` once, from a button press. Seed randomness with `freshSeed()` in state.
2. Register it in `components/games/registry.ts` (intro, howTo, max). The ID must be in `data/games.ts` (all 14 planned lesson games plus the top-p mode already are).
3. Add logic tests.

**Add a level review:** `data/topics/<topic>/reviews/<level>.ts`, then add it to `REVIEWS` in `loaders.ts`. The hub card, route and lesson CTA appear by themselves.

**Verification done** (dev and production builds, installed Chrome via `playwright-core` from the session scratchpad; the scripts were not committed)
- All 5 lessons and the review completed at 1280px and 375px; every game reaches its result, Play again works, best scores survive a reload.
- Resume, skip, Enter/Space, order by keyboard and drag, card drag, static frames under both reduced-motion settings, server HTML contains the lesson text, unknown lessons 404, no hydration warnings.
- The `match` question type has no content yet; it was checked by temporarily swapping it into a lesson.

**Gotchas**
- `@next/mdx` resolves a plugin string from the MDX file's folder, so use an absolute path.
- Only one `next dev` can run per project folder. Stopping `next start` or `next dev` can leave the child `node` process holding the port.
- The lesson page renders every step on the server but animations and games only once their step is revealed (`useStep().revealed`). Keep it that way.

## Decisions log
<!-- Date · phase · decision · why. Any deviation from a plan file or a CLAUDE.md contract goes here. -->
- 2026-12-12 · planning · Animations are built in code (SVG + motion), not GIF files · sharper, smaller, on-theme, and they support reduced motion.
- 2026-12-12 · planning · Routes are generic by `[topic]` · future topics then need only data and content, not new routes.
- 2026-12-12 · planning · No XP/streaks/badges; games can be skipped; no level gates · the user chose light gamification and Pathfinder's no-hard-locks rule.

- 2026-12-13 · 1 · Removed the scaffold's `cacheComponents` and `partialPrefetching` · `dynamicParams = false` is unavailable with Cache Components.
- 2026-12-13 · 1 · Replaced the scaffold's `@tailwindcss/turbopack` loader with `@tailwindcss/postcss` · it is the setup CLAUDE.md names.
- 2026-12-13 · 1 · No `vite-tsconfig-paths`; Vite's own `resolve.tsconfigPaths` in `vitest.config.mts` · one dependency fewer, same result.
- 2026-12-13 · 1 · `typecheck` is `next typegen && tsc --noEmit`, and `@types/node` is `^24` · route types must exist first; Vitest 5 rejects `^20`.
- 2026-12-13 · 1 · `recordCheck` is ignored once a lesson is complete · only first tries count towards accuracy.
- 2026-12-13 · 1 · `TopicMeta` gained `islandName`, `tools`, `icon` and `lessonCount` (15) · needed for the path cards and progress bars before manifests exist.
- 2026-12-13 · 2 · Lesson loaders and reviews live in `data/topics/loaders.ts`, not in the topic manifest · the store and client components import the manifest, which must not pull MDX into the browser bundle.
- 2026-12-13 · 2 · A check unlocks Continue on a right answer, or through "Show the answer" after two wrong tries · order and match questions could otherwise hard-lock a lesson.
- 2026-12-13 · 2 · Reviews give one try per question · a review score with retries would mean little.
- 2026-12-13 · 2 · First tries are de-duplicated by the check's position against `checksTotal` · no schema change needed.
- 2026-12-13 · 2 · "Skip for now" also moves to the next step, and a finished lesson offers "Show all steps" · fewer clicks; revisiting from a review is quicker.
- 2026-12-13 · 2 · Animations are mostly HTML + `motion`, with little SVG · they are text-heavy, and HTML wraps and scales on narrow screens.
- 2026-12-13 · 2 · Roulette's sentence round is worth 1 point (the average of its picks, to the nearest ½) · keeps the curriculum's max of 6.
- 2026-12-13 · 2 · Context Packer pushes out the oldest chat turn first, then the earliest-added document; the "no overflow" point stays lost until the window is emptied. Drag is mouse only, touch and keyboard tap.
- 2026-12-13 · 2 · Token Ninja's free play is the landing page's `TokenChipper`, under the result (`AfterPlay`) · reuse.
- 2026-12-13 · 2 · Added the `turn-the-dial-top-p` GameId for the top-p mode · the curriculum names it in I9.
- 2026-12-13 · 2 · The hub's "What you'll cover" subtopic list was dropped · the lesson list replaces it.
- 2026-12-13 · 2 · Added `@mdx-js/mdx` as a dev dependency · tests compile the lesson files.

## Known issues
- The tokenizer chunk is about 2 MB (about 1 MB gzipped) and downloads right after the landing page mounts. It doesn't block the first paint, but check its Lighthouse cost in Phase 5 (for example, load it when idle or on first interaction).
- Export, import and reset exist in the store and are unit-tested, but have no UI until Phase 4.
- Not yet checked: real phones, Safari and Firefox, a screen reader, Lighthouse.
- Keyboard: when a game button disappears after an answer, focus drops to the page. Tab still reaches the next control (checked in Next-Token Roulette), but when replaying an already finished game, Enter on the page would continue the lesson. Fix in the Phase 5 accessibility pass.
- The in-app reduced-motion setting stills the animations and game motion, but not the CSS entrance effects (`motion-safe:` classes). No plan file gives that setting a UI yet; decide in Phase 4.
- `motion` logs a "Reduced Motion enabled" warning in development when reduced motion is on.
- The lesson facts, the Fact or Fabrication claims and the made-up-but-realistic example price were written from model knowledge; only the context window range was checked on the web. Re-verify in the Phase 5 accuracy pass.
- `README.md` is still the `create-next-app` default (Phase 5 writes it).
