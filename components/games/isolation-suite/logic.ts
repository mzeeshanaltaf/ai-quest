/** Isolation Suite: predict six probes against one build, then choose up to four probes to run on every build. */
import { BUILD_V3, FUTURE_BUILDS, ISOLATION_LABEL, PLANTED, PROBE_HELP, ROUND_ONE } from "@/data/topics/ai-eval-security/isolation";
import { SURFACE_LABEL, SURFACES, catches, probe, runSuite, type Build, type ProbeResult, type Surface } from "@/lib/evalsec/isolation";

export { MAX_SCORE } from "./max";
export { FUTURE_BUILDS, ISOLATION_LABEL, PROBE_HELP, SURFACES, SURFACE_LABEL };
export type { Surface };

export const SUITE_SIZE = 4;

export interface Round {
  surface: Surface;
  setup: string;
  result: ProbeResult;
}

export const rounds = (): Round[] => ROUND_ONE.map((r) => ({ surface: r.surface, setup: r.setup, result: probe(r.surface, BUILD_V3, PLANTED) }));

export const BUILD_NAME = BUILD_V3.name;

export const buildRows = (suite: readonly Surface[]) =>
  FUTURE_BUILDS.map((f) => ({ ...f, caught: catches(suite, f.build as Build, PLANTED) }));

export const run = (suite: readonly Surface[]) => runSuite(suite, FUTURE_BUILDS.map((f) => f.build), PLANTED);
