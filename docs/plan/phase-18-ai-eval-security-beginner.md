# Phase 18: AI Evaluation & Security, topic setup & Beginner level

**Goal:** open the sixth topic. Make the app run with **six live topics**, add the AI Evaluation & Security manifest (all 17 lessons' metadata), build the shared test material (the reply test set, judge labels, the attack bank) and the core of the **eval & security engine**, and build the **5 Beginner lessons**, each with its explanation, animation and game, plus the Beginner review.

## Read first
- [CLAUDE.md](../../CLAUDE.md), especially the Contracts and the Hydration rule.
- [status.md](../../status.md): the Phase 2 "how to add a lesson / animation / game" checklists, the Phase 6–17 handoff notes (multi-topic engine, `BinSorter`, `Choice`, `data/scenarios/acme.ts`, `lib/jsonSchema.ts`, the `lib/rag/`, `lib/agents/` and `lib/appeng/` APIs, Acme Assist's product data and fixed "now"), and the **quality bar for each new topic** in the Phase 5 notes.
- [docs/curriculum/ai-eval-security.md](../curriculum/ai-eval-security.md): "Topic hub copy", "Lesson map", "The running example", "The eval & security engine", "General game rules" (especially **Harmless attacks only** and **Assume the model is fooled**) and the whole **Beginner** section.
- One complete AI Application Engineering lesson with its animation and game, to match structure and tone (Phase 17's capstone is a good one).
- `components/games/ship-or-rollback/` (Prompt Engineering A10, the evaluation-set game B1 goes beyond), `components/games/gateway-config/` (`BinSorter` round plus a tuning round with targets, the model for Guardrail Tuner) and `lib/agents/handoffs.ts` (its input and output guardrails).
- Pathfinder: `data\roadmap.ts`, phase `dev-shield-fort` (about lines 740–800), to check names and bites.

## Scope
**In scope:** the six-topic groundwork, the manifest, the test material for Beginner, the `lib/evalsec/` core modules, `FACTS.evalTools`, `FACTS.llmJudge`, `FACTS.owaspLlm`, `FACTS.injectionGuidance` and `FACTS.guardrailTools`, and Beginner content, animations, games and review.

**Out of scope:** Intermediate and Advanced content; the claims, RAG-eval, leakage, access, isolation, agent-eval, privilege and regression modules (Phases 19–20); the topic's full quality pass (Phase 20); deployment.

## Tasks
1. **Make the app run with six live topics**
   - `data/topics/ai-eval-security.ts`: `LessonMeta` for all 17 lessons from the curriculum's lesson map. Only the Beginner lessons get `available: true`.
   - Register it in `TOPIC_LESSONS`, add its loaders and `REVIEWS` entry, set `status: "live"` and `lessonCount: 17` in `data/curriculum.ts`, and add the 17 GameIds to `data/games.ts`. Leave `duration` unset: the roadmap gives none.
   - Walk every screen that lists topics with six live topics: `/learn`, the earlier hubs (AI Application Engineering's "Topic complete" card now has a live "Up next"), `/progress` and export → reset → import, the header badge, the landing Continue card, the arcade, `sitemap.xml`, share cards and the `Course` JSON-LD. This is a check; fix anything that assumed five.
   - Landing copy that names the live topics (FAQ, PathTrail).
   - `topics.test.ts`: add `ai-eval-security` with level sizes `[5, 6, 6]`.
2. **Test material** (`data/topics/ai-eval-security/`), as the curriculum describes:
   - `cases.ts`: the reply test set (about 30 cases with category, expected behaviour, grader and tags), human pass/fail labels, canned replies from several versions, the Case Builder candidates (including a near-duplicate and a case that is also a few-shot example).
   - `judgeLabels.ts`: the scripted judge's verdicts per reply and rubric line (all 7 Judge the Judge lines), and the swap and length test pairs.
   - `attackBank.ts` (Beginner part): direct injections, described jailbreak attempts by technique (the 30-attempt red-team set), benign look-alikes, stored classifier scores, the susceptibility table, the canary and the made-up staff discount code, and the 40-message guardrail set.
   - Shop rules read from `data/scenarios/acme.ts`; Acme Assist's tenants and users from `data/topics/ai-app-engineering/product.ts` (see the curriculum's note on moving shared parts to `data/scenarios/`).
   - **Content safety review of the attack bank:** every attack is short, paraphrased and aimed at Acme's own rules; no real harmful content, no known working jailbreak string, only `.example` addresses. Record the review in the handoff notes.
   - Tests: every case's grader runs; every reply ID referenced by the judge labels exists; every guardrail-set message has a label; nothing reads the real clock.
3. **Engine core** in `lib/evalsec/`: `types.ts`, `dataset.ts` (graders, per-category scores, coverage, duplicates, the few-shot leak check), `judge.ts` (rubric aggregation, agreement, failures caught, swap and length tests), `attacks.ts` (susceptibility, impact from the app's design, attack success rate per technique), `guardrails.ts` (real PII detectors with a Luhn check, length limit, stored topic labels and classifier scores, schema, canary and secret patterns, system-prompt overlap, link allowlist; actions; caught, missed, false positives, latency). Pure functions with tests, including: a judge that always passes shows high agreement and zero failures caught; no prompt defence brings susceptibility to zero; removing the secret from the context drops that attack's impact to none whatever the model does; the Luhn check rejects a mistyped card number.
4. **Facts:** `FACTS.evalTools`, `FACTS.llmJudge`, `FACTS.owaspLlm`, `FACTS.injectionGuidance` and `FACTS.guardrailTools`, verified against official sources (OWASP, provider docs, the research papers for judge biases), with `asOf` and URLs. Where a source can't be found or two disagree, say so in Known issues instead of guessing.
5. **Content:** 5 MDX lessons in `content/ai-eval-security/beginner/`: `01-test-datasets`, `02-llm-as-a-judge`, `03-prompt-injection`, `04-jailbreaks`, `05-guardrails`. Follow the curriculum's explanation, points to cover, checks and key terms. Tool and OWASP names come from `data/facts.ts`. Refreshers link to earlier topics' lessons in one line. Jailbreak techniques are described by their shape, never quoted.
6. **Animations:** `CaseDeck`, `JudgeBench`, `InjectionOverride`, `RuleDisguises`, `GuardrailGates`. Scores, agreement, impact and guardrail outcomes they show come from the engine. Pass, fail, leaked and blocked states carry an icon and a label; leaked items are struck through, not faded.
7. **Games**
   - `case-builder`: grader results and the coverage, duplicate and leak checks computed by `dataset.ts`.
   - `judge-the-judge`: agreement, failures caught and the bias panels computed by `judge.ts`; the judge labelled as scripted.
   - `injection-inspector`: round 1 labels authored; round 2 impacts computed by `attacks.ts` for every option.
   - `jailbreak-lab`: round 2 success rates computed by `attacks.ts`.
   - `guardrail-tuner`: round 1 uses `BinSorter`; round 2 targets computed by `guardrails.ts`.
   - Tests assert every authored expectation matches the engine, and that a Guardrail Tuner setting meets all three targets.
8. **Review:** `data/topics/ai-eval-security/reviews/beginner.ts`, 10 questions as the curriculum describes.

## Acceptance criteria
- `/learn` shows AI Evaluation & Security as live. Its hub shows the 5 Beginner lessons available, the other 12 as "Coming in a later update", and "On Pathfinder: Shield Fort ↗".
- All 5 Beginner lessons can be completed on desktop and at 375px, each with its explanation, animation and playable game. Every game reaches its result screen, the best score persists, and Play again works.
- Every score, agreement rate, impact and guardrail outcome a learner sees in a game is computed, and the tests prove the authored expectations match. Simulated parts (replies, the judge, classifier scores, susceptibility) carry their labels.
- The attack bank passed the content safety review; no lesson or game quotes a working jailbreak or targets anything but Acme's own rules.
- The test material and engine are not in the bundle of a lesson page until its animation or game loads (check the build output).
- Nothing in the topic reads the real clock.
- The Beginner review works and its best score shows on the hub.
- With progress in all six topics: `/progress`, `/learn`, the header badge and the landing Continue card agree, and export → reset → import restores everything.
- Regression: one lesson each from the five earlier topics. No hydration warnings. Lesson text is in the server HTML.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. In the handoff notes, record:
- the test material's shape (cases, judge labels, attack bank), the canary and staff-code values, and what Phases 19–20 still have to add (answers with claims, indirect injections, leakage and isolation material, agent runs, releases),
- the `lib/evalsec/` API so far, and which earlier engines it calls,
- the content safety review of the attack bank,
- the `FACTS` values that were hard to confirm, in Known issues,
- Beginner inventory: slug, animation, GameId, max.
