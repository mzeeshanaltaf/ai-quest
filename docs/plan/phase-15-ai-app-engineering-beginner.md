# Phase 15: AI Application Engineering, topic setup & Beginner level

**Goal:** open the fifth topic. Make the app run with **five live topics**, add the AI Application Engineering manifest (all 15 lessons' metadata), build the shared **Acme Assist** product data (tenants, users, roles, plans, endpoints) and the core of the **product engine**, and build the **5 Beginner lessons**, each with its explanation, animation and game, plus the Beginner review.

## Read first
- [CLAUDE.md](../../CLAUDE.md), especially the Contracts and the Hydration rule.
- [status.md](../../status.md): the Phase 2 "how to add a lesson / animation / game" checklists, the Phase 6–14 handoff notes (multi-topic engine, `BinSorter`, `Choice`, `data/scenarios/acme.ts`, `lib/jsonSchema.ts`, the `lib/rag/` and `lib/agents/` APIs), and the **quality bar for each new topic** in the Phase 5 notes.
- [docs/curriculum/ai-app-engineering.md](../curriculum/ai-app-engineering.md): "Topic hub copy", "Lesson map", "The running example", "The product engine", "General game rules" and the whole **Beginner** section.
- One complete AI Agents lesson with its animation and game, to match structure and tone (Phase 14's capstone is a good one).
- `components/games/latency-race/model.ts` and `config.ts` (the timing model that moves to `lib/latency.ts`), `components/games/call-builder/` (verdict picks computed by an engine, the model for Contract Check and Badge Check) and `lib/agents/retry.ts` (used by the fallback chain).
- Pathfinder: `data\roadmap.ts`, phase `dev-app-factory` (about lines 679–738), to check names and bites.

## Scope
**In scope:** the five-topic groundwork, the manifest, the Acme Assist product data, `lib/latency.ts` and the `lib/appeng/` core modules, `FACTS.streaming`, `FACTS.providerErrors`, `FACTS.auth` and `FACTS.webStack`, and Beginner content, animations, games and review.

**Out of scope:** Intermediate and Advanced content; the simulator, jobs, caches, rate limiters, tenancy, routing, gateway, cost and launch modules (Phases 16–17); the topic's full quality pass (Phase 17); deployment.

## Tasks
1. **Make the app run with five live topics**
   - `data/topics/ai-app-engineering.ts`: `LessonMeta` for all 15 lessons from the curriculum's lesson map. Only the Beginner lessons get `available: true`.
   - Register it in `TOPIC_LESSONS`, add its loaders and `REVIEWS` entry, set `status: "live"` and `lessonCount: 15` in `data/curriculum.ts`, and add the 15 GameIds to `data/games.ts`.
   - Walk every screen that lists topics with five live topics: `/learn`, the earlier hubs (AI Agents' "Topic complete" card now has a live "Up next"), `/progress` and export → reset → import, the header badge, the landing Continue card, the arcade, `sitemap.xml`, share cards and the `Course` JSON-LD. This is a check; fix anything that assumed four.
   - Landing copy that names the live topics (FAQ, PathTrail).
   - `topics.test.ts`: add `ai-app-engineering` with level sizes `[5, 5, 5]`.
2. **Shared latency model:** move the timing model from `components/games/latency-race/model.ts` to `lib/latency.ts` (rates stay in one place); Latency Race imports it from there, and its tests still pass unchanged.
3. **Product data** (`data/topics/ai-app-engineering/product.ts`), as the curriculum describes: the fixed "now", the 4 tenants and their plans, users with roles (IDs only), the plan limits (Illustrative), and the v1 endpoints with request and response JSON Schemas in the subset `lib/jsonSchema.ts` supports. Shop rules read from `data/scenarios/acme.ts`. Tests: every schema is accepted by the validator; every user belongs to one tenant; nothing reads the real clock.
4. **Engine core** in `lib/appeng/`: `types.ts`, `api.ts` (pipeline order and status codes, schema checks, breaking-change detector), `sse.ts` (encoder, incremental parser, chunk splitting, cancellation), `errors.ts` (taxonomy, actions, client error body, fallback chain on a failure schedule), `auth.ts` (toy-signed tokens, expiry against the fixed "now", algorithm allowlist, revocation, hashed API keys), `authz.ts` (roles, ownership, tenant match, deny by default, 401/403/404, acting-user checks for tool calls). Pure functions with tests, including: the parser gives the same events however the bytes are split; identity is checked before the body; the client error body never contains internal fields; an edited payload fails the signature check; any request to another tenant's resource is denied.
5. **Facts:** `FACTS.streaming`, `FACTS.providerErrors`, `FACTS.auth` and `FACTS.webStack`, verified against official docs (providers, FastAPI, Next.js, OWASP), with `asOf` and docs URLs. Where a doc can't be found or two disagree, say so in Known issues instead of guessing.
6. **Content:** 5 MDX lessons in `content/ai-app-engineering/beginner/`: `01-api-design`, `02-streaming-responses`, `03-error-handling`, `04-authentication`, `05-authorization`. Follow the curriculum's explanation, points to cover, checks and key terms. Code samples are FastAPI first, with library and field names from `data/facts.ts`. Refreshers link to earlier topics' lessons in one line.
7. **Animations:** `EndpointBlueprint`, `StreamRace`, `FallbackLadder`, `BadgeCheckpoint`, `PermissionGate`. Status codes, verdicts, timings and events they show come from the engine. Pass and fail states carry an icon and a label.
8. **Games**
   - `contract-check`: verdicts and breaking changes computed by `api.ts`.
   - `stream-stitcher`: the screen after each chunk computed by `sse.ts`.
   - `fail-gracefully`: actions from `errors.ts`'s taxonomy; the error bodies in round 2 built by `errors.ts` (the wrong ones by hand, and labelled as bad examples).
   - `badge-check`: verdicts computed by `auth.ts` against the fixed "now"; labelled "Toy signature for teaching".
   - `who-can`: verdicts computed by `authz.ts`.
   - Tests assert every authored expectation matches the engine.
9. **Review:** `data/topics/ai-app-engineering/reviews/beginner.ts`, 10 questions as the curriculum describes.

## Acceptance criteria
- `/learn` shows AI Application Engineering as live. Its hub shows the 5 Beginner lessons available, the other 10 as "Coming in a later update", and "On Pathfinder: App Factory ↗".
- All 5 Beginner lessons can be completed on desktop and at 375px, each with its explanation, animation and playable game. Every game reaches its result screen, the best score persists, and Play again works.
- Every status code, verdict, parsed event and fallback outcome a learner sees in a game is computed, and the tests prove the authored expectations match. Simulated parts (the provider, timings, the toy signature) carry their labels.
- Latency Race still plays and scores as before, reading `lib/latency.ts`.
- The product data and engine are not in the bundle of a lesson page until its animation or game loads (check the build output).
- Nothing in the topic reads the real clock.
- The Beginner review works and its best score shows on the hub.
- With progress in all five topics: `/progress`, `/learn`, the header badge and the landing Continue card agree, and export → reset → import restores everything.
- Regression: one lesson each from the four earlier topics, and Latency Race. No hydration warnings. Lesson text is in the server HTML.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. In the handoff notes, record:
- the product data's shape, the fixed "now", and what Phases 16–17 still have to add (traffic, request logs, cache questions, the eval set, the incident days),
- the `lib/appeng/` API so far, and `lib/latency.ts`,
- the `FACTS.streaming`, `providerErrors`, `auth` and `webStack` values that were hard to confirm, in Known issues,
- Beginner inventory: slug, animation, GameId, max.
