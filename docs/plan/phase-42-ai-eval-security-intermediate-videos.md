# Phase 42: Videos, AI Evaluation & Security, Intermediate

**Goal:** make the **6 videos** for the AI Evaluation & Security Intermediate level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/ai-eval-security.md](../curriculum/ai-eval-security.md): "The running example: Acme Assist under test", and sections I6 to I11.
- The lessons themselves: `content/ai-eval-security/intermediate/`, all 6 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\beginner\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **Hallucination testing**<br>`ai-eval-security/intermediate/hallucination-testing` | I6 | One answer, three claims. Which of them is made up? | An answer splits into claim chips, and lines run to the sources: supported, contradicted, not found. Then the value of a correct I don't know. | Claim Checker |
| 2 | **RAG evaluation**<br>`ai-eval-security/intermediate/rag-evaluation` | I7 | The answer is wrong. Was it the search or the model? | A two-by-two grid: right pages or wrong pages, faithful answer or not. Four cases land in four squares, each labelled with its own fix. | RAG Doctor |
| 3 | **Indirect prompt injection**<br>`ai-eval-security/intermediate/indirect-prompt-injection` | I8 | What if the attack isn't typed by the user, but hidden in a document? | A supplier PDF in human view, then in model view with a hidden line revealed. The agent's email is stopped by an allowlist, and one corner of the risk triangle is switched off. | Hidden Orders |
| 4 | **Sensitive data leakage**<br>`ai-eval-security/intermediate/sensitive-data-leakage` | I9 | Summarise everything you know so far. What comes out? | A context window of owner-tagged blocks; an extraction attempt pulls them out one at a time. Fixes snap on, and the same attempt finds only the user's own data. | Leak Hunter |
| 5 | **Authorization for AI**<br>`ai-eval-security/intermediate/authorization` | I10 | The user can't open that file. Can the assistant open it for them? | The assistant holding a big key ring opens a locked cabinet; swap the ring for the user's own badge and the cabinet stays shut. | Access Matrix |
| 6 | **Tenant isolation**<br>`ai-eval-security/intermediate/tenant-isolation` | I11 | How do you prove that customers can't see each other's data? | A marked canary is planted on every floor, and a test bot sweeps each surface. One global cache gives a canary away; scoping it makes the sweep pass. | Isolation Suite |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `ClaimSplitter`, `RagScorecard`, `PoisonedPage`, `LeakyContext`, `BorrowedKeys`, `CanarySweep` in `components/anim/`.

**Where numbers and results come from:** `lib/evalsec/` with `data/topics/ai-eval-security/` (scores, verdicts, blocks, leaks). Compute them; don't copy them by eye or make them up.

## Notes for this phase
- Six videos: finish and review the first three before starting the last three.
- The same defensive rules apply as in Phase 41.
- Authorization for AI must be clearly different from App Engineering's Authorization, in both title and opening.

## Tasks
1. **Outline** all 6 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: claim chips linked to sources, a two-by-two grid, context blocks with owner tags. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.

## Acceptance criteria
- 6 folders in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-eval-security\intermediate\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to the lowest video phase that is not started.
