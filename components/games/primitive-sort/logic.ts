/** Sorting Acme's capabilities into MCP's three primitives, and three questions about who is in control. */
import { FACTS } from "@/data/facts";
import { CAPABILITIES } from "@/data/topics/ai-agents/mcpServer";
import { primitiveFor, type Primitive } from "@/lib/agents/mcp";
import type { SortBin, SortCard } from "../kit/sorting";

export { MAX_SCORE } from "./max";

export const BINS: readonly SortBin<Primitive>[] = [
  { id: "tool", label: "Tool", hint: "the model decides" },
  { id: "resource", label: "Resource", hint: "the app decides" },
  { id: "prompt", label: "Prompt", hint: "the user decides" },
];

export const CARDS: readonly SortCard<Primitive>[] = CAPABILITIES.map((c) => ({
  id: c.id,
  text: c.text,
  bin: primitiveFor(c),
  why: c.why,
}));

export const CONTROL_ROUNDS = [
  {
    id: "hints",
    text: "A server marks its delete_customer tool as read-only. Should the client skip approval?",
    options: [
      { text: "Yes: the server knows its own tool", why: "A server can be wrong, or lying." },
      {
        text: "No: annotations are only hints, and the client still applies its own rules",
        why: "An annotation is a claim made by the server, not a guarantee. Approval stays with the client.",
      },
      { text: "Yes, if the description also says it is safe", why: "A description is more text from the same server." },
    ],
    answer: 1,
  },
  {
    id: "elicit",
    text: "Part way through a tool call, the server needs one more detail from the user. Who decides whether to give it?",
    options: [
      { text: "The server: it asked", why: "A server can only ask." },
      { text: "The model, on the user's behalf", why: "The request is for the person, and they should see it." },
      {
        text: "The user, who sees the question and can accept, decline or cancel",
        why: `This is elicitation (${FACTS.mcp.methods.elicit}). The user stays in control.`,
      },
    ],
    answer: 2,
  },
  {
    id: "changes",
    text: "A resource the app has read changes on the server. How does the app find out?",
    options: [
      {
        text: "It asked to listen for it, and the server sends a change notification",
        why: `The client opens ${FACTS.mcp.methods.listen} and gets ${FACTS.mcp.methods.resourceUpdated}.`,
      },
      { text: "The model notices in its next answer", why: "A model only sees what is put in its context." },
      { text: "It can't: a resource is read once", why: "Servers can tell clients when a resource changes." },
    ],
    answer: 0,
  },
] as const;
