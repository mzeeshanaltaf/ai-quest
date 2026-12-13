# Project Status: AI Quest

> Update this file at the end of every session (`/end-phase`). See the session workflow in [CLAUDE.md](CLAUDE.md).

**Next up:** Phase 2, [Lesson engine & Beginner level](docs/plan/phase-2-lesson-engine-and-beginner.md). Start a new session and run `/start-phase`.
**Last updated:** 2026-12-13 (Phase 1 built and verified)

## Phase overview
| # | Phase | Status | Session date |
|---|---|---|---|
| 1 | [Scaffold, design system & landing page](docs/plan/phase-1-scaffold-and-landing.md) | ✅ Done | 2026-12-13 |
| 2 | [Lesson engine & Beginner level](docs/plan/phase-2-lesson-engine-and-beginner.md) | ⬜ Not started | |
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
- [ ] MDX pipeline + step-index mechanism verified under `next build` (recorded in CLAUDE.md)
- [ ] Topic manifest (all 15 lessons' metadata) + loader map + topic registry
- [ ] LessonPlayer, Step, Check (mcq / true-false / order / match), Callout, Analogy, KeyTerms, Reveal, LessonHeader, LessonNav
- [ ] AnimFrame kit; GameShell kit + game registry
- [ ] Topic hub (`/learn/[topic]`), lesson route, review route
- [ ] Beginner lessons 01–05 (MDX)
- [ ] Animations: NextTokenLoop, TokenStream, BpeMerges, ContextSlide, FactCheckSweep
- [ ] Games: next-token-roulette, token-ninja, merge-master, context-packer, fact-or-fabrication
- [ ] Beginner review (10 questions); `data/facts.ts` started
- [ ] Tests; "how to add a lesson / animation / game" checklist in the handoff notes
- [ ] Acceptance criteria verified; lint, typecheck, test and build pass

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

## Known issues
- The tokenizer chunk is about 2 MB (about 1 MB gzipped) and downloads right after the landing page mounts. It doesn't block the first paint, but check its Lighthouse cost in Phase 5 (for example, load it when idle or on first interaction).
- Export, import and reset exist in the store and are unit-tested, but have no UI until Phase 4.
- Not yet checked: real phones, Safari and Firefox, a screen reader, Lighthouse.
- `README.md` is still the `create-next-app` default (Phase 5 writes it).
