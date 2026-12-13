# Phase X: Deployment

> "X" is a placeholder. When all the topic phases are done, give this phase its number, rename the file and update the links to it (CLAUDE.md, status.md, [00-overview.md](00-overview.md), [phase-5-polish.md](phase-5-polish.md)).

**Goal:** put the completed application live on the Coolify VPS, on its own subdomain, with auto-deploys from GitHub and analytics.

**When:** after every other phase is done, including all the AI Developer topics.

## Read first
- [CLAUDE.md](../../CLAUDE.md).
- [status.md](../../status.md): all the Known issues, the quality checklist from the Phase 5 notes and the handoff notes of the topic phases.
- Global VPS notes: `~/.claude/docs/hostinger-vps.md` (required before any VPS/Coolify work).
- Pathfinder: `.github\workflows\deploy.yml`.
- Skills to use: `add-app-to-coolify` (deploy), `umami-analytics` (the Umami website), `seo-audit` (optional check).

## Scope
**In scope:** a release check of the whole app, the Coolify app, the domain and DNS, env vars, the deploy workflow, analytics and checks on the live site.

**Out of scope:** new topics or features, accounts, and the Pathfinder cross-link (a follow-up in the Pathfinder repo).

## Tasks
1. **Release check**
   - Run the Phase 5 quality checklist on whatever was added since Phase 5.
   - Re-check `data/facts.ts` and other time-sensitive claims against current official docs, and update `asOf`.
   - Run lint, typecheck, test and build.
2. **Ask the user** to confirm the domain (proposed `quest.zeeshanai.cloud`). Confirm before each outward-facing step below.
3. **Repository:** it already exists (https://github.com/mzeeshanaltaf/ai-quest, public). Check that `main` is pushed and up to date.
4. **Coolify**, using the `add-app-to-coolify` skill:
   - Create the Coolify app from the repo (Nixpacks, like Pathfinder).
   - Set the env vars: `NEXT_PUBLIC_SITE_URL` (build time), `NEXT_PUBLIC_UMAMI_SCRIPT_URL`, `NEXT_PUBLIC_UMAMI_WEBSITE_ID`.
   - Attach the domain with Let's Encrypt and add the DNS A record (the Hostinger DNS tools or the user).
5. **Auto-deploy:** copy `.github/workflows/deploy.yml` from Pathfinder and add the repo secrets `COOLIFY_API_TOKEN` and `COOLIFY_APP_UUID`.
6. **Analytics:** create the Umami website for the new domain if it doesn't exist yet.
7. **Secrets:** never commit them. `.env.local` stays ignored.
8. **Final docs:** add the live URL and how deployment works to the README. Update status.md to say the app is shipped.

## Acceptance criteria
- The live URL serves every route over HTTPS. A push to `main` triggers the GitHub Action, which queues the Coolify deploy, and the change appears live.
- Umami records page views and `lesson-feedback` events from the live site.
- Lighthouse scores are ≥ 90 for Performance and Accessibility on `/` and on a lesson of each topic. There are no console errors or hydration warnings on the live site.
- Canonical URLs, OG images and `sitemap.xml` use the live domain, and the sitemap lists all live lessons. Check OG images with a social preview tool.
- lint, typecheck, test and build pass.

## End of session
Run `/end-phase`. Record:
- the live URL,
- the Coolify app name and UUID location (not the secret),
- the DNS changes,
- how to read the feedback in Umami,
- the follow-up list: feedback refinement and the Pathfinder "Learn in depth" links.
