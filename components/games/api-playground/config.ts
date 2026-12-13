/**
 * The simulated API: one internal request model, the missions that edit it and the canned replies.
 * Nothing here calls a network. Provider field names live in `data/facts.ts`.
 */
import type { ApiRequest } from "./logic";

export const SYSTEM_PROMPTS = [
  { label: "None", text: "" },
  { label: "Talk like a pirate", text: "You are a pirate. Answer in pirate speak." },
  { label: "Be very brief", text: "Answer in one short sentence." },
];

export const TOKEN_LIMITS = [16, 256, 1024];

export type Control = "system" | "maxTokens" | "temperature" | "history";

export interface Mission {
  id: "system" | "cutoff" | "repeatable" | "history";
  title: string;
  goal: string;
  /** Settings the learner can change. */
  controls: Control[];
  start: ApiRequest;
  /** Shown when the mission is completed. */
  done: string;
  /** Shown after a send that didn't complete it. */
  hint: string;
}

const base = { system: "", history: [], includeHistory: true, maxTokens: 256, temperature: 1 };

export const MISSIONS: Mission[] = [
  {
    id: "system",
    title: "Add a system instruction",
    goal: "Give the model a standing instruction, separate from the user's message.",
    controls: ["system"],
    start: { ...base, user: "How do I make a cup of tea?" },
    done: "The same question got a different style of answer. Notice that each provider puts the instruction in its own place.",
    hint: "Pick a system instruction, then send.",
  },
  {
    id: "cutoff",
    title: "Hit the token limit",
    goal: "Get a reply that is cut off because it ran out of output tokens.",
    controls: ["maxTokens"],
    start: { ...base, user: "Tell me how rainbows form." },
    done: "The reply stops mid-sentence and the finish reason says why. Check it in your code before you trust a reply.",
    hint: "The reply finished by itself. Allow fewer output tokens.",
  },
  {
    id: "repeatable",
    title: "Make the output repeatable",
    goal: "Change the settings so that sending the same request again gives the same reply.",
    controls: ["temperature"],
    start: { ...base, user: "Suggest a name for my bakery." },
    done: "At a low temperature both sends matched. That is mostly repeatable, not guaranteed: real APIs can still vary, and many new models no longer let you set temperature.",
    hint: "The two sends differ. Turn the temperature down to 0.2 or less.",
  },
  {
    id: "history",
    title: "Continue a conversation",
    goal: "The user asks a follow-up question. Make the model understand what “its” refers to.",
    controls: ["history"],
    start: {
      ...base,
      includeHistory: false,
      history: [
        { role: "user", text: "What is the capital of France?" },
        { role: "assistant", text: "The capital of France is Paris." },
      ],
      user: "And what is its population?",
    },
    done: "The API keeps nothing between requests. You send the earlier turns again each time, and you pay for those tokens again.",
    hint: "The model has no idea what “its” means. What does the request leave out?",
  },
];

/** Mission 5: find the line that leaks the key. */
export const BUG_CODE: { code: string; why: string }[] = [
  {
    code: "// runs in the visitor's browser",
    why: "Browser code is fine in itself. The trouble is what this particular code carries with it.",
  },
  {
    code: 'const API_KEY = "sk-live-9f2c…";',
    why: "Right. Anything shipped to the browser can be read by anyone, who can then spend your money. Keep the key in an environment variable on your server and have the browser call your server.",
  },
  {
    code: "const question = input.value;",
    why: "Reading what the user typed is normal. Your server should still check its length before passing it on.",
  },
  {
    code: "await callModel(API_KEY, question);",
    why: "This uses the key, but the problem starts where the key is written into code the visitor downloads.",
  },
];
export const BUG_ANSWER = 1;

export const MISSION_COUNT = MISSIONS.length + 1;
