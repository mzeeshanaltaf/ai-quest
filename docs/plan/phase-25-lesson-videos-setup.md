# Phase 25: Lesson videos, setup

**Goal:** everything the 21 video phases need: a shared video kit taken from the Tokens pilot, and a command that starts a new video project. No new videos are made, and the app doesn't change.

## Read first
- [lesson-videos.md](lesson-videos.md): the shared guide for all video phases.
- [docs/video-tracker.md](../video-tracker.md).
- [status.md](../../status.md): the lesson videos planning notes.
- The pilot project, `C:\Users\Zeeshan\.explainroo\videos\llm-fundamentals\tokens`: `video.json`, `ai-quest-look.json`, `kit.js`, `scenes.js`, `script.md`.
- `C:\Users\Zeeshan\.explainroo\AGENTS.md`: "Project files and settings", "Scene API" and "Things that break".

## Scope
**In scope:** the shared kit, the starter project and `new-video.mjs`, all in `C:\Users\Zeeshan\.explainroo\videos\_ai-quest\`.

**Out of scope:** new videos, re-rendering the pilot, any app code. YouTube and the player in the app are [Phase 47](phase-47-publish-lesson-videos.md).

## Tasks
1. **Kit files:** copy the pilot's `kit.js`, `ai-quest-look.json` and `assets/fonts/` (with their licence files). Leave the pilot project as it is.
2. **Move the general helpers into the kit.** From the pilot's `scenes.js`: `heading`, `source` and `badge`. Turn the quiz countdown, the recap and the end card into functions that take their text, so each video passes only its own words and game name.
3. **`pieces/`:** larger building blocks, one file each, so that two sessions can add pieces without editing the same file. Start with the ones several topics share: a chat thread, a document card, a labelled card row, a pipeline whose stages light up, and a simple table. Leave topic-specific pieces to their own phases.
4. **`template/`:** a starter `video.json`, a `script.md` with the standard scenes (hook, steps, example, your turn, recap, end card), a `scenes.js` that already runs, and an empty `facts.md`.
5. **`new-video.mjs <topic> <lesson-slug>`:** creates `videos/<topic>/<lesson-slug>/` from the template and copies the kit and its pieces into it, because explainroo only reads files inside a project. It refuses to overwrite an existing project. With `--update-kit` it refreshes only the kit files and pieces of an existing project.
6. **`README.md`:** what each kit function and piece draws and its options, in a few lines each. Each piece also describes itself in a comment at the top of its file.
7. **Try it:** create a throwaway project, run `voice`, `check` and a `sheet`, look at the result, then delete that project.

## Acceptance criteria
- `new-video.mjs` creates a project that passes `check` with no errors, refuses to overwrite an existing one, and refreshes the kit with `--update-kit`.
- Every kit function and piece has been seen in a still, and nothing overlaps or runs off the frame.
- The throwaway project is gone, and the pilot's files and its `video.mp4` are unchanged.
- No app code changed.

## End of session
Run `/end-phase`. Its commit also includes the planning documents for Phases 25 to 47, which were written on 2026-12-25 and not committed then. Record: the kit's functions and pieces with their options, how to use `new-video.mjs`, and anything about explainroo that the production phases should know. Set **Next up** to Phase 26.
