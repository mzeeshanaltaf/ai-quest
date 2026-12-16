/** The Advanced review: 10 questions across lessons A12–A16. */
import type { ReviewQuestion } from "@/data/types";

export const ADVANCED_REVIEW: ReviewQuestion[] = [
  {
    id: "graph-node",
    lesson: "langgraph",
    type: "mcq",
    question: "In a LangGraph agent, what decides whether the run goes to the tools or ends?",
    options: [
      { text: "A conditional edge that reads the state", why: "Right. It chooses the next node from what the model returned." },
      { text: "The checkpointer", why: "It saves the state. It chooses nothing." },
      { text: "The reducer", why: "It combines updates to a field." },
    ],
    answer: 0,
  },
  {
    id: "graph-match",
    lesson: "langgraph",
    type: "match",
    question: "Match each need to its LangGraph piece.",
    pairs: [
      { left: "Resume after a crash", right: "Checkpointer" },
      { left: "Branch on the model's output", right: "Conditional edge" },
      { left: "Wait for a person", right: "Interrupt" },
      { left: "Append new messages", right: "Reducer" },
    ],
    why: "Saving, choosing, pausing and combining are four different jobs.",
  },
  {
    id: "as-tool",
    lesson: "openai-agents-sdk",
    type: "mcq",
    question: "A manager agent needs a figure from a finance agent and then finishes its own answer. What do you use?",
    options: [
      { text: "A handoff to the finance agent", why: "The finance agent would take over the conversation." },
      { text: "The finance agent as a tool", why: "Right. It returns a result, and the manager carries on." },
      { text: "An output guardrail", why: "A guardrail checks. It doesn't fetch figures." },
    ],
    answer: 1,
  },
  {
    id: "guardrail-first",
    lesson: "openai-agents-sdk",
    type: "true-false",
    question: "An input guardrail that runs beside the agent guarantees the model never sees the input it rejects.",
    answer: false,
    why: "False. Beside the agent, the first model call may already be on its way. It has to run first to prevent that.",
  },
  {
    id: "jsonrpc",
    lesson: "mcp",
    type: "mcq",
    question: "A client sends an MCP request and no response ever comes. The message had no id. Why?",
    options: [
      { text: "The server is down", why: "Possibly, but the missing id already explains it." },
      { text: "Without an id it is a notification, which gets no response", why: "Right. A request needs an id." },
      { text: "Responses are optional in JSON-RPC", why: "Every request gets one." },
    ],
    answer: 1,
  },
  {
    id: "transport",
    lesson: "mcp",
    type: "mcq",
    question: "A server must be shared by a whole team, from their own machines. Which transport fits?",
    options: [
      { text: "stdio", why: "stdio is a subprocess on the same machine." },
      { text: "Streamable HTTP, with authorization", why: "Right. A remote server takes HTTP requests and checks who is asking." },
      { text: "Email", why: "That isn't an MCP transport." },
    ],
    answer: 1,
  },
  {
    id: "primitive",
    lesson: "mcp-primitives",
    type: "mcq",
    question: "“Create a support ticket” is offered by an MCP server. Which primitive is it?",
    options: [
      { text: "A tool", why: "Right. It does something, with inputs the model fills in." },
      { text: "A resource", why: "A resource is read, and creating is an action." },
      { text: "A prompt", why: "A prompt is a template a person picks." },
    ],
    answer: 0,
  },
  {
    id: "annotation",
    lesson: "mcp-primitives",
    type: "true-false",
    question: "A client can skip its approval step for a tool an unknown server annotates as read-only.",
    answer: false,
    why: "False. Annotations are hints. The client keeps its own rules.",
  },
  {
    id: "paid-worker",
    lesson: "research-agent",
    type: "mcq",
    question: "You add a “competitor prices” worker that calls a paid API, $0.50 a call. What does it need most?",
    options: [
      { text: "A call limit, careful retries, and approval above a budget", why: "Right. It can loop, retry and spend money, so all three matter." },
      { text: "A longer system prompt asking it to be careful", why: "Words don't cap spending." },
      { text: "No limits, so it can find the best price", why: "That is an open bill." },
    ],
    answer: 0,
  },
  {
    id: "stale",
    lesson: "research-agent",
    type: "mcq",
    question: "Two sources give different growth figures, one from 2021 and one from 2026. What should the report do?",
    options: [
      { text: "Quote whichever page ranked first", why: "Rank says nothing about age." },
      { text: "Average them", why: "An average of two different years means nothing." },
      { text: "Use the newer one, and say that they differ and when each is from", why: "Right. Dates travel with findings." },
    ],
    answer: 2,
  },
];
