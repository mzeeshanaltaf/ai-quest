import { TASKS, type Input, type Output, type Task } from "./config";

export interface Answer {
  input: Input;
  output: Output;
  /** Does it need a model that generates images or audio? */
  generates: boolean;
}

export const MAX_SCORE = TASKS.length;

/** True when the task's result is an image or audio. */
export const needsGeneration = (task: Task) => task.output !== "text";

export const inputRight = (task: Task, input: Input) => input === task.input || input === task.alsoInput;

/** A task counts only when all three parts are right. */
export const isRight = (task: Task, answer: Answer) =>
  inputRight(task, answer.input) && answer.output === task.output && answer.generates === needsGeneration(task);
