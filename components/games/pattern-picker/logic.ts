/** Pattern Picker: the simplest shape for each task, then designs timed on the simulated clock. */
import { DESIGN_QUESTIONS, SHAPE_NAMES, SHAPE_TASKS, type DesignQuestion } from "@/data/topics/ai-agents/flows";
import { runFlow, simplestShape, type Shape } from "@/lib/agents/workflow";

export { MAX_SCORE } from "./max";

export const SHAPES = Object.keys(SHAPE_NAMES) as Shape[];

const WRONG: Record<Shape, string> = {
  sequential: "A plain chain can't do what this task needs.",
  parallel: "Running things at once only helps when they don't need each other.",
  conditional: "There is no result here that picks between two paths.",
  loop: "Nothing here repeats until a check passes.",
  "event-driven": "This starts with a request, not with something happening.",
  "agent-loop": "It would work, at a higher cost and with less certainty than you need.",
};

export const shapeRounds = () =>
  SHAPE_TASKS.map((task) => {
    const shape = simplestShape(task.features);
    return {
      task,
      answer: SHAPES.indexOf(shape),
      options: SHAPES.map((s) => ({ text: SHAPE_NAMES[s], why: s === shape ? task.why : WRONG[s] })),
    };
  });

/** Each design's time and cost, and whether a step starts before what it needs. */
export const timed = (question: DesignQuestion) => question.designs.map((design) => ({ design, run: runFlow(design.flow) }));

/** The fastest design in which nothing starts too early. */
export function best(question: DesignQuestion): number {
  const runs = timed(question);
  const valid = runs.filter((r) => !r.run.early.length);
  const fastest = valid.reduce((a, b) => (b.run.seconds < a.run.seconds ? b : a));
  return runs.indexOf(fastest);
}

export const designRounds = () =>
  DESIGN_QUESTIONS.map((question) => {
    const answer = best(question);
    const runs = timed(question);
    return {
      question,
      runs,
      answer,
      options: runs.map(({ design, run }, i) => ({
        text: design.label,
        why:
          i === answer
            ? `It takes ${run.seconds} s: the fastest design in which step 3 has what it needs.`
            : run.early.length
              ? "It looks quick, but step 3 would start before step 1 had finished."
              : `It works, but takes ${run.seconds} s.`,
      })),
    };
  });
