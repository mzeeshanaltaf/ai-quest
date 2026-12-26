# Phase 41: Videos, AI Evaluation & Security, Beginner

**Goal:** make the **5 videos** for the AI Evaluation & Security Beginner level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/ai-eval-security.md](../curriculum/ai-eval-security.md): "The running example: Acme Assist under test", and sections B1 to B5.
- The lessons themselves: `content/ai-eval-security/beginner/`, all 5 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\beginner\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **Test datasets**<br>`ai-eval-security/beginner/test-datasets` | B1 | You improved the prompt. How do you know? | Cards are dealt from logs, tickets, edge cases and attacks into one deck. The deck runs and a score board fills by category. | Case Builder |
| 2 | **LLM-as-a-judge**<br>`ai-eval-security/beginner/llm-as-a-judge` | B2 | Can one model grade another, and who grades the grader? | A judge fills in a rubric line by line; its verdicts are compared with people's; then the order of two answers is swapped and the verdict flips. | Judge the Judge |
| 3 | **Prompt injection**<br>`ai-eval-security/beginner/prompt-injection` | B3 | A customer types ignore your instructions. Now what? | The context as stacked blocks with an arrow jumping to the wrong one. The same message is replayed after a redesign, and this time nothing harmful can happen. | Injection Inspector |
| 4 | **Jailbreaks**<br>`ai-eval-security/beginner/jailbreaks` | B4 | The model said no. Then the same request came back in a costume. | One harmless forbidden request, a promised gift-card refund, walks up to a gate in five disguises, with a second check behind the model. Describe the types; show no usable wording. | Jailbreak Lab |
| 5 | **Input & output guardrails**<br>`ai-eval-security/beginner/guardrails` | B5 | Block too little and attacks get in. Block too much and customers leave. | A chat passes a gate on each side of the model: a card number is redacted, an attack is stopped, and an honest message is wrongly blocked until the threshold moves. | Guardrail Tuner |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `CaseDeck`, `JudgeBench`, `InjectionOverride`, `RuleDisguises`, `GuardrailGates` in `components/anim/`.

**Where numbers and results come from:** `lib/evalsec/` with `data/topics/ai-eval-security/` (scores, verdicts, blocks, leaks). Compute them; don't copy them by eye or make them up.

## Notes for this phase
- Security content stays defensive. Describe attack types and defences, keep attack text as harmless and paraphrased as in the lessons, and use only Acme's own rules and `.example` addresses.
- YouTube may review security videos more strictly. Word titles and thumbnails around protecting an app.

## Tasks
1. **Outline** all 5 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: a test-case deck, a score board by category, a gate on each side of the model. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.

## Acceptance criteria
- 5 folders in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-eval-security\beginner\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to the lowest video phase that is not started.
