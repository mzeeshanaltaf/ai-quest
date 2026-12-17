/** Launch Day: six stage picks, then six incidents run through the engine by `lib/appeng/launch.ts`. */
import { LAUNCH_LABEL, LAUNCH_WORLD, OUTCOME_LABELS, STAGES, type Stage } from "@/data/topics/ai-app-engineering/launch";
import { BEST_PICKS, handledCount, runLaunch, type Incident, type LaunchPicks, type StageId } from "@/lib/appeng/launch";

export { MAX_SCORE } from "./max";
export { LAUNCH_LABEL, OUTCOME_LABELS, STAGES };
export type { Incident, LaunchPicks, StageId };

export const isBest = (stage: StageId, option: string) => BEST_PICKS[stage] === option;

export const runAll = (picks: LaunchPicks): Incident[] => runLaunch(picks, LAUNCH_WORLD);

export const stageOf = (id: StageId): Stage => STAGES.find((s) => s.id === id)!;

export function score(picks: LaunchPicks): number {
  const best = STAGES.filter((s) => isBest(s.id, picks[s.id])).length;
  return best + handledCount(runAll(picks));
}
