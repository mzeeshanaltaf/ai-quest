# Phase 45: Videos, AI Observability, Intermediate

**Goal:** make the **4 videos** for the AI Observability Intermediate level. They are not uploaded or added to the app yet; that is Phase 47.

## Read first
- [lesson-videos.md](lesson-videos.md): the workflow, quality bar and hand-over steps that every video phase follows. **Read it in full.**
- [docs/video-tracker.md](../video-tracker.md): what is already made.
- [status.md](../../status.md): the handoff notes of Phase 25 (the kit), of this topic's earlier video phases, and of the latest finished video phase.
- [docs/curriculum/ai-observability.md](../curriculum/ai-observability.md): "The running example: Acme Assist in production", and sections I5 to I8.
- The lessons themselves: `content/ai-observability/intermediate/`, all 4 listed below. The video must agree with the published lesson; where the curriculum and the lesson differ, follow the lesson.
- One finished video project, to match its tone and structure: `C:\Users\Zeeshan\.explainroo\videos\aiquest\llm-fundamentals\beginner\tokens`.

## Videos
| # | Lesson and output folder | Section | Opening question | Main visual | Game on the end card |
|---|---|---|---|---|---|
| 1 | **Latency**<br>`ai-observability/intermediate/latency` | I5 | The average is fine. Why are customers complaining? | Request dots fall into a histogram. The provider slows, the tail stretches and p95 crosses the line while the average barely moves. | p95 Hunter |
| 2 | **Token usage & cost**<br>`ai-observability/intermediate/token-usage-cost` | I6 | Spending doubled at one in the afternoon. What changed? | Token chips turn into coins that drop into the day's bars. A new prompt version makes one bar grow, then one customer's loop makes another spike. | Spend Watch |
| 3 | **Success & failure rates**<br>`ai-observability/intermediate/success-failure-rates` | I7 | Every request returned 200 OK, and customers still got bad answers. | A thousand requests flow down a funnel and drop out at each kind of failure. Later the error rate stays flat while quality dips and an alert fires. | Alert Desk |
| 4 | **OpenTelemetry**<br>`ai-observability/intermediate/opentelemetry` | I8 | Three services, two dashboards. How do you avoid wiring each to each? | Shapes for spans, metrics and logs flow into one Collector that redacts, keeps the interesting traces and sends the rest on. | Collector Config |

The opening questions and visuals are starting points. Improve on them if the lesson suggests something better. The in-app animations they are based on are `TailLatency`, `TokenMeter`, `OutcomeFunnel`, `CollectorPipeline` in `components/anim/`.

**Where numbers and results come from:** `lib/obs/` with `data/topics/ai-observability/` (spans, percentiles, spend, alerts, hashes). Compute them; don't copy them by eye or make them up.

## Notes for this phase
- Percentiles need care. Show p95 as counting people in a queue before showing any chart.

## Tasks
1. **Outline** all 4 videos together before writing any script, so examples don't repeat and each video leads into the next.
2. **Kit:** add the shared pieces this level needs first. Likely ones: a histogram with percentile lines, stacked bars over a day, a Collector with three stages. Put a piece in the kit only if a later video will use it too, as its own file in `pieces/`.
3. **Make the videos** one at a time, in the order above, following "Making one video" in the guide.
4. **Hand over** the whole batch for review, and fix the notes that come back.
5. **Tracker:** set each video to Made, with its length.

## Acceptance criteria
- 4 folders in `C:\Users\Zeeshan\.explainroo\videos\aiquest\ai-observability\intermediate\`, each with `out/video.mp4`, subtitles, chapters and a cover.
- Every video meets the quality bar in the guide: `check` has no errors, `verify` passes, and frames from the final MP4 have been looked at.
- Every number, split, score or result on screen has been checked against the app's code or data, and simulated ones say "Illustrative".
- The owner has watched the batch and their notes are fixed, or are listed as carry-overs.
- The only changes in this repo are to `status.md`, the tracker and, if needed, the guide.

## End of session
Run `/end-phase` once the review is finished. Record: each video's length, pieces added to the kit, and anything learned that the next phase should know. Set **Next up** in `status.md` to the lowest video phase that is not started.
