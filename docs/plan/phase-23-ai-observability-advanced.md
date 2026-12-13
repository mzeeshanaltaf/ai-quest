# Phase 23: AI Observability, Advanced level & path finish

**Goal:** all **4 Advanced lessons** (GenAI semantic conventions, tool logs, audit logs), ending in **"From black box to full visibility"**, the lesson built from the roadmap's diagram that wires every signal through OpenTelemetry to a platform and runs a night of incidents through it, plus the Advanced review. That completes AI Observability and the **whole AI Developer path**. Then run the **quality bar for a new topic** over the whole topic, and add the "Path complete" experience.

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): the Phase 21 and 22 handoff notes, and the **quality bar for each new topic** in the Phase 5 notes.
- [docs/curriculum/ai-observability.md](../curriculum/ai-observability.md): "Topic hub copy" (the named platforms and diagram), "The running example", "The observability engine", "General game rules" (especially **The roadmap's platforms, evenly**), the whole **Advanced** section and the `data/facts.ts` additions.
- `lib/agents/runtime.ts`, `tools.ts` and `approval.ts`, and the agents world, which the tool log and replay run on; `lib/evalsec/regression.ts` (a replayed run becomes a regression case).
- `components/games/launch-day/` and `components/games/release-gate/` (the models for a round whose outcomes follow from the learner's picks) and `components/learn/TopicComplete.tsx`.

## Scope
**In scope:** the 17:20 wrong-order run and its similar runs, the week of tool logs and the disputed-refund audit log; `lib/obs/semconv.ts`, `toolLog.ts`, `audit.ts` and `incident.ts`; `FACTS.genaiSemconv` and `FACTS.observabilityPlatforms` completed; Advanced content, animations, games and review; the topic-complete and **path-complete** experience; the quality pass for the whole topic; README and `CONTENT_UPDATED`; numbering the deployment phase.

**Out of scope:** deployment itself (the next phase), engine redesigns, connecting to any real observability platform, and any logo or copy of a platform's interface.

## Tasks
1. **Facts:** complete `FACTS.genaiSemconv` (pin a version; operation and span names; attributes with types and requirement levels; content capture and its setting; metric names; recent renames; retrieval coverage; other conventions such as OpenInference) and `FACTS.observabilityPlatforms` (the four named platforms, with the cloud entry per provider), each verified against official docs with `asOf` and URLs. Re-check `FACTS.otel`. The platform lines must be even-handed and factual; anything unconfirmed goes in Known issues, not in a lesson.
2. **Material** (`data/topics/ai-observability/`):
   - `toolRuns.ts`: a week of agent runs as tool-log records (generated through `lib/agents/runtime.ts` from stored policies), including the 2 blocked `send_email` attempts, the `t-bikes` loop, the disputed refund, the 17:20 wrong-order run and 5 similar recorded runs, and the 4 candidate fixes.
   - `auditLog.ts`: the 12-entry disputed-refund log, with the edit at entry 7 and the policy change from v2 to v3; the 8 Audit Trail events.
   - Night Shift: the 6 stage options and the 6 incidents, as references into the traffic day and the tool and audit material.
   - Tests: every query answer in Replay Desk matches its curriculum count; nothing reads the real clock.
3. **Engine** (`lib/obs/`, pure, tested):
   - `semconv.ts`: the conventions as data from `FACTS.genaiSemconv`, the validator, the mapper, the conventions-only backend view. Tests that each Attribute Fixer rename and each validation problem matches, and that the backend view shows "unknown model" for unmapped spans and fills in after mapping.
   - `toolLog.ts`: records, queries, replay with recorded results through `lib/agents/runtime.ts`, run diffs. Tests that replay reproduces the recorded run exactly, that only the curriculum's fix repairs all 6 runs without breaking any, and that each Replay Desk query returns the expected records.
   - `audit.ts`: append, the SHA-256 hash chain (pure TypeScript, tested against the standard test vectors, or Web Crypto: log the choice), verification (first broken entry, gaps, reordering), "on behalf of" chains. Tests that the seeded edit is found at entry 7, that a deletion and a swap are each detected, and that an untouched log verifies.
   - `incident.ts`: picks → telemetry configuration → the 6 incidents through `metrics.ts`, `spend.ts`, `alerts.ts`, `otel.ts`, `toolLog.ts` and `audit.ts`. Tests that the best picks handle every incident and that each wrong option breaks at least one, named in the explanation.
4. **Content:** 4 MDX lessons in `content/ai-observability/advanced/`: `09-genai-semantic-conventions`, `10-tool-logs`, `11-audit-logs`, `12-full-visibility`. Lesson 12 closes the topic and the path: it names each piece of the diagram and the lesson that built it (linking to it), presents the four named platforms evenly from `FACTS.observabilityPlatforms`, and links to Pathfinder for the other paths.
5. **Animations:** `SharedNames`, `ToolLedger`, `HashChain`, `FullVisibility`. Unreadable names, blocked calls, broken links and missed incidents carry an icon and a label. `FullVisibility` labels the platform slots in plain text: no logos, no imitation of a product's screens.
6. **Games**
   - `attribute-fixer`: renames and problems checked by `semconv.ts`.
   - `replay-desk`: queries and replays computed by `toolLog.ts`.
   - `audit-trail`: round 1 uses `BinSorter`; round 2 verification by `audit.ts`.
   - `night-shift`: outcomes computed by `incident.ts`.
7. **Manifest and review:** flip the Advanced lessons to available. Add `reviews/advanced.ts` (10 questions, including 2 cross-level scenarios tagged `full-visibility`).
8. **Topic and path complete:** the hub shows "Topic complete" after all 12 lessons. Because AI Observability is the last topic of the path, the card says the **AI Developer path is complete** instead of naming an "Up next" topic, and offers `/learn`, `/progress` and Pathfinder. Check `TopicComplete` (and anything else that computes "next topic") handles the last topic without an error or an empty link. Check AI Evaluation & Security's card points to AI Observability as live. Consider a quiet "path complete" state on `/learn` when all seven topics are done (no badges or XP, per the locked decisions); log what was added.
9. **Quality pass over all 12 lessons** (the Phase 5 quality bar):
   - Accuracy: every OpenTelemetry, convention and platform claim against its source; `data/facts.ts` values with `asOf`; simulated parts labelled (traffic, replies, timings, prices, judged verdicts); every "correct" answer in a game really correct. Record anything a human expert should check in Known issues, especially the convention names in A9, the platform lines in A12, and the SLO and sampling advice in I7–I8.
   - Privacy in content: no game rewards full prompts with personal data in production telemetry, secrets in spans or logs, user IDs on metrics, sampled tool logs or an editable audit log.
   - Keyboard: every game playable to the end, including span tapping, query building and the tuning rounds; move-on buttons carry `data-focus-next`; feedback goes through `Feedback`.
   - Color never the only signal (errors, alerts, kept/dropped, broken links); AA contrast (audit with reduced motion on); struck through, not faded.
   - Reduced motion: static frames under both settings.
   - Mobile: no horizontal page scroll at 360–414px, 44px targets, a tap alternative for every drag; waterfalls, charts, log tables and the hash chain readable on a phone (wide content scrolls inside its box).
   - Performance: games lazy; traffic material and engine only in game and animation chunks; the traffic day within its budget; Lighthouse Performance and Accessibility ≥ 90 on an AI Observability lesson.
   - SEO: lessons have title, description and canonical and no `openGraph`; the sitemap and share cards include the topic.
10. **Finish:** bump `CONTENT_UPDATED` in `lib/seo.ts`; update the README's topic list (all seven live); update the landing copy that names the live topics or mentions topics still to come.
11. **Tests:** the engine modules, the four games' logic, the review references, and the full-topic manifest checks (all 12 available).

## Acceptance criteria
- All 12 AI Observability lessons and 3 reviews can be completed, ending in "Topic complete" with the path-complete message. Each lesson has its explanation, animation and playable game.
- Night Shift's outcomes follow from the picks, and its explanations name the stage responsible.
- Every rename, validation problem, query result, replay, chain verdict and incident outcome in the topic is computed by `lib/obs/`, and the tests prove the authored expectations match.
- The four named platforms are presented evenly from verified facts, with no logos or imitation of their screens.
- The quality bar's items are all ticked for this topic, with exceptions recorded in Known issues.
- `/progress` and the arcade cover all seven topics; the arcade plays all 12 AI Observability games and records best scores.
- Regression on one lesson from each level of AI Evaluation & Security, and one lesson from each earlier topic. No hydration warnings.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. In the handoff notes, include the complete AI Observability inventory (lessons, animations, games, IDs, max scores) and the final `lib/obs/` API. Every topic phase is now planned and, once this phase is done, built: give the deployment phase its number as [phase-x-deploy.md](phase-x-deploy.md) says (Phase 24: rename the file and update its links in CLAUDE.md, status.md, [00-overview.md](00-overview.md) and [phase-5-polish.md](phase-5-polish.md)), and set "Next up" to it.
