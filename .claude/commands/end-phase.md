---
description: Verify and hand off the current AI Quest phase so the next session has full context
---

Wrap up the current AI Quest phase so a fresh session can pick up without this conversation.

1. **Verify:** run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. Walk through every acceptance criterion in the phase plan, using the dev server and a browser where the criterion is visual or interactive. Report results honestly: list anything that failed or wasn't checked.
2. **Update `status.md`:**
   - Tick the finished checklist items. Set the phase status to ✅ Done, or ⚠️ Done with carry-overs (with the carry-overs listed), and fill in the session date.
   - Add a **Handoff notes** subsection for this phase:
     - what exists and where (key files),
     - contracts, props and IDs added,
     - how-to checklists the next phases rely on,
     - anything half-done,
     - gotchas you hit.
   - Add any deviations to the **Decisions log** (date · phase · decision · why).
   - Update **Known issues**.
   - Set **Next up** to the next phase plan, and update **Last updated**.
3. **Update `CLAUDE.md`** only if a project-wide contract or convention changed (e.g. the step-index mechanism, store action names). Don't edit the phase plan files; deviations go in the decisions log.
4. **Commit and push:** always do both, without asking. The user has approved this for every `/end-phase` run.
   - Show `git status`. The repo is public, so leave out secrets and local files such as `.env.local`.
   - Commit everything else from the phase on `main` with the message `Phase N: <summary>`.
   - Push to `origin main`. If the push is rejected, don't force it: report it to the user.
5. **Close:** give a short summary for the user: what was built, what is left over, the commit that was pushed, and which phase to start next with `/start-phase` in a new session.
