/** Puts a simulated reply together from the chips in the prompt, then checks it. */
import { MISSIONS, type Mission, type Wording } from "./config";

export interface Reply {
  bullets: boolean;
  opener: string[];
  /** The bullet points, or the sentences of one paragraph. */
  body: string[];
  closer: string[];
}

export interface Check {
  id: string;
  label: string;
  met: boolean;
  /** Why it was missed. */
  reason?: string;
}

export const replyText = (reply: Reply) => [...reply.opener, ...reply.body, ...reply.closer].join(" ");

export const wordCount = (reply: Reply) => replyText(reply).split(/\s+/).filter(Boolean).length;

export function compose(mission: Mission, picked: ReadonlySet<string>): Reply {
  const distractors = mission.distractors.filter((d) => picked.has(d.id));
  const asked = (criterionId: string) => {
    const criterion = mission.criteria.find((c) => c.id === criterionId)!;
    return picked.has(criterion.chip) && !distractors.some((d) => d.breaks?.includes(criterionId));
  };

  const hard = mission.voice !== undefined && !asked(mission.voice);
  const say = (wording: Wording) => (typeof wording === "string" ? wording : hard ? wording.hard : wording.plain);

  const length = mission.criteria.find((c) => c.maxWords !== undefined);
  const padded = length !== undefined && (!picked.has(length.chip) || distractors.some((d) => d.pads));
  const bulleted = mission.criteria.find((c) => c.bullets !== undefined);

  return {
    bullets: bulleted !== undefined && picked.has(bulleted.chip),
    opener: [...distractors.flatMap((d) => d.opener ?? []), ...(padded && mission.filler ? [mission.filler.opener] : [])],
    body: [
      ...mission.points.map((p) => say(!p.by || asked(p.by) ? p.met : p.missed)),
      ...distractors.flatMap((d) => d.extra ?? []),
    ],
    closer: padded && mission.filler ? [mission.filler.closer] : [],
  };
}

/** The checklist. Length and bullet count are measured on the reply itself. */
export function check(mission: Mission, picked: ReadonlySet<string>, reply = compose(mission, picked)): Check[] {
  const distractors = mission.distractors.filter((d) => picked.has(d.id));

  return mission.criteria.map((criterion) => {
    const asked = picked.has(criterion.chip);
    let met = asked && !distractors.some((d) => d.breaks?.includes(criterion.id));
    if (criterion.maxWords !== undefined) met = wordCount(reply) <= criterion.maxWords;
    if (criterion.bullets !== undefined) met = reply.bullets && reply.body.length === criterion.bullets;
    if (met) return { id: criterion.id, label: criterion.label, met };

    const culprit = distractors.find(
      (d) =>
        d.breaks?.includes(criterion.id) ||
        (criterion.maxWords !== undefined && (d.pads || d.opener || d.extra)) ||
        (criterion.bullets !== undefined && d.extra),
    );
    return { id: criterion.id, label: criterion.label, met, reason: asked && culprit ? culprit.why : criterion.miss };
  });
}

export const passes = (checks: readonly Check[]) => checks.every((c) => c.met);

/** 2 for every criterion met on the first run, 1 on a later run. */
export const missionScore = (run: number) => (run === 1 ? 2 : 1);

export const MAX_SCORE = MISSIONS.length * 2;
