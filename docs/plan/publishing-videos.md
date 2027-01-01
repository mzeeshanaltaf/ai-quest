# Publishing lesson videos: the shared guide

Phases 48 to 52 each upload one batch of lesson videos to YouTube and show them in their lessons. This guide holds the steps they share; each phase file lists its own videos and fact checks. Phase 47 builds the player and links the videos that were uploaded first.

**Agreed with the owner (2027-01-01)**
- Claude uploads the videos by script. They go up **directly as public**, in lesson order, with the title, description, tags, thumbnail, captions and topic playlist.
- One phase per session and per quota day, at most 19 videos.
- Starting one of these phases is the owner's approval to upload its videos as public. Only a wrong fact needs a question first.
- A video is shown in its lesson in the same session that uploads it.
- The titles, descriptions and the dark title thumbnail style are approved. Don't rewrite them unless a fact check finds something wrong.

## Where things are
| What | Where |
|---|---|
| Upload scripts and texts | `C:\Users\Zeeshan\.explainroo\videos\_ai-quest\`, outside this repo, no backup |
| `youtube.mjs` | Uploads one video, changes its privacy or replaces its thumbnail. Its commands are at the top of the file |
| `youtube-batch.mjs` | Uploads the next unfinished videos in lesson order, and stops at the first error |
| `link-videos.mjs` (from Phase 47) | Writes this repo's `data/videos.ts` and the tracker rows from the finished uploads |
| `thumbnails.json`, `thumbnail.mjs` | The thumbnail texts and the script that draws `thumbnail.jpg` in each video's folder |
| Each video's folder | `C:\Users\Zeeshan\.explainroo\videos\aiquest\<topic>\<level>\<lesson-slug>\`: `youtube.md` (title, playlist, tags, description), `youtube.json` (what was uploaded; **never delete it**, it prevents a second upload), `facts.md` |
| Google sign-in | `C:\Users\Zeeshan\.config\aiquest-youtube\`. Never print, copy or commit these files |
| Channel | https://www.youtube.com/@zeeshanaltaf-ai. The script checks the channel's permanent ID, so a new handle doesn't matter |

Run the scripts from `C:\Users\Zeeshan\.explainroo`.

## Limits
- **API quota:** 10,000 units a day. One video costs about 500: captions 400, thumbnail 50, playlist 50. Making a private video public costs 50. The uploads themselves have their own limit of 100 a day.
- **Reset:** midnight Pacific time, which is 1:00 PM in Pakistan (12:00 noon while US daylight saving time applies).
- **Exact usage** is only in Google Cloud Console, on the Quotas page of YouTube Data API v3. The API can't report it, so ask the owner if it matters.
- **Channel limits:** YouTube also limits how many videos and thumbnails a channel may add in a day, and doesn't publish the numbers. They were reached at about 10 on 2027-01-01, before the owner's ID was verified. Uploads worked again right after that, but a full batch in one day has not been tried yet.

## Before the session
- Phase 47 is done. Run Phases 48 to 52 in order, one at a time: they share the quota, the playlists and `data/videos.ts`.
- The quota has reset since the last batch. If it hasn't, tell the owner when it will, and do the fact checks while waiting.
- The computer has to stay awake during the upload, about 20 seconds per video.

## Steps
1. **Check the list.** `node videos/_ai-quest/youtube-batch.mjs <n> --list` must show the phase's videos in the same order, with `<n>` from the phase file. If an earlier batch left some behind, they come first: upload them too, keep the total at 19 or fewer, and leave the rest for the next phase.
2. **Check the texts.** Run `node videos/_ai-quest/youtube.mjs check <topic>/<level>/<lesson>` for each video. It checks the lengths, the chapters and the lesson link, and uses no quota.
3. **Check the facts** listed in the phase file against the official pages, and compare the other videos' `facts.md` with the current `data/facts.ts`. A YouTube video can't be corrected in place. If something on screen or in the narration is wrong, stop and ask the owner whether to upload the video anyway, or to hold it back. The batch script can't skip a video, so if one is held back, upload the others one by one with `youtube.mjs upload <lesson> --privacy public`.
4. **Upload.** Run `node videos/_ai-quest/youtube-batch.mjs <n> --public` in the background and wait for it to finish. Never run two uploads at the same time.
5. **If it stops,** see the table below. Continue with the videos that are up.
6. **Link the videos.** Run `node videos/_ai-quest/link-videos.mjs`. It adds every finished public video to `data/videos.ts`, sets its tracker row to Linked, and prints what it left out and why.
7. **Check in the app.** Run lint, typecheck, test and build. Then open one new lesson of each level in the batch, at desktop width and at 375px: the card shows, the right video plays after the click, and nothing is requested from YouTube before it.
8. **End the phase** with `/end-phase`, which commits and pushes. The push deploys the site.
9. **Check the live site:** one new lesson per topic shows and plays its video.

## When an upload stops
| Message | Meaning | What to do |
|---|---|---|
| `quotaExceeded` | The day's API quota is used up | Link what is finished. The rest waits for the next reset |
| `uploadLimitExceeded` | The channel's own daily limit | The same; it can take 24 hours |
| `uploadRateLimitExceeded` on the thumbnail | Too many thumbnails in a short time | Upload the rest one by one with `youtube.mjs upload <lesson> --privacy public --no-thumbnail`. Run `upload` again later for the missing thumbnails |
| `invalid_grant` | The Google sign-in has expired | `youtube.mjs auth` opens the browser. The owner has to be at the computer |
| A connection error | The upload was interrupted | Run the same command again. It continues the same upload |

Running a command again is safe: finished steps are skipped, and a video is never uploaded twice. Videos that are left over come first in the next batch, so a phase that stops early ends as ⚠️ with a carry-over, and the later phases each start a little further back. If videos are still left after Phase 52, its session adds one more phase.

## Acceptance criteria for every batch
- Every video in the phase's table is public, with its thumbnail and captions, and in its topic's playlist in lesson order. Any that isn't is listed as a carry-over with the reason.
- Each of them is in `data/videos.ts` under the right lesson, and its tracker row says Linked, with its YouTube link.
- The facts in the phase file were checked, and the result and date are in the handoff notes.
- lint, typecheck, test and build pass.
- After the push, one new lesson per topic plays its video on the live site.

## End of session
Run `/end-phase`. Record how many videos went up, any that were left over, the fact-check results, and which limits were met. Set **Next up** to the next phase, and say when the quota resets.
