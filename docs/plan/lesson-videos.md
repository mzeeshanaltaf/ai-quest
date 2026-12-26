# Lesson videos: the shared guide

Every lesson gets a short animated video for learners who would rather watch than read. This guide holds what Phases 25 to 46 have in common; each phase file adds its own lessons and notes.

**Agreed with the owner (2026-12-25)**
- One topic level (4 to 6 videos) per phase and session, in roadmap order.
- The owner watches the whole batch at the end of a phase. Their notes are fixed before `/end-phase`.
- For now the videos are only made. Uploading them to YouTube and showing them in the app is [Phase 47](phase-47-publish-lesson-videos.md), when the owner decides to publish.
- The style is the Tokens pilot (3:42): AI Quest's look, the robot, the `af_heart` voice at pace 1.05, and playful music.

## Where things are
| What | Where |
|---|---|
| explainroo | `C:\Users\Zeeshan\.explainroo`. Its `AGENTS.md` has the commands, writing rules and Scene API |
| Shared kit (from Phase 25) | `C:\Users\Zeeshan\.explainroo\videos\_ai-quest\` |
| Video projects | `C:\Users\Zeeshan\.explainroo\videos\aiquest\<topic>\<level>\<lesson-slug>\`, for example `aiquest\rag\intermediate\metadata-filtering\`. `<level>` is `beginner`, `intermediate` or `advanced` |
| Finished files | `out\` in each project: `video.mp4`, `video.srt`, `video.vtt`, `video.chapters.txt`, `video.cover.jpg` |
| Progress | [docs/video-tracker.md](../video-tracker.md) |

Video projects are outside this repo and have no backup, because explainroo's git ignores its `videos` folder. `/end-phase` commits only the docs changes. Don't add video projects to this public repo.

## Quality bar
- **Length:** 2.5 to 5 minutes, as long as the topic needs. If a lesson doesn't fit, teach its core idea well and point to the lesson for the rest.
- **Shape:** an opening question or problem, the idea in small steps, one worked example, a "your turn" question with a countdown, a three-line recap, and an end card naming the lesson's game.
- **One main visual per lesson**, built for its idea. The robot, colours, fonts, voice and end card stay the same in every video.
- **Something changes every 2 to 4 seconds**, on the word it belongs to. Screen text is labels and key phrases, never the narration.
- **Accuracy:** the video agrees with the published lesson. Numbers and results are computed with the app's code and data. Simulated ones say "Illustrative" on screen. Mark simplified product behaviour as simplified.
- **Lasting value:** a YouTube video can't be corrected in place. Avoid model names, prices, limits and version numbers unless the lesson depends on them, and then say on screen that they change.
- **Plain words:** the lesson's tone, for a developer who is new to AI. Follow the narration rules in `AGENTS.md`.
- **Security topics:** attacks stay harmless and paraphrased, aimed at Acme's own rules, with `.example` addresses only.

## Making one video
1. **Read** the lesson's MDX, its curriculum section and any facts it uses.
2. **Get the numbers.** For anything in `lib/` or `data/`, write a throwaway test file (vitest resolves the `@/` imports), print the values, then delete the file. Tokenizer splits can be checked with `gpt-tokenizer/encoding/o200k_base` in plain Node. Save the values in `facts.md` in the video project.
3. **Create the project:** `node C:/Users/Zeeshan/.explainroo/videos/_ai-quest/new-video.mjs <topic> <level> <lesson-slug>`.
4. **Write `script.md`:** about 400 to 600 words, with a `[#marker]` wherever a picture changes, and 4 to 6 chapters. Then run `voice`, and fix words the speech check couldn't confirm. To voice several videos at once, use `threads.mjs` as the kit's README shows; plain parallel runs are far slower.
5. **Write `scenes.js`** with the kit, then run `check`. Fix every error and warning, unless it is a speech check that only heard a number written differently.
6. **Look at the frames:** a `sheet --scene <id>` for every scene, and full-size stills of the busy moments. Up to four scene sheets can run at once.
7. **Render** the final video, one at a time because it uses every processor core. Then run `verify`.
8. **Look at the final MP4:** make a contact sheet from it with ffmpeg, and check that every on-screen value matches `facts.md`.

Run explainroo from its own folder: `node bin/explainroo.js <command> videos/aiquest/<topic>/<level>/<lesson-slug>`.

## Mistakes the pilot already made
- Scenes that open with only a heading for two seconds. Show the first object straight away and animate it on its cue.
- A countdown that never moved: a `[#marker]` before a `[pause]` lands on the next spoken word. Start timers from `s.cueEnd('word')`.
- Long rows of chips running into the number beside them. Check the widest row first.
- Text drawn with `s.draw` is invisible to `check`. Look at stills for overflow.
- `s.box` puts an icon above its label, so a button with an icon needs more height.
- **"API" is written `{API|eigh P eye}`** in `script.md`, which the owner chose by ear from audio samples. `A P I` is read as "uh P I", and `A, P, I` loses the last letter. For other acronyms, avoid a bare "A" or "I": spell those letters "eigh" and "eye". When a pronunciation is in doubt, voice a few spellings in a throwaway project and let the owner pick from the audio before rendering; the speech check does not catch this.
- `verify` warned about a true peak above 0 dBFS although the mix was fine: the AAC encoder overshot. Don't change the scenes or render again. Encode `build/mix-norm.wav` with `-c:a aac -b:a 256k` and put it in the MP4 with `-c copy` (keep the chapters with `-map_chapters 0`), then run `verify`.

## Hand-over and review
1. Give the owner a table: video, length, full path to the MP4, `verify` result, and anything not checked.
2. Say plainly that the videos were checked from still frames and automated tests. Claude can't watch or listen to them.
3. Wait for the owner's notes. Fix them, render again, and repeat until the batch is approved.
4. Only then run `/end-phase`. If the owner wants to move on without a review, record it as a carry-over.

## Order, and running phases in parallel
**What must come first**
- Phase 25 before everything else: every video uses its kit.
- Phase 26 on its own: it is the first real test of the workflow, and its lessons change how the later phases run.
- Phase 29 before Phases 30 to 46: it creates the Acme Outdoor look that those topics share.
- Within a topic, Beginner, then Intermediate, then Advanced. Later levels reuse the earlier visuals.
- Phase 46 last: it closes the series.

**What can run together:** after Phase 26, phases from *different* topics, for example 27 with 29. After Phase 29, any two topics. RAG (32) before App Engineering (38), and App Engineering before Evaluation (41) and Observability (44), is better but not required. Keep to two sessions at a time: the renders share one processor, and the owner has to review both batches.

**Rules when another video session is running** (a phase marked 🟨 in `status.md`)
- Work only in your own phase's video folders.
- Never edit `kit.js` or another session's piece. Each new piece is its own file in `_ai-quest/pieces/`; check the folder first in case it already exists.
- Read `status.md` and the tracker again right before editing them, and change only your phase's rows and sections.
- Render one video at a time. If a render stops because the computer is busy, run it again with `--workers 2`.
- Run `/end-phase` in one session at a time. Commit only your phase's changes, and leave the other phase's status as it is.
