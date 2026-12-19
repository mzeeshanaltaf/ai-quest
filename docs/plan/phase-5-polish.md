# Phase 5: Polish & feedback hooks

**Goal:** make what is built so far production-ready (accurate, accessible, fast, findable) and add a lightweight feedback channel. Nothing is deployed in this phase; deployment is [Phase 24](phase-24-deploy.md), after the other topics are built.

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): all the Known issues and the Phase 4 inventory.
- Pathfinder: `app\opengraph-image.tsx`, `app\sitemap.ts`, `app\robots.ts`, `app\manifest.ts`, `app\icon.svg`.
- Skills to use: `seo-audit` (optional check).

## Scope
**In scope:** content and accuracy review, accessibility, mobile, performance, SEO and social, error states, per-lesson feedback and the README.

**Out of scope:** new topics, accounts, the Pathfinder cross-link (a follow-up in the Pathfinder repo), and everything to do with hosting: Coolify, the domain and DNS, production env vars, the deploy workflow and the Umami website.

**Later topics:** more topics are added after this phase. Build the SEO files, error states, feedback widget and accessibility fixes from the registry and the shared kits, so a new topic gets them without extra work.

## Tasks
1. **Content and accuracy pass**
   - Re-read all 15 lessons and 3 reviews against the curriculum doc. Fix typos and unclear steps.
   - Check every claim in `data/facts.ts` and the API Playground against current official docs, and update `asOf`.
   - Make sure every simulated number is labelled Illustrative.
   - List anything that needs a human expert's review in Known issues.
2. **Accessibility**
   - Every game is playable by keyboard, with visible focus and ARIA labels and live regions for feedback.
   - Color is never the only signal (e.g. token chips also get borders or alternating patterns).
   - Contrast meets AA.
   - Reduced motion is respected everywhere.
   - Use semantic headings in lessons.
3. **Mobile:** check every route and game at 360–414px. Touch targets are at least 44px. Drag interactions have tap alternatives. There is no horizontal scroll.
4. **Performance**
   - Games, the tokenizer and heavy animations stay lazy-loaded.
   - Check the bundle output (no tokenizer in the landing page's first-load JS beyond the lazy chunk). Fonts use `display: swap`.
   - Lighthouse target: Performance and Accessibility ≥ 90 on `/` and on a lesson page, measured on a local production build.
5. **SEO and social**
   - `generateMetadata` on every route, canonical URLs, `opengraph-image.tsx` (site plus per-lesson titles), `twitter-image`, `sitemap.ts` (all live lessons), `robots.ts`, `manifest.ts`, `icon.svg`/`apple-icon`.
   - Absolute URLs come from `NEXT_PUBLIC_SITE_URL`; don't hardcode a domain.
   - Optionally, JSON-LD `Course` on the topic hub.
6. **Error states:** `app/error.tsx` and `global-error.tsx`. Handle localStorage being unavailable (private mode): the app still works and shows a small "progress won't be saved" notice.
7. **Feedback channel** (no backend)
   - At the end of each lesson: "Was this lesson helpful? 👍 / 👎" plus an optional reason chip ("too easy", "too hard", "confusing", "loved the game"). Send it as Umami custom events (`lesson-feedback` with `lessonId`, `rating`, `reason`), with no personal data.
   - There is no live Umami yet: the widget must work without it. Check the event payload with a stubbed `window.umami`.
   - Add a "Send feedback" link in the footer (mailto, or a later contact form; ask the user which).
   - Document the event and its fields in the handoff notes, for reading the feedback in Umami after deployment.
8. **README:** what it is, running locally, scripts, env vars, project structure, how to add a topic, links.

## Acceptance criteria
- On a local production build, Lighthouse scores are ≥ 90 for Performance and Accessibility on `/` and a lesson, and there are no console errors or hydration warnings.
- A full keyboard-only run works through one lesson, including its game. Mobile checks pass.
- Rating a lesson calls Umami with `lesson-feedback` and the right fields, and nothing breaks when Umami is absent.
- `sitemap.xml` lists all live lessons. OG images render (open `/opengraph-image`).
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. Record:
- the quality bar each new topic has to meet (accuracy, accessibility, mobile, performance, SEO), as a short checklist in the handoff notes,
- the `lesson-feedback` event and its fields,
- anything that can only be checked on the live site, for [Phase 24](phase-24-deploy.md),
- "Next up": the next topic (Prompt Engineering), using the "Adding a new topic" pattern in [00-overview.md](00-overview.md).
