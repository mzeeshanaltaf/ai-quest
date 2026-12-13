# Phase 21: AI Observability, topic setup & Beginner level

**Goal:** open the seventh and last topic of the AI Developer path. Make the app run with **seven live topics** (no "Coming soon" topic is left), add the AI Observability manifest (all 12 lessons' metadata), build the **traffic day** and the core of the **observability engine** (traces, instrumentation, logs), and build the **4 Beginner lessons**, each with its explanation, animation and game, plus the Beginner review.

## Read first
- [CLAUDE.md](../../CLAUDE.md), especially the Contracts and the Hydration rule.
- [status.md](../../status.md): the Phase 2 "how to add a lesson / animation / game" checklists, the Phase 6–20 handoff notes (multi-topic engine, `BinSorter`, `Choice`, `data/scenarios/acme.ts`, the `lib/rag/`, `lib/agents/`, `lib/appeng/` and `lib/evalsec/` APIs, `lib/latency.ts`, Acme Assist's product data and fixed "now"), and the **quality bar for each new topic** in the Phase 5 notes.
- [docs/curriculum/ai-observability.md](../curriculum/ai-observability.md): "Topic hub copy", "Lesson map", "The running example" (the traffic day and its incident table), "The observability engine", "General game rules" and the whole **Beginner** section.
- One complete AI Evaluation & Security lesson with its animation and game, to match structure and tone.
- The engines `instrument.ts` wraps: `lib/appeng/api.ts` and `gateway.ts`, `lib/rag/pipeline.ts`, `lib/agents/runtime.ts` and `handoffs.ts`, and `lib/evalsec/guardrails.ts` (PII detectors for redaction) and `ragEval.ts` (the diagnosis rule Chunk Trail extends).
- `components/games/trace-review/` (AI Evaluation & Security A14, tapping a step in a trace) and `components/games/pipeline-detective/` (RAG B1, "which stage broke").
- Pathfinder: `data\roadmap.ts`, phase `dev-watchtower` (about lines 801–860), to check names and bites.

## Scope
**In scope:** the seven-topic groundwork, the manifest, the traffic day and Beginner material, `lib/obs/types.ts`, `trace.ts`, `instrument.ts`, `logs.ts` and `traffic.ts`, the first parts of `FACTS.otel`, `FACTS.genaiSemconv`, `FACTS.otelGenaiInstrumentation` and `FACTS.observabilityPlatforms`, and Beginner content, animations, games and review.

**Out of scope:** Intermediate and Advanced content; the metrics, spend, outcomes, alerts, OpenTelemetry, conventions, tool-log, audit and incident modules (Phases 22–23); the topic's full quality pass and the "Path complete" experience (Phase 23); deployment.

## Tasks
1. **Make the app run with seven live topics**
   - `data/topics/ai-observability.ts`: `LessonMeta` for all 12 lessons from the curriculum's lesson map. Only the Beginner lessons get `available: true`.
   - Register it in `TOPIC_LESSONS`, add its loaders and `REVIEWS` entry, set `status: "live"` and `lessonCount: 12` in `data/curriculum.ts`, and add the 12 GameIds to `data/games.ts`. Leave `duration` unset: the roadmap gives none.
   - Walk every screen that lists topics with seven live topics and **none** marked "soon": `/learn` (does the page still read well with no "Coming soon" cards?), the earlier hubs (AI Evaluation & Security's "Topic complete" card now has a live "Up next"), `/progress` and export → reset → import, the header badge, the landing Continue card, the arcade, `sitemap.xml`, share cards and the `Course` JSON-LD. This is a check; fix anything that assumed fewer topics or at least one "soon" topic.
   - Landing copy that names the live topics or says topics are coming (FAQ, PathTrail).
   - `topics.test.ts`: add `ai-observability` with level sizes `[4, 4, 4]`.
2. **Material** (`data/topics/ai-observability/`), as the curriculum describes:
   - `traffic.ts`: the seed, the request mix by tenant, feature and model, stored replies and token counts per reply kind, user feedback labels, and the incident schedule from the curriculum's table. Phase 21 needs the request flow, the German-questions retrieval bug and the error incidents; the cost, quality and agent incidents can be stubs that Phase 22 and 23 fill in.
   - `traces.ts`: the Trace Detective traces (including the three broken ones), the Span Inspector runs (stored policies), the Chunk Trail cases.
   - `tickets.ts`: the support tickets that quote request IDs.
   - Shop rules from `data/scenarios/acme.ts`; tenants and users from Acme Assist's product data; documents and versions from the RAG corpus (see the curriculum's note on moving shared parts to `data/scenarios/`).
   - Tests: every ticket's request ID exists in the generated day; every Chunk Trail case's expected stage matches the diagnosis; nothing reads the real clock.
3. **Engine core** in `lib/obs/`: `types.ts`, `trace.ts` (seeded W3C IDs, `traceparent` encode/parse/validate, tree, validation, self time, parallel spans, critical path, waterfall layout, span links), `instrument.ts` (spans from the earlier engines, timings from `lib/latency.ts` with seeded jitter, the content-capture policy), `logs.ts` (structured records, unstructured view, query, group by, fingerprints, redaction before write), `traffic.ts` (the generated day, cached per session). Pure functions with tests, including: a span off the critical path can be shortened without changing the total; a `traceparent` with a bad version or an all-zero trace ID is rejected; a missing propagation produces two traces; redaction removes card numbers that pass the Luhn check and leaves order IDs alone; two error messages that differ only in an ID get the same fingerprint; generating the day twice with the same seed gives identical output.
4. **Performance budget:** measure generating the traffic day on a throttled mobile profile. If it is over the curriculum's budget, reduce the request count or generate lazily per hour, and log the decision.
5. **Facts:** the parts of `FACTS.otel` (API, SDK and exporter package names for the code samples), `FACTS.genaiSemconv` (the names B2 uses, with the version and status), `FACTS.otelGenaiInstrumentation` and the names in `FACTS.observabilityPlatforms` that Beginner needs, verified against official sources (opentelemetry.io, the semantic-conventions repository, each platform's docs), with `asOf` and URLs. Where a source can't be found or two disagree, say so in Known issues instead of guessing.
6. **Content:** 4 MDX lessons in `content/ai-observability/beginner/`: `01-traces-and-spans`, `02-llm-tool-call-tracing`, `03-retrieval-tracing`, `04-error-request-logs`. Follow the curriculum's explanation, points to cover, checks and key terms. Package, attribute and platform names come from `data/facts.ts`. Refreshers link to earlier topics' lessons in one line.
7. **Animations:** `SpanWaterfall`, `AgentTraceTree`, `RetrievalSpan`, `LogTrail`. Spans, critical paths, results and log rows come from the engine. Errors, warnings, archived documents and redacted fields carry an icon and a label; wrong answers are struck through, not faded. A waterfall must stay readable at 360px (it may scroll inside its box).
8. **Games**
   - `trace-detective`: answers and broken-trace symptoms computed by `trace.ts`.
   - `span-inspector`: traces from stored policies through `lib/agents/runtime.ts`; the stored span under the learner's capture policy computed by `instrument.ts`.
   - `chunk-trail`: diagnoses computed from the spans.
   - `log-sleuth`: round 2 queries run by `logs.ts` on the traffic day.
   - Tapping a span or a log row works with keyboard and touch, with a list alternative to the waterfall where needed.
   - Tests assert every authored expectation matches the engine.
9. **Review:** `data/topics/ai-observability/reviews/beginner.ts`, 10 questions as the curriculum describes.

## Acceptance criteria
- `/learn` shows all seven topics as live, with no layout left over from "Coming soon" cards. The AI Observability hub shows the 4 Beginner lessons available, the other 8 as "Coming in a later update", and "On Pathfinder: Watchtower ↗".
- All 4 Beginner lessons can be completed on desktop and at 375px, each with its explanation, animation and playable game. Every game reaches its result screen, the best score persists, and Play again works.
- Every waterfall, critical path, diagnosis and query result a learner sees is computed, and the tests prove the authored expectations match. Simulated parts (traffic, replies, timings) carry their labels.
- The traffic day generates within the budget on a throttled mobile profile, and only once per session.
- The traffic material and engine are not in the bundle of a lesson page until its animation or game loads (check the build output).
- Nothing in the topic reads the real clock.
- The Beginner review works and its best score shows on the hub.
- With progress in all seven topics: `/progress`, `/learn`, the header badge and the landing Continue card agree, and export → reset → import restores everything.
- Regression: one lesson each from the six earlier topics. No hydration warnings. Lesson text is in the server HTML.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. In the handoff notes, record:
- the traffic day's shape (seed, request count, features, the incident schedule and which incidents are still stubs), and the measured generation time,
- the `lib/obs/` API so far, and which earlier engines it calls,
- the `FACTS` values that were hard to confirm, in Known issues,
- Beginner inventory: slug, animation, GameId, max.
