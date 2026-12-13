export type Bin = "model" | "tool" | "data";

export const BINS: { id: Bin; label: string; hint: string }[] = [
  { id: "model", label: "LLM alone is fine", hint: "Everything it needs is in the request" },
  { id: "tool", label: "Give it a tool", hint: "Exact calculation or an action: calculator, code, API" },
  { id: "data", label: "Give it fresh or private data", hint: "Facts it can't have: retrieval" },
];

export interface TaskCard {
  id: string;
  text: string;
  bin: Bin;
  /** Another bin that is also a fair answer. */
  also?: Bin;
  why: string;
}

export const CARDS: TaskCard[] = [
  {
    id: "summarise",
    text: "Summarise this email thread (pasted in)",
    bin: "model",
    why: "The whole thread is in the request, and summarising is what LLMs do well.",
  },
  {
    id: "tone",
    text: "Rewrite this message in a friendlier tone",
    bin: "model",
    why: "Pure language work on text you supplied.",
  },
  {
    id: "names",
    text: "Suggest ten names for a coffee shop",
    bin: "model",
    why: "Brainstorming needs no exact facts, and variety is welcome.",
  },
  {
    id: "explain-code",
    text: "Explain what this short Python function does (pasted in)",
    bin: "model",
    why: "The code is in front of it, and explaining common code is a strength. Still check anything that matters.",
  },
  {
    id: "multiply",
    text: "Multiply 48,213 × 9,177",
    bin: "tool",
    why: "A model predicts digits and can slip. A calculator or a line of code gets it exactly, every time.",
  },
  {
    id: "rows",
    text: "Count the rows with errors in a 50,000-line CSV",
    bin: "tool",
    why: "Let the model write code that counts, and run it. Reading tokens is not a reliable way to count.",
  },
  {
    id: "calendar",
    text: "Put a meeting in my calendar for Friday",
    bin: "tool",
    why: "A model can only produce text. Doing something needs a calendar API it can call.",
  },
  {
    id: "rate",
    text: "Today's EUR to USD exchange rate",
    bin: "data",
    also: "tool",
    why: "It changed after the model was trained, so fresh data has to be supplied. In practice the app often fetches it with a tool call, so both answers count.",
  },
  {
    id: "policy",
    text: "Answer a customer using our company's refund policy",
    bin: "data",
    why: "Your private policy was never in the training data. Retrieve it and put it in the context.",
  },
  {
    id: "meeting",
    text: "What did our team decide in yesterday's meeting?",
    bin: "data",
    why: "It is both private and newer than the cut-off. Without the notes the model can only guess.",
  },
];
