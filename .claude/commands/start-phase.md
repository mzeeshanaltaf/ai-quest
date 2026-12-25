---
description: Start an AI Quest phase session, loading all handoff context
argument-hint: "[phase number, optional: defaults to status.md 'Next up']"
---

You are starting a new implementation session for **AI Quest**. Each phase runs in its own session, so load the context before you write any code.

1. **Read the project state**
   - CLAUDE.md is already loaded. Re-read its Contracts and Hydration rule.
   - Read `status.md` in full: Next up, phase overview, all handoff notes, the decisions log and known issues.
2. **Pick the phase:** use `$ARGUMENTS` if it is given; otherwise use the phase named in status.md's "Next up". If an earlier phase is not ✅ or ⚠️, stop and tell the user before going further. Exception: video phases (26 to 46) may start out of order or alongside another one when "Order, and running phases in parallel" in `docs/plan/lesson-videos.md` allows it; follow its rules.
3. **Read the phase plan:** read `docs/plan/phase-<N>-*.md` in full, then **every file in its "Read first" list**, including the relevant sections of `docs/curriculum/*.md` and the Pathfinder files it names (under `E:\Projects\Claude Code\4_Others\Roadmaps\`).
4. **Check the repo** (skip what doesn't exist yet in Phase 1):
   - `git status` and `git log --oneline -10`
   - `npm install` if `node_modules` is missing
   - Get a baseline from `npm run lint`, `npm run typecheck` and `npm test`. Note any failures you inherited.
5. **Mark the phase started:** in status.md, set the phase to 🟨 In progress with today's date.
6. **Brief the user**, in at most 10 lines:
   - the phase goal,
   - carry-overs from earlier phases,
   - baseline problems,
   - your ordered task list for this session.

   Then start implementing. Don't wait for a reply unless something is ambiguous or blocking.

**Rules for the whole session:**
- Implement only this phase's scope.
- Any deviation from the plan or a CLAUDE.md contract goes in status.md's Decisions log right away.
- Follow the curriculum doc for lesson content.
- Commits, pushes and anything outward-facing need the user's approval. The exception is `/end-phase`, which always commits and pushes to `main`.
