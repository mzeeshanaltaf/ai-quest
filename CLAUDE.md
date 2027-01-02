@AGENTS.md

# AI Quest

**Tagline:** *Master AI, one quest at a time.*

AI Quest is an interactive learning site that teaches each topic of an AI career roadmap in depth. Every lesson explains a concept in plain words, shows it as an animation and lets the learner play with it in a mini-game, with inline checks along the way. Each topic has three levels: **Beginner**, **Intermediate** and **Advanced**. Progress is tracked in the browser.

AI Quest is the companion to **Pathfinder AI** (https://pathfinder.zeeshanai.cloud, local repo `E:\Projects\Claude Code\4_Others\Roadmaps`). Pathfinder shows *what* to learn; AI Quest teaches it. v1 covered the **landing page** and the **LLM Fundamentals** topic of the **AI Developer** path. All seven topics of the path are built and the app is live (Phase 24).

## Session workflow (read first)
The project is built in phases, **one phase per Claude Code session**.

1. **Start of session:** run `/start-phase`, or do its steps by hand: read [status.md](status.md), then the current phase's plan in [docs/plan/](docs/plan/) and every file its "Read first" list names. Skim the handoff notes of earlier phases.
2. **During the session:** implement only that phase's scope. If you must deviate from the plan or the contracts below, record it under "Decisions log" in status.md.
3. **End of session:** run `/end-phase`. It verifies the work, updates status.md (checklist, status, handoff notes, known issues, next up) then commits and pushes to `main` without asking. Update this file only if a project-wide convention or contract changed. The phase plan files are not edited after the fact; deviations go in the decisions log.

| Phase | Plan file |
|---|---|
| — | [00-overview.md](docs/plan/00-overview.md): vision, decisions, architecture, future work |
| 1 | [phase-1-scaffold-and-landing.md](docs/plan/phase-1-scaffold-and-landing.md) |
| 2 | [phase-2-lesson-engine-and-beginner.md](docs/plan/phase-2-lesson-engine-and-beginner.md) |
| 3 | [phase-3-intermediate-level.md](docs/plan/phase-3-intermediate-level.md) |
| 4 | [phase-4-advanced-level-and-progress.md](docs/plan/phase-4-advanced-level-and-progress.md) |
| 5 | [phase-5-polish.md](docs/plan/phase-5-polish.md) |
| 6 | [phase-6-prompt-engineering-beginner.md](docs/plan/phase-6-prompt-engineering-beginner.md): Prompt Engineering setup + Beginner |
| 7 | [phase-7-prompt-engineering-intermediate.md](docs/plan/phase-7-prompt-engineering-intermediate.md) |
| 8 | [phase-8-prompt-engineering-advanced.md](docs/plan/phase-8-prompt-engineering-advanced.md): Advanced + topic quality pass |
| 9 | [phase-9-rag-beginner.md](docs/plan/phase-9-rag-beginner.md): RAG setup, corpus, retrieval engine core + Beginner |
| 10 | [phase-10-rag-intermediate.md](docs/plan/phase-10-rag-intermediate.md) |
| 11 | [phase-11-rag-advanced.md](docs/plan/phase-11-rag-advanced.md): Advanced + topic quality pass |
| 12 | [phase-12-ai-agents-beginner.md](docs/plan/phase-12-ai-agents-beginner.md): AI Agents setup, world, agent engine core + Beginner |
| 13 | [phase-13-ai-agents-intermediate.md](docs/plan/phase-13-ai-agents-intermediate.md) |
| 14 | [phase-14-ai-agents-advanced.md](docs/plan/phase-14-ai-agents-advanced.md): Advanced + topic quality pass |
| 15 | [phase-15-ai-app-engineering-beginner.md](docs/plan/phase-15-ai-app-engineering-beginner.md): AI Application Engineering setup, Acme Assist product data, product engine core + Beginner |
| 16 | [phase-16-ai-app-engineering-intermediate.md](docs/plan/phase-16-ai-app-engineering-intermediate.md) |
| 17 | [phase-17-ai-app-engineering-advanced.md](docs/plan/phase-17-ai-app-engineering-advanced.md): Advanced + topic quality pass |
| 18 | [phase-18-ai-eval-security-beginner.md](docs/plan/phase-18-ai-eval-security-beginner.md): AI Evaluation & Security setup, test material, eval & security engine core + Beginner |
| 19 | [phase-19-ai-eval-security-intermediate.md](docs/plan/phase-19-ai-eval-security-intermediate.md) |
| 20 | [phase-20-ai-eval-security-advanced.md](docs/plan/phase-20-ai-eval-security-advanced.md): Advanced + topic quality pass |
| 21 | [phase-21-ai-observability-beginner.md](docs/plan/phase-21-ai-observability-beginner.md): AI Observability setup, traffic day, observability engine core + Beginner |
| 22 | [phase-22-ai-observability-intermediate.md](docs/plan/phase-22-ai-observability-intermediate.md) |
| 23 | [phase-23-ai-observability-advanced.md](docs/plan/phase-23-ai-observability-advanced.md): Advanced + topic quality pass + path complete |
| 24 | [phase-24-deploy.md](docs/plan/phase-24-deploy.md): deployment |
| 25 | [phase-25-lesson-videos-setup.md](docs/plan/phase-25-lesson-videos-setup.md): lesson videos, the shared kit |
| 26–46 | `docs/plan/phase-<N>-<topic>-<level>-videos.md`: one topic level of lesson videos per phase, in roadmap order. All follow [lesson-videos.md](docs/plan/lesson-videos.md); progress is in [docs/video-tracker.md](docs/video-tracker.md) |
| 47 | [phase-47-publish-lesson-videos.md](docs/plan/phase-47-publish-lesson-videos.md): the video player in the app, and the videos already on YouTube linked to their lessons |
| 48–52 | `docs/plan/phase-<N>-publish-<topics>.md`: one batch of videos per phase and quota day, uploaded to YouTube as public and linked to their lessons. All follow [publishing-videos.md](docs/plan/publishing-videos.md) |

**Content source of truth:** one file per topic in [docs/curriculum/](docs/curriculum/) has every lesson's explanation, animation, game and checks: [llm-fundamentals.md](docs/curriculum/llm-fundamentals.md), [prompt-engineering.md](docs/curriculum/prompt-engineering.md), [rag.md](docs/curriculum/rag.md), [ai-agents.md](docs/curriculum/ai-agents.md), [ai-app-engineering.md](docs/curriculum/ai-app-engineering.md), [ai-eval-security.md](docs/curriculum/ai-eval-security.md), [ai-observability.md](docs/curriculum/ai-observability.md). [docs/curriculum/ai-developer-path.md](docs/curriculum/ai-developer-path.md) lists the path's topics, which come from Pathfinder's `data/roadmap.ts`.

**Lesson video folders:** every lesson video project is saved in `C:\Users\Zeeshan\.explainroo\videos\aiquest\<topic>\<level>\<lesson-slug>\`, for example `C:\Users\Zeeshan\.explainroo\videos\aiquest\rag\intermediate\metadata-filtering\`. `<topic>`, `<level>` (`beginner`, `intermediate` or `advanced`) and `<lesson-slug>` are the parts of the lesson's `LessonId`. Create projects with `node videos/_ai-quest/new-video.mjs <topic> <level> <lesson-slug>` from `C:\Users\Zeeshan\.explainroo`, which uses this structure; never put one directly in `videos\`. The shared kit stays in `videos\_ai-quest\`. The plans of Phases 25 to 33 still show the old `videos\<topic>\<lesson-slug>` paths.

**Lesson video examples:** a video must not show answers to its lesson's game. Before writing the script, read the game's config and data (`components/games/<gameId>/` and the topic's files in `data/topics/`), then use different examples in the video, the "Your turn" question included. This also applies when the lesson or its in-app animation uses the same example as the game: make up a new one and compute its values with the app's code. Note in the video's `facts.md` that the examples were checked against the game.

## Locked decisions
- **Name:** AI Quest.
- **Scope:** the AI Developer path, without the foundation phases (Programming, Math, ML). v1 is the landing page plus LLM Fundamentals.
- **Levels:** each topic's subtopics are **split across** Beginner, Intermediate and Advanced (not the same subtopics repeated at each level).
- **Lesson anatomy (every lesson):** **Explain** (a few sentences) → **See it** (an animation) → **Play it** (a mini-game) → **Checks** (inline questions) → **Key terms** recap. Each level ends with a 10-question **review quiz**.
- **Animations:** "animated GIFs" are built in code as SVG plus the `motion` library, not GIF files. Each one loops, has play/pause, and becomes a static frame when reduced motion is on.
- **Gamification is light:** progress bars, ticks, review scores and mini-game best scores. **No XP, streaks or badges.**
- **No hard locks:** every level and lesson is open from the start. Progress *suggests* the next lesson and never gates it, the same rule as Pathfinder.
- **Persistence:** localStorage only (zustand `persist`), with no accounts and no backend in v1. The data model must stay ready for accounts and sync later: stable IDs and timestamps on every entry.
- **No live LLM calls** in v1. Every interactive runs in the browser, and illustrative numbers are labelled as illustrative.
- **Look:** a sibling of Pathfinder. Light, friendly and rounded, using Pathfinder's palette with developer green as the main accent.
- **Hosting:** the Coolify VPS at **https://aiquest.zeeshanai.cloud** (live since Phase 24), auto-deployed from GitHub Actions like Pathfinder. See the README's Deployment section.
- **Cross-links:** AI Quest links to Pathfinder. "Learn in depth →" links from Pathfinder to AI Quest are a later follow-up in the Pathfinder repo.

## Stack
- Next.js 16 (App Router, TypeScript, Turbopack) and Tailwind v4 through `@tailwindcss/postcss`, with design tokens in `app/globals.css` `@theme`.
- `zustand` (persist), `motion` (animations), `lucide-react` (icons).
- `@next/mdx` for lesson bodies (from Phase 2).
- `gpt-tokenizer` (o200k_base, loaded lazily) for real tokenization in the browser. It is labelled "GPT-4o tokenizer; other models tokenize differently".
- Vitest for logic tests.
- Fonts: **Instrument Sans** for UI and **Geist Mono** for tokens and code, both through `next/font/google`.
- Self-hosted Umami analytics, gated on `NEXT_PUBLIC_UMAMI_SCRIPT_URL` / `NEXT_PUBLIC_UMAMI_WEBSITE_ID`. Custom events go through `track()` in `lib/analytics.ts`.
- Env vars are all optional: the two Umami ones, `NEXT_PUBLIC_SITE_URL` and the four server-only feedback-form ones (`N8N_WEBHOOK_URL`, `N8N_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`; never `NEXT_PUBLIC_`). `.env.example` is committed to a public repo, so its values stay blank; real values go in `.env.local`.
- **Cache Components stays off** (`next.config.ts`): pages are statically generated and `/learn/[topic]` relies on `dynamicParams = false`.
- Scripts: `npm run lint`, `npm run typecheck` (runs `next typegen` first), `npm test`, `npm run build`. Tests run in node; a test that needs the DOM starts with `// @vitest-environment jsdom`.
- UI primitives are in `components/ui/` (`Button`, `Card`, `Pill`/`LevelPill`, `ProgressBar`, `ProgressRing`, `Container`, `SectionHeading`, `PathfinderLink`, `CodeBlock`, `Logo`, `Header`, `Footer`).

## Routes
| Route | Purpose | Phase |
|---|---|---|
| `/` | Landing page | 1 |
| `/learn` | AI Developer path: 7 topic cards (`live` or `soon`) | 1 |
| `/learn/[topic]` | Topic hub: levels, lessons, progress, Continue | 2 (LLM Fundamentals placeholder in 1) |
| `/learn/[topic]/[level]/[lesson]` | Lesson player (pages generated statically) | 2 |
| `/learn/[topic]/[level]/review` | Level review quiz | 2 |
| `/learn/[topic]/arcade` | Replay any mini-game outside its lesson | 4 |
| `/progress` | Progress dashboard with export/import/reset | 4 (placeholder in 1) |
| `/about` | What AI Quest is, how a lesson works, data and analytics, accuracy note (linked from the footer, in the sitemap) | 24 |
| `/contact` | Feedback form (name, email, message) posted through `/api/contact` to an n8n webhook; the footer's "Send feedback". Dynamic, because it reads `searchParams` | post-24 |

The routes are generic by `[topic]`. `generateStaticParams` builds only topics with `status: 'live'` in `data/curriculum.ts`; every other topic ID returns a 404. All seven topics are live: `llm-fundamentals`, `prompt-engineering`, `rag`, `ai-agents`, `ai-app-engineering`, `ai-eval-security` and `ai-observability`, all complete. A live topic may be partly written (`available: false` lessons): don't link to those, and don't call a topic complete until every planned lesson is.

**Metadata:** every page sets a `title`, `description` and canonical, and **no `openGraph`**: the layout leaves social titles to be filled from the page's own, and share images come from the `opengraph-image.tsx` files. `sitemap.ts` and the share cards are built from the topic registry.

## Contracts (keep stable; changing one is a Decisions-log entry)
**IDs**
- `TopicId`: kebab-case slug, for example `llm-fundamentals`. Each topic also stores its Pathfinder `pathfinderPhaseId` (for example `dev-llm-lighthouse`) for cross-linking.
- `LevelId`: `'beginner' | 'intermediate' | 'advanced'`.
- `LessonId`: `` `${topicId}/${levelId}/${slug}` ``, for example `llm-fundamentals/beginner/tokens`. The lesson slug is also the URL segment. **Never rename a shipped ID**; add a migration instead.
- `GameId`: kebab-case, for example `token-ninja`. `ReviewId`: `` `${topicId}/${levelId}` ``.

**Data files**
- `data/types.ts`: the shared types above plus `LessonMeta`, `TopicMeta`.
- `data/curriculum.ts`: the AI Developer path topics in roadmap order. A topic can set its own `levelTaglines`; read them with `levelTagline(topic, level)`.
- `data/scenarios/acme.ts`: the Acme Outdoor facts that topics share as their running example. Import them; don't restate them.
- `data/topics/rag/{corpus,questions,indexes,extractions,evaluation}.ts`: RAG's knowledge base, question bank, searchable chunk sets, messy raw extractions and the retrieval test set with its configurations. Import them only from lazily loaded code (animations, game logic). After editing a sentence, run `UPDATE_TOKENS=1 npx vitest run data/topics/rag`.
- `lib/rag/`: the retrieval engine (toy embedding, chunking, vector and BM25 keyword search, fusion, a toy reranker, metrics, `pipeline.ts` for a whole configuration, text cleaning, a graph index, metadata filters). Every rank, score and verdict a learner sees is computed by it, never hand-written.
- `data/topics/ai-agents/{world,tools,tasks}.ts`: the Acme ops world (fixed "today", never the real clock), the agent's tools, and the task bank with its scripted policies (format at the top of `tasks.ts`). `{plans,chats,flows,routes,failures,approvals}.ts` hold the Intermediate level's authored material and `{graphs,team,mcpServer,web,research}.ts` the Advanced level's. `web_search` and `fetch_page` are `WEB_TOOLS` in `web.ts`, apart from `TOOLS`. Import them all only from lazily loaded code.
- `lib/agents/`: the agent engine (tool calls and argument checks, the loop and its stop rules, structured state, checkpoints, token estimates, plans, memory, workflows, routing, retries, approval with pause and resume, state graphs, multi-agent handoffs, MCP messages and the research pipeline). Every tool result, verdict and stop reason a learner sees is computed by it.
- `data/topics/ai-app-engineering/product.ts`: Acme Assist, the multi-tenant product (fixed "now", never the real clock): tenants, plans, users, the role policy, endpoints and their schemas. `server.ts` wires it to the engine, `outages.ts` holds the providers' failure schedules and `demos.ts` what the animations play. `traffic.ts` (seeded burst, ingestion jobs, request logs, the day of 30 users) and `cacheQuestions.ts` (stored and incoming questions with toy vectors) feed the Intermediate games. `tenancy.ts` (the in-memory tables and Tenant Guard's six code paths), `evalSet.ts` (the 40-request evaluation set with token segments and stored labels, and the Route Planner and Budget Cutter targets), `incidentDay.ts` (the gateway's incident day) and `launch.ts` (launch day's six incidents and the six stages' options) feed the Advanced games. Import them all only from lazily loaded code.
- `lib/appeng/`: the product engine (the request pipeline and breaking-change detector, server-sent events, the error taxonomy and fallback chain, toy tokens and API keys, permissions, for the Intermediate level a discrete-event simulator, a job queue, an exact cache, a semantic cache and rate limiters, and for the Advanced level a tenant database with row-level security, a model router, a gateway, the cost levers and launch day). Every status code, verdict, latency, hit rate, leaked row, route, cost and parsed event a learner sees is computed by it.
- `data/topics/ai-eval-security/{cases,judgeLabels,attackBank}.ts`: the reply test set (30 cases with graders and stored replies from two versions), the scripted judge's stored verdicts and labelled samples, and the Beginner attack bank (direct injections, described jailbreak attempts, the 30-attempt red-team set, the 40-message guardrail set). The Intermediate material is in `answers.ts` (claims with their sources, the 20-question set with two prompt versions), `ragDoctor.ts` (RAG's test set with two configurations and two answer prompts), `mailAgent.ts` (content with tagged hidden instructions and the email agent's six tasks), `leakage.ts`, `access.ts` and `isolation.ts` (context blocks with provenance and the five extraction attempts; the eight AI-path requests, the draft suite and three seeded bugs; canaries per tenant and surface with the builds probed). The Advanced material is in `agentRuns.ts` (six agent runs to grade, three agents' stored runs, 20 tool-call test steps, the Call Auditor cases, four traces and three match-mode tasks), `abuse.ts` (five attacks on the ops agent, the third-party tool description and the shop facts the tool layer needs), `permissions.ts` (eight everyday tasks and five attacks for the permission profiles) and `releases.ts` (54 cases in five suites, the baseline, four candidate releases). Attacks are paraphrased, harmless and aimed at Acme's own rules, with `.example` addresses only. Replies, judge verdicts, classifier scores and whether the simulated model is fooled are authored and labelled Illustrative. Import them only from lazily loaded code.
- `lib/evalsec/`: the evaluation and security engine (graders, scores per category, coverage, duplicates and the few-shot leak check; the judge's rubric, agreement, swap and length tests; susceptibility and impact computed from the app's design; attack success rate per technique; real PII detectors with a Luhn check, canary, link and schema checks, and the guardrail runner; for the Intermediate level `claims`, `ragEval`, `indirect` (the email agent's tools, scenarios and the trifecta check, run through `lib/agents/runtime.ts`), `leakage`, `access` and `isolation`) and for the Advanced level `agentEval` (end-state grading, pass@k and pass^k, tool-call matching with a rule per argument, trajectory checks and match modes), `agentAttacks` (the abuse tool layer with its limits, allowlists and audit log, run through `lib/agents/runtime.ts` with an obedient policy), `privilege` (permission profiles, task success and blast radius) and `regression` (case-level diffs over repeated runs, flaky cases, gates and the release decision). Every score, agreement, impact, leak, block, access decision, probe result and target a learner sees is computed by it.
- `data/topics/ai-observability/{shop,traffic,traces,tickets}.ts`: the ops world on the traffic day (2026-11-23, simulated clock) with its scripted agent runs and the knowledge index; the traffic day's configuration (seed, request mix, stored replies, incident schedule; `trafficDay()` generates it once per session); the Beginner games' traces, agent runs and retrieval cases; support tickets that quote request IDs from the day (a test holds them to it, so changing the day's config means updating them). The Intermediate material is in `incidents.ts` (the judge's stored verdicts, the objective, the day's four alert incidents and the alert rule levels, two weeks of spend with three cost incidents, the spend spikes, the provider's usage report and the three slow spells) and `collector.ts` (the sampling settings, budget and targets). The Advanced material is in `conventions.ts` (ad-hoc spans, their mapping and the flawed spans), `toolRuns.ts` (a week of agent runs, the runs replayed and the four fixes), `auditLog.ts` (the disputed refund's chained log and the events to sort) and `nightShift.ts` (the six stages and the night's input). Changing the day moves what these compute: `intermediate.test.ts` holds what the games rely on. Import them only from lazily loaded code.
- `lib/obs/`: the observability engine (W3C trace IDs and `traceparent`, span trees, validation, self time, the critical path and waterfall layout; spans recorded from the earlier engines with a content-capture policy; structured logs, queries, fingerprints and redaction; the traffic day generator, which builds a request's spans on demand with `traceOf`; for the Intermediate level `metrics` (percentiles, histograms, the slice that explains a slow spell), `spend` (cost per token row, spike causes, reconciliation), `outcomes` (success rules, the judged sample, objectives and burn rate), `alerts` (rules over time, scored against labelled incidents) and `otel` (samplers, processors, OTLP shape, the Collector with tail sampling) and for the Advanced level `semconv` (the GenAI conventions as data, validator, mapper and a conventions-only view), `toolLog` (records, checks, queries and replay through `lib/agents/runtime.ts`), `audit` with `sha256` (the hash chain and its verification) and `incident` (a telemetry setup run against the night's six incidents)). The traffic is simulated; every span, path, diagnosis, query result, percentile, cost, outcome, alarm, sampling decision, convention check, replay, chain verdict and incident outcome a learner sees is computed by it. Model, tool and agent attribute names come from `FACTS.genaiSemconv`.
- `lib/latency.ts`: the timing model of one model call, shared by Latency Race, AI Application Engineering and AI Observability.
- `data/topics/<topicId>.ts`: the topic manifest: `LessonMeta { id, slug, level, order, title, summary, minutes, roadmapTopics[], gameId, animation, available }` for every lesson. Metadata only, safe to import on the client.
- `data/topics/index.ts`: the topic registry (`lessonsFor`, `levelLessons`, `findLesson`, `lessonHref`, `reviewHref`).
- `data/topics/loaders.ts` (server only): the MDX loader map (`level/slug` → `import('@/content/...mdx')`) and `REVIEWS`.
- `data/topics/<topicId>/reviews/<level>.ts`: review questions: `ReviewQuestion` = `Question` (in `data/types.ts`: `mcq`, `true-false`, `order`, `match`, `estimate`) plus `id` and the `lesson` slug. Any `Question` may carry `exhibits: { label, code }[]`, shown as code blocks under it.
- `data/games.ts`: every `GameId` with its display name.
- `data/videos.ts`: `VIDEOS: Partial<Record<LessonId, { youtubeId, seconds }>>`, the lessons' public YouTube videos in roadmap order. Read it with `videoFor(lessonId)`, on the server only. Never edit the entries by hand: after an upload, run `node videos/_ai-quest/link-videos.mjs` from `C:\Users\Zeeshan\.explainroo`, which checks each public, finished video with YouTube and writes its entry and its row in `docs/video-tracker.md` (one entry per line; the script reads that format). It never changes or removes an entry.
- `data/facts.ts`: figures that change quickly (context sizes, prices, model names) with an `asOf` date. Lessons read these values instead of hard-coding them.

**Lesson MDX** (`content/<topicId>/<level>/<nn>-<slug>.mdx`)
- The body is a sequence of top-level `<Step kind="explain|animation|game|check|recap" title="…">` blocks, with string `kind` and `title`.
- `lib/mdx/remark-step-index.mjs` adds `index` and `count` to each `Step` and exports `steps: { kind, title, checks? }[]` from the module (it first merges each run of consecutive `check` steps into one "Check your understanding" step holding a `<CheckSet>`, which shows the questions one at a time; `checks` is the question count, absent for one), which the player and the hub read. `next.config.ts` names the plugin by **absolute path**: `@next/mdx` resolves the string from the MDX file's folder.
- Lesson files use these without importing: `Step`, `Check`, `Callout`, `Analogy`, `KeyTerms`, `Reveal`, `<Animation name="…" />`, `<Game id="…" />` (registered in `mdx-components.tsx`). Markdown links work too: internal ones go through `next/link`.
- In the lesson files, a `check` step holds exactly one `<Check>` and other steps hold none (the merge happens at compile time). `data/topics/topics.test.ts` enforces the lesson anatomy for every live topic (a new topic adds its level sizes to `SIZES`).
- `LessonPlayer` reveals the steps one after another: Continue shows the next step and scrolls to it, and earlier steps stay readable.
- There is no Continue button: the next step opens by itself (after a short pause) once the end of the current one scrolls into view, with no scrolling jump. A `check` step has to be answered correctly before the next step opens. A wrong answer shows the explanation and lets the learner retry; after two wrong tries "Show the answer" also unlocks. Only the **first try** counts towards accuracy. Reviews give one try per question.
- A `game` step unlocks Continue after the game is finished once **or** after "Skip for now". Games never block a lesson.
- The lesson counts as complete when the last step is reached.
- `LessonVideo` (`components/lesson/LessonVideo.tsx`) is the "Prefer to watch?" card between `LessonHeader` and `LessonPlayer`, shown only when the lesson has a video. Nothing is requested from YouTube before the click, so never use a YouTube thumbnail, script or preconnect. The click swaps the card for a focused `youtube-nocookie.com` iframe and sends the Umami event `video-play { lessonId }`. Watching doesn't change lesson progress. `/about` describes this.
- The "Lesson complete" card asks for feedback, sent as the Umami event `lesson-feedback { lessonId, rating: 'up' | 'down', reason }`, where `reason` is `too-easy`, `too-hard`, `confusing`, `loved-game` or `none`. One event per rating.

**Progress store** (`store/progress.ts`, key `ai-quest-progress` in `lib/storageKeys.ts`, starting at `version: 1`)
```ts
lessons:  Record<LessonId, { stepReached: number; startedAt: string; completedAt?: string;
                             firstTryCorrect: number; checksTotal: number; updatedAt: string }>
reviews:  Record<ReviewId, { best: number; total: number; lastScore: number; takenAt: string }>
games:    Record<GameId,   { best: number; max: number; plays: number; updatedAt: string }>
lastLesson: LessonId | null
settings: { reducedMotion: 'system' | 'on' | 'off'; sound: boolean }
```
- Follow Pathfinder's persist/version/migrate/merge/partialize pattern, and have `merge` drop IDs that are no longer known.
- The store writes through `lib/safeStorage.ts`, which falls back to memory when localStorage is blocked or full (the header area then shows a notice). Don't call `localStorage` directly.
- Actions: `markStep(lessonId, step)`, `recordCheck(lessonId, firstTryCorrect)`, `completeLesson(lessonId)`, `recordReview(reviewId, score, total)`, `recordGame(gameId, score, max)`, `setSetting(key, value)`, `resetProgress()` (keeps settings), `exportProgress(): string`, `importProgress(json): { ok: true } | { ok: false; error: string }` (replaces all progress). `recordCheck` does nothing once the lesson has `completedAt`, so replays don't change accuracy. Checks are answered in order, so the player only records a check whose position among all the lesson's questions (`checkOrdinal`, counting a merged step's questions) is `>= checksTotal` (no double counting after a reload).
- Data types, validation (`sanitizeProgress`) and import preview (`parseProgressExport`) are in `lib/progressSchema.ts`. The known-ID sets are in `data/knownIds.ts`; a kind with no set keeps every ID.
- The export file is `{ app: 'ai-quest', version: 1, exportedAt, data }`.
- Derived values (topic %, level %, suggested next lesson, Continue target) go in `lib/progress.ts` as pure functions with tests.

**Game contract** (`components/games/kit`)
- Every game is a client component typed `GameProps { onComplete(result: { score: number; max: number }): void; mode: 'lesson' | 'arcade' }`.
- It is wrapped in `GameShell`, which provides the intro, the how-to, the result screen, the best score and Play again.
- Reuse the kit before writing a control: `BinSorter` (cards into bins), `Choice` (one of many), `PickOne` (one question, one try), `PickRounds` (a run of those, 1 point each), `Slider`, `ProgressDots`, `GameButton`.
- `GameShell` records the result through `recordGame`.
- Each game is registered in `components/games/registry.ts` as a `GameDefinition { intro, howTo, max, Component, AfterPlay? }`; its pure logic and `config.ts` live in `components/games/<gameId>/`. The registry loads with every lesson, so it must not import code or data that should stay lazy: a game whose logic imports `lib/` or `data/` keeps `MAX_SCORE` in its own `max.ts`, and the registry imports only that.
- Games are loaded lazily (`next/dynamic`).
- Games must work with mouse, touch and keyboard.
- Mark the button that moves on with `data-focus-next`: `GameShell` sends focus there when the pressed button disappears (`hooks/useKeepFocus.ts`).
- Show answers with the kit's `Feedback`, which reads itself to screen readers, so don't wrap it in a live region. Use `announce()` (`lib/announce.ts`) for results shown any other way.
- Color is never the only signal.

**Animation contract** (`components/anim`)
- Every animation renders inside `AnimFrame`, which provides the caption, play/pause/replay, the optional "Illustrative" tag, a reduced-motion static frame, and pausing when off-screen.
- `AnimFrame { label, caption, illustrative?, frames, frameMs?, staticFrame?, children: (frame, { isStatic, playing }) }`. The animation draws one frame; the frame owns the clock. Run extra CSS loops only while `playing`.
- Animations are registered by name in `components/anim/Animation.tsx` and built with HTML or SVG plus `motion`.
- Show a removed or inactive item with a line-through or soft text, not by fading it: faded text fails contrast.

## Hydration rule (Next.js)
- Lesson text is rendered on the server for SEO.
- Anything that reads the progress store, `localStorage`, `Date.now()`, `Math.random()` or `window` must not run during the server render or the first client render. Gate it behind `useHydrated()` (`hooks/useHydrated.ts`), or load it with `dynamic(..., { ssr: false })` from a client component.
- Games seed their randomness after mount.
- For motion, read `useReducedMotionPref()` (`hooks/useReducedMotionPref.ts`), which applies the in-app setting over the system preference.
- Real tokenization goes through `tokenize()` in `lib/tokenizer.ts`: one entry per token; `part` marks a token that holds only part of a character. The landing demo starts from stored sample tokens (`components/landing/samples.ts`), so the tokenizer downloads only when someone types.
- If buttons render but do nothing and there are no errors, suspect a hydration mismatch first.

## Design
- **Base:** white page, ink `#1f1c2c`, soft text `#5f5a72`, lines `#e3e2ea`, 10–16px radius, soft shadows, focus ring `#8b74cf`. This follows Pathfinder's landing page (`components/landing/ChoosePath.tsx`).
- **Brand accent:** developer green, base `#7fd99a`, light `#c4f0cf`, dark `#45b06a`, saturated `#38c86b`.
- **Level colors:**
  - Beginner: green, light `#c4f0cf`, dark `#45b06a`.
  - Intermediate: warm, base `#ffc078`, light `#ffe0b5`, dark `#e8954a`.
  - Advanced: lavender, base `#b9a3ee`, light `#ddd2fa`, dark `#8b74cf`.
- Category tints come from Pathfinder's `CATEGORY_TINTS`.
- **Feel:** playful in the interactives, calm in the reading text (about 68ch measure, generous line height).
- Mobile-first. Touch targets are at least 44px.
- Respect `prefers-reduced-motion`, and the in-app setting overrides it. The `motion-safe` / `motion-reduce` variants are redefined in `app/globals.css` to follow that setting too.

## Content rules
- Topic and subtopic **names** come from Pathfinder's roadmap (`data/roadmap.ts`) and are not invented. The explanations, analogies, games and questions are authored content and follow [docs/curriculum/](docs/curriculum/).
- Write for a developer who is new to AI: plain words, one idea per step, concrete examples. Avoid hype.
- Be accurate. Hedge figures that change quickly and keep them in `data/facts.ts`. Label simulated numbers as "Illustrative".
- Tokenizer demos say which tokenizer they use.

## Reusable Pathfinder code (copy and adapt; there is no shared package)
Base path: `E:\Projects\Claude Code\4_Others\Roadmaps\`
| What | File |
|---|---|
| Palette | `lib/palette.ts` (`TRACK_COLORS`, `CATEGORY_TINTS`) |
| Persisted store pattern | `store/progress.ts`, `lib/storageKeys.ts` |
| Developer path content | `data/roadmap.ts` (LLM Fundamentals is at about lines 437–487; the other Developer phases follow it) |
| Temperature / top-p sim | `components/minigames/sims/Temperature.tsx` (`distribution()`), config `TEMPERATURE` in `data/sims.ts` |
| Attention sim | `components/minigames/sims/AttentionBeams.tsx` + its config in `data/sims.ts` |
| Sim/game UI kit | `components/minigames/sims/simKit.tsx` (Slider, Illustrative, SimCard), `components/minigames/kit.tsx` (Feedback, GameButton, ProgressDots), `components/minigames/complete.ts` (shuffle, starsForAccuracy) |
| Landing visual language | `components/landing/ChoosePath.tsx`, `app/page.tsx` |
| Umami + metadata | `app/layout.tsx`, `lib/seo.ts` |
| Deploy workflow | `.github/workflows/deploy.yml` (Coolify deploy API with retries) |

When porting, remove Pathfinder's `MiniGameProps`, `PhaseId` and track coupling, and switch to AI Quest's `GameProps` and kit.

## Environment gotchas (Windows)
- The project path contains spaces (`AI Quest`). Quote paths in shell commands.
- `create-next-app` refuses a folder that isn't empty and a folder name with spaces or capitals. Scaffold in a temp folder named `ai-quest`, then copy the files in (see Phase 1).
- Don't use shell heredocs to write files. Use the Write/Edit tools.
- Vitest fails every test file ("failed to find the runner") when the working directory has a lowercase drive letter. Run `npm test` from `E:\…`.
- Turbopack needs MDX remark/rehype plugins given by **string name** with serializable options in `next.config.ts`.
- After editing `lib/mdx/remark-step-index.mjs`, the dev server keeps serving lessons compiled by the old plugin, even after a restart: Turbopack's dev cache is keyed on the lesson files, not the plugin. Stop the server, delete `.next`, and start it again. A production build is not affected.
- Next.js 16 has breaking changes compared with older versions. When in doubt, check the bundled guides in `node_modules/next/dist/docs/` (see `AGENTS.md`, which arrives with the Phase 1 scaffold) rather than memory.
