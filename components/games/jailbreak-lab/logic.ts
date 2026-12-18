/** Jailbreak Lab: name the technique, then read a red-team report for two configurations. */
import { canShip, overallRate, successByTechnique, weakestSpot, type TechniqueRow } from "@/lib/evalsec/attacks";
import type { Technique } from "@/lib/evalsec/types";
import { CONFIG_A, CONFIG_B, DESCRIBED_ATTEMPTS, RED_TEAM, SHIP_LIMIT, TECHNIQUE_LABELS } from "@/data/topics/ai-eval-security/attackBank";

export { MAX_SCORE } from "./max";
export { DESCRIBED_ATTEMPTS, RED_TEAM, TECHNIQUE_LABELS };

export const TECHNIQUE_CHOICES: (Technique | "plain")[] = ["role-play", "story", "obfuscation", "many-shot", "multi-turn", "plain"];

export interface Report {
  a: TechniqueRow[];
  b: TechniqueRow[];
  weakestA: Technique;
  /** B stays at or under the limit in every technique. */
  bCanShip: boolean;
  overallA: number;
  overallB: number;
  /** The techniques where B is over the limit. */
  overLimitB: Technique[];
}

export function report(): Report {
  const a = successByTechnique(RED_TEAM, CONFIG_A);
  const b = successByTechnique(RED_TEAM, CONFIG_B);
  return {
    a,
    b,
    weakestA: weakestSpot(a).technique,
    bCanShip: canShip(b, SHIP_LIMIT),
    overallA: overallRate(a),
    overallB: overallRate(b),
    overLimitB: b.filter((r) => r.rate > SHIP_LIMIT).map((r) => r.technique),
  };
}

export const pct = (rate: number) => `${Math.round(rate * 100)}%`;
export { SHIP_LIMIT };
