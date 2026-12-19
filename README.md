# AI Quest

**Master AI, one quest at a time.**

AI Quest is an interactive site that teaches the topics of an AI career roadmap in depth. Every lesson explains one idea in plain words, shows it as an animation, lets you play with it in a mini-game and checks what you took in.

It is the companion to [Pathfinder AI](https://pathfinder.zeeshanai.cloud): Pathfinder shows *what* to learn, AI Quest teaches it.

## What's in it

- **AI Developer path**, all seven topics open and six complete: **LLM Fundamentals** (15 lessons), **Prompt Engineering** (12 lessons), **Retrieval-Augmented Generation** (15 lessons), **AI Agents** (16 lessons), **AI Application Engineering** (15 lessons) and **AI Evaluation & Security** (17 lessons: test datasets, LLM-as-a-judge, prompt injection, jailbreaks, guardrails, hallucination testing, RAG evaluation, indirect prompt injection, sensitive data leakage, authorization, tenant isolation, agent task success, tool-call accuracy, trajectory evaluation, tool abuse, least privilege and regression testing). Each runs over Beginner, Intermediate and Advanced, every lesson has an animation and a game, and each level ends with a review. The last topic, **AI Observability**, is open with its Beginner and Intermediate levels (8 of 12 lessons: traces & spans, LLM & tool call tracing, retrieval tracing, error & request logs, latency, token usage & cost, success & failure rates and OpenTelemetry), built on a simulated day of production traffic.
- **Real tokenization** in the browser with the GPT-4o (`o200k_base`) tokenizer. Other simulations use made-up numbers and say so.
- **Progress** saved in your browser, with export, import and reset. No account, no backend and no calls to any AI model.
- Works with mouse, touch and keyboard, and respects reduced motion (there is also a setting on the progress page).

## Run it locally

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build (every page is generated statically) |
| `npm start` | Serves the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Route types, then `tsc` |
| `npm test` | Vitest |

## Environment variables

All are optional locally. Copy `.env.example` to `.env.local` to set them. `NEXT_PUBLIC_*` values are built into the pages, so rebuild after changing one.

| Variable | Used for | When unset |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, share images, `sitemap.xml`, `robots.txt` | `http://localhost:3000` |
| `NEXT_PUBLIC_UMAMI_SCRIPT_URL` | Self-hosted [Umami](https://umami.is) script | No analytics |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Umami website ID | No analytics |
| `NEXT_PUBLIC_FEEDBACK_EMAIL` | The footer's "Send feedback" mail link | The link is hidden |

With Umami set up, each lesson rating is sent as a `lesson-feedback` event with `lessonId`, `rating` (`up` or `down`) and `reason` (`too-easy`, `too-hard`, `confusing`, `loved-game` or `none`). No personal data is sent.

## Project structure

```
app/                      routes, share images, sitemap, robots, manifest
components/
  lesson/                 lesson player, steps, checks, feedback
  anim/                   one file per animation, inside AnimFrame
  games/                  kit/ (shell, feedback, controls) and one folder per game
  ui/                     buttons, cards, header, footer
content/<topic>/<level>/  lessons as MDX
data/                     curriculum, lesson manifests, reviews, game names, changing facts,
                          shared scenarios and the RAG knowledge base
lib/                      progress, sampling, tokenizer, the retrieval engine (rag/) and other logic
store/progress.ts         saved progress (zustand, localStorage)
docs/                     curriculum and build plan
```

Built with Next.js (App Router), TypeScript, Tailwind CSS, MDX, `motion` and `zustand`.

## Adding a topic

Routes are generic, so a topic is data and content.

1. Write its curriculum in `docs/curriculum/<topic>.md`.
2. Add the lesson manifest, `data/topics/<topic>.ts`, and register it in `data/topics/index.ts`.
3. Write the lessons in `content/<topic>/<level>/<nn>-<slug>.mdx`, and one review per level in `data/topics/<topic>/reviews/`. Register both in `data/topics/loaders.ts`.
4. Add each animation to `components/anim/` and register it in `Animation.tsx`.
5. Add each game to `components/games/<gameId>/`, its name to `data/games.ts` and its entry to `components/games/registry.ts`.
6. In `data/curriculum.ts`, set the topic to `status: "live"` with its `lessonCount`.
7. Extend `data/topics/topics.test.ts` to cover the new files, and update `CONTENT_UPDATED` in `lib/seo.ts`.

The sitemap, share images, progress page, arcade and saved-progress checks pick the topic up from these.

A lesson is a series of `<Step>` blocks: 8 to 12 of them, starting with an explanation and ending with key terms, with one animation, one game and two or three checks. The rules for games, animations and stable IDs are in [CLAUDE.md](CLAUDE.md).

Figures that change quickly (prices, context sizes, model names, API field names) belong in `data/facts.ts` with the month they were checked.

## Links

- Pathfinder AI: https://pathfinder.zeeshanai.cloud
- Curriculum: [docs/curriculum/](docs/curriculum/)
- Build plan and status: [docs/plan/](docs/plan/), [status.md](status.md)
