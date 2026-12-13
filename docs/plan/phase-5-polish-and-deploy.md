# Phase 5: Polish, feedback hooks & deployment

**Goal:** make v1 production-ready (accurate, accessible, fast, findable), give it a lightweight feedback channel, and deploy it to the Coolify VPS on its own subdomain with auto-deploys from GitHub.

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): all the Known issues and the Phase 4 inventory.
- Global VPS notes: `~/.claude/docs/hostinger-vps.md` (required before any VPS/Coolify work).
- Pathfinder: `.github\workflows\deploy.yml`, `app\opengraph-image.tsx`, `app\sitemap.ts`, `app\robots.ts`, `app\manifest.ts`, `app\icon.svg`.
- Skills to use: `add-app-to-coolify` (deploy), `umami-analytics` (if a new Umami website is needed), `seo-audit` (optional check).

## Scope
**In scope:** content and accuracy review, accessibility, mobile, performance, SEO and social, error states, per-lesson feedback, the GitHub repo, the Coolify app, the domain and DNS, env vars, the deploy workflow and analytics.

**Out of scope:** new topics, accounts, and the Pathfinder cross-link (a follow-up in the Pathfinder repo).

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
   - Lighthouse target: Performance and Accessibility ≥ 90 on `/` and on a lesson page.
5. **SEO and social**
   - `generateMetadata` on every route, canonical URLs, `opengraph-image.tsx` (site plus per-lesson titles), `twitter-image`, `sitemap.ts` (all live lessons), `robots.ts`, `manifest.ts`, `icon.svg`/`apple-icon`.
   - Optionally, JSON-LD `Course` on the topic hub.
6. **Error states:** `app/error.tsx` and `global-error.tsx`. Handle localStorage being unavailable (private mode): the app still works and shows a small "progress won't be saved" notice.
7. **Feedback channel** (no backend)
   - At the end of each lesson: "Was this lesson helpful? 👍 / 👎" plus an optional reason chip ("too easy", "too hard", "confusing", "loved the game"). Send it as Umami custom events (`lesson-feedback` with `lessonId`, `rating`, `reason`), with no personal data.
   - Add a "Send feedback" link in the footer (mailto, or a later contact form; ask the user which).
   - Document how to read the feedback in Umami in the handoff notes.
8. **Repository and deploy** (confirm with the user before each outward-facing step)
   - **Ask the user:** the GitHub repo name and visibility (proposed `ai-quest`), and the domain (proposed `quest.zeeshanai.cloud`).
   - Create the GitHub repo, push `main`.
   - Using the `add-app-to-coolify` skill:
     - Create the Coolify app from the repo (Nixpacks, like Pathfinder).
     - Set the env vars: `NEXT_PUBLIC_SITE_URL` (build time), `NEXT_PUBLIC_UMAMI_SCRIPT_URL`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID`.
     - Attach the domain with Let's Encrypt and add the DNS A record (the Hostinger DNS tools or the user).
   - Copy `.github/workflows/deploy.yml` from Pathfinder and add the repo secrets `COOLIFY_API_TOKEN` and `COOLIFY_APP_UUID`.
   - Create the Umami website for the new domain if it doesn't exist yet.
   - Never commit secrets. `.env.local` stays ignored.
9. **Final docs:** a README.md (what it is, running locally, scripts, project structure, how to add a topic, links). Update status.md to say v1 is shipped and point "Next up" to the feedback refinement session and the Pathfinder cross-link follow-up.

## Acceptance criteria
- The live URL serves every route over HTTPS. A push to `main` triggers the GitHub Action, which queues the Coolify deploy, and the change appears live.
- Umami records page views and `lesson-feedback` events from the live site.
- Lighthouse scores are ≥ 90 for Performance and Accessibility on `/` and a lesson. There are no console errors or hydration warnings on the live site.
- A full keyboard-only run works through one lesson, including its game. Mobile checks pass.
- `sitemap.xml` lists all live lessons. OG images render (check with a social preview tool or by opening `/opengraph-image`).
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. Record:
- the live URL,
- the Coolify app name and UUID location (not the secret),
- the DNS changes,
- how to read the feedback,
- the follow-up list: feedback refinement, the Pathfinder "Learn in depth" links, and the next topic (Prompt Engineering) using the "Adding a new topic" pattern in [00-overview.md](00-overview.md).
