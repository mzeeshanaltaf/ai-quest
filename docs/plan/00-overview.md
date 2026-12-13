# AI Quest: Overview

> The big picture for all phases. The rules and contracts are in [CLAUDE.md](../../CLAUDE.md), the lesson content is in [docs/curriculum/](../curriculum/), and the per-session work is in the phase files next to this one.

## Why
Pathfinder AI (https://pathfinder.zeeshanai.cloud) maps *what* to learn for each AI role, using bite-sized topics on floating islands. Learners then need a place to learn each topic **in depth**, in a way that stays engaging: plain explanations, animations, games and quick checks, at three levels, with visible progress. AI Quest is that place.

## v1 scope
- **Landing page:** what AI Quest is, how lessons work, a live token demo, the AI Developer path preview and the link to Pathfinder.
- **AI Developer path page:** 7 topics, with **LLM Fundamentals** live and the others marked "Coming soon".
- **LLM Fundamentals** in full: 15 lessons over 3 levels (Beginner 5, Intermediate 6, Advanced 4), each with an explanation, an animation and a mini-game, plus 3 level reviews.
- **Progress tracking** in localStorage, with a dashboard and export/import.

Deployment to the Coolify VPS comes after all the AI Developer topics are built.

**Not in v1:** the foundation phases, the other topics, accounts and sync, live LLM calls, XP/streaks/badges, and changes to the Pathfinder repo.

## Decisions taken with the user (2026-12-12)
| Question | Decision |
|---|---|
| Name | AI Quest |
| Progress | Local first; accounts later |
| Hosting | Coolify VPS subdomain (proposed `quest.zeeshanai.cloud`) |
| Live LLM | None in v1; everything simulated in the browser |
| Gamification | Light (progress and quizzes) + concept mini-games |
| Look | Sibling of Pathfinder |
| Levels | Subtopics split across levels |
| Cross-links | AI Quest → Pathfinder now; Pathfinder → AI Quest later |
| Lesson anatomy | Every lesson: a few sentences of explanation + an animation (where it helps; in practice every lesson has one) + an interactive game |

## Architecture at a glance
```
app/                                   routes (see CLAUDE.md), layout, globals.css (@theme tokens)
components/ui/                         Button, Card, Pill, ProgressBar, ProgressRing, Logo, Header, Footer
components/landing/                    landing sections + TokenChipper
components/lesson/                     LessonPlayer, Step, Check, Callout, Analogy, KeyTerms, Reveal, LessonNav, LevelReview
components/anim/                       AnimFrame + one file per animation
components/games/                      kit/ (GameShell, Feedback, …) + one folder per game
content/llm-fundamentals/<level>/      lesson MDX
data/                                  types, curriculum, topics/<topic>.ts (+ reviews), facts
lib/                                   progress selectors, sampling, tokenizer, seo, storageKeys, palette
store/progress.ts                      zustand persist store
hooks/useHydrated.ts, hooks/useReducedMotionPref.ts
```

## Phases
| # | Phase | Outcome |
|---|---|---|
| 1 | Scaffold & landing | App runs. Design system, landing page with a live token demo, `/learn` path page, progress store with tests, placeholders for the hub and `/progress` |
| 2 | Lesson engine & Beginner | MDX lesson pipeline, LessonPlayer/Check/AnimFrame/GameShell, topic hub, 5 Beginner lessons with 5 animations and 5 games, Beginner review |
| 3 | Intermediate level | 6 lessons, animations and games (including ported *Turn the Dial*), sampling library, Intermediate review |
| 4 | Advanced level & progress | 4 lessons, animations and games (including ported *Attention Beams*), Advanced review, `/progress` dashboard, arcade |
| 5 | Polish | Content and accuracy pass, accessibility and mobile, performance, SEO/OG, error states, per-lesson feedback, README |
| 6 | [Prompt Engineering: setup & Beginner](phase-6-prompt-engineering-beginner.md) | Two live topics; manifest for 12 lessons; 4 Beginner lessons, animations and games; Beginner review |
| 7 | [Prompt Engineering: Intermediate](phase-7-prompt-engineering-intermediate.md) | 4 structured-output lessons, JSON Schema validator, Pydantic simulator, Intermediate review |
| 8 | [Prompt Engineering: Advanced](phase-8-prompt-engineering-advanced.md) | 4 lessons ending in the support-assistant capstone, Advanced review, quality pass for the topic |
| 9 | [RAG: setup & Beginner](phase-9-rag-beginner.md) | Three live topics; manifest for 15 lessons; Acme knowledge base; retrieval engine core; 5 Beginner lessons, animations and games; Beginner review |
| 10 | [RAG: Intermediate](phase-10-rag-intermediate.md) | 5 lessons on real documents and vector stores; text cleaning, ANN graph search and filters in the engine; Intermediate review |
| 11 | [RAG: Advanced](phase-11-rag-advanced.md) | 5 lessons ending in the knowledge-assistant capstone; BM25, fusion, reranking and metrics; Advanced review; quality pass for the topic |
| 12 | [AI Agents: setup & Beginner](phase-12-ai-agents-beginner.md) | Four live topics; manifest for 16 lessons; Acme ops world and tools; agent engine core (tools, loop, state); 5 Beginner lessons, animations and games; Beginner review |
| 13 | [AI Agents: Intermediate](phase-13-ai-agents-intermediate.md) | 6 lessons on keeping agents on track; plans, memory, workflows, routing, retries and approval in the engine; Intermediate review |
| 14 | [AI Agents: Advanced](phase-14-ai-agents-advanced.md) | 5 lessons ending in the research-agent capstone; graph and handoff runners, in-memory MCP, research pipeline; Advanced review; quality pass for the topic |
| 15 | [AI Application Engineering: setup & Beginner](phase-15-ai-app-engineering-beginner.md) | Five live topics; manifest for 15 lessons; Acme Assist product data; shared latency model; product engine core (API pipeline, SSE, errors, auth, permissions); 5 Beginner lessons, animations and games; Beginner review |
| 16 | [AI Application Engineering: Intermediate](phase-16-ai-app-engineering-intermediate.md) | 5 lessons on speed and load; simulator, job queue, caches, semantic cache and rate limiters in the engine; Intermediate review |
| 17 | [AI Application Engineering: Advanced](phase-17-ai-app-engineering-advanced.md) | 5 lessons ending in the production-SaaS capstone; tenancy, model routing, gateway, cost and launch-day modules; Advanced review; quality pass for the topic |
| 18 | [AI Evaluation & Security: setup & Beginner](phase-18-ai-eval-security-beginner.md) | Six live topics; manifest for 17 lessons; reply test set, judge labels and attack bank; eval & security engine core (datasets, judge, attacks, guardrails); 5 Beginner lessons, animations and games; Beginner review |
| 19 | [AI Evaluation & Security: Intermediate](phase-19-ai-eval-security-intermediate.md) | 6 lessons on what the AI reads; claim checks, RAG evaluation, indirect attacks, leakage, AI-path access tests and isolation probes in the engine; Intermediate review |
| 20 | [AI Evaluation & Security: Advanced](phase-20-ai-eval-security-advanced.md) | 6 lessons on agents, ending in regression testing as the release gate; agent eval, privilege and regression modules; Advanced review; quality pass for the topic |
| 21 | [AI Observability: setup & Beginner](phase-21-ai-observability-beginner.md) | Seven live topics, none left "soon"; manifest for 12 lessons; the seeded traffic day; observability engine core (traces, instrumentation, logs); 4 Beginner lessons, animations and games; Beginner review |
| 22 | [AI Observability: Intermediate](phase-22-ai-observability-intermediate.md) | 4 lessons on every request: latency, cost, success rates and OpenTelemetry; metrics, spend, outcomes, alerts and an in-memory Collector in the engine; Intermediate review |
| 23 | [AI Observability: Advanced](phase-23-ai-observability-advanced.md) | 4 lessons ending in "From black box to full visibility"; conventions, tool-log replay, hash-chained audit log and incident modules; Advanced review; quality pass for the topic; "Path complete" |
| X | [Deploy](phase-x-deploy.md) | Release check, Coolify deploy, domain, analytics. Numbered once the topic phases are done |

After deployment:
- Refine based on user feedback, in its own session.
- Add the "Learn in depth" links in Pathfinder.
- Optional accounts and sync: Better Auth + the shared Postgres on the VPS, merging local progress by timestamp.

## Adding a new topic later (the pattern v1 sets up)
1. Write `docs/curriculum/<topic>.md`, following the LLM Fundamentals format, and its phase plans (Prompt Engineering's three, `phase-6` to `phase-8`, are the template: setup + Beginner, Intermediate, Advanced + quality pass).
2. Add `data/topics/<topic>.ts` (manifest + loader map) and the review files.
3. Add the MDX under `content/<topic>/…`, the animations and the games.
4. Flip the topic to `status: 'live'` in `data/curriculum.ts`. The routes are generic by `[topic]` from Phase 2 on (see the Phase 2 note on route generality).
