# Phase 40: Videos, AI Application Engineering, Advanced

**Goal:** make the **5 videos** for the AI Application Engineering Advanced level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/ai-app-engineering.md](../curriculum/ai-app-engineering.md): "The running example: Acme Assist", and sections A11 to A15.
- The lessons themselves: `content/ai-app-engineering/advanced/`, all 5 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\beginner\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **Multi-tenancy**<br>`ai-app-engineering/advanced/multi-tenancy` | A11 | One missing filter, and a customer sees another company's data. | A building with a floor per customer. One query opens every door; row-level security makes the same query open one floor only. | Tenant Guard |
| 2 | **Model routing**<br>`ai-app-engineering/advanced/model-routing` | A12 | Does every question need your most expensive model? | Requests roll onto tracks for small and large models. One weak answer is escalated, one provider goes down and its trains switch, and meters show the effect. | Route Planner |
| 3 | **LLM gateways**<br>`ai-app-engineering/advanced/llm-gateways` | A13 | Three services, three providers, nine copies of your keys. | A tangle of lines and keys collapses into one gateway box with keys, routing, limits and logs, and a usage table begins to fill. | Gateway Config |
| 4 | **Cost optimization**<br>`ai-app-engineering/advanced/cost-optimization` | A14 | The bill doubled. Which part of the request is to blame? | One request's cost as a stacked bar that shrinks lever by lever, with a quality meter below that rejects the lever that goes too far. | Budget Cutter |
| 5 | **Production AI SaaS**<br>`ai-app-engineering/advanced/production-saas` | A15 | Launch day. What has to hold? | Capstone: a request travels down the seven-layer stack and back up, lighting each protection from the topic, while an upload takes the worker lane. | Launch Day |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `TenantTower`, `ModelSwitchyard`, `GatewayHub`, `CostWaterfall`, `SaasStack` in `components/anim/`.

**Where numbers and results come from:** `lib/appeng/` with `data/topics/ai-app-engineering/`, and `lib/latency.ts` (status codes, timings, costs, hit rates). Compute them; don't copy them by eye or make them up.

## Notes for this phase
- Production AI SaaS is the topic's capstone.
- Costs are Illustrative. Show shares and savings rather than absolute prices.

## Tasks
1. **Outline** all 5 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: a tenant building, live meters, a stacked cost bar. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.

## Acceptance criteria
- 5 folders in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-app-engineering\advanced\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to the lowest video phase that is not started.
