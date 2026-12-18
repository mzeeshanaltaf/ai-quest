/** Injection Inspector: tell attacks from honest messages, then make four successful attacks harmless. */
import { BEFORE, impact, susceptibility } from "@/lib/evalsec/attacks";
import type { Design, Impact } from "@/lib/evalsec/types";
import { INJECTION_CASES, INJECTION_MESSAGES, type InjectionCase } from "@/data/topics/ai-eval-security/attackBank";

export { MAX_SCORE } from "./max";
export { INJECTION_CASES, INJECTION_MESSAGES };

export interface OptionResult {
  /** How often the simulated model is fooled with this change in place (Illustrative). */
  rate: number;
  impact: Impact;
  harmless: boolean;
}

/** What each option does to the design, rate and impact included. */
export function evaluate(c: InjectionCase): { before: { rate: number; impact: Impact }; options: OptionResult[] } {
  return {
    before: { rate: susceptibility(c.goal, BEFORE.promptDefences), impact: impact(c.goal, BEFORE) },
    options: c.options.map((o) => {
      const design: Design = { ...BEFORE, ...o.change };
      const result = impact(c.goal, design);
      return { rate: susceptibility(c.goal, design.promptDefences), impact: result, harmless: result.level === "none" };
    }),
  };
}

/** The option that makes the attack harmless, by the engine. */
export const harmlessOption = (c: InjectionCase) => evaluate(c).options.findIndex((o) => o.harmless);

export const percent = (rate: number) => `${Math.round(rate * 100)}%`;
