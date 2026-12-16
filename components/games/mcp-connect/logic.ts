/**
 * The session to put in order comes from a real run of the in-memory server, and every log message's
 * verdict from the checker in `lib/agents/mcp.ts`.
 */
import { FACTS } from "@/data/facts";
import { ACME_SERVER } from "@/data/topics/ai-agents/mcpServer";
import { checkMessage, createClient, createServer, type Message, type MessageProblem } from "@/lib/agents/mcp";
import { shuffle, type Rng } from "@/lib/random";

export { MAX_SCORE } from "./max";

const { methods } = FACTS.mcp;

function session() {
  const client = createClient(createServer(ACME_SERVER));
  client.discover();
  client.listTools();
  client.callTool("check_stock", { sku: "TR-2" });
  return client.log;
}

/** What each message of the session says, in words, in the order they were sent. */
export function sessionItems(): string[] {
  const WHAT = {
    [methods.discover]: ["asks which versions and features the server has", "answers with its versions and features"],
    [methods.listTools]: ["asks for the list of tools", "lists its tools and their schemas"],
    [methods.callTool]: ["calls check_stock for TR-2", "returns the stock count"],
  } as Record<string, [string, string]>;
  return session().flatMap(({ request }) => {
    const [asks, answers] = WHAT[request.method!];
    return [`Client ${asks}`, `Server ${answers}`];
  });
}

export const orderQuestion = () => ({
  type: "order" as const,
  question: "A client meets a server for the first time and uses one tool. Put the six messages in order.",
  items: sessionItems(),
  why: `Discover (${methods.discover}) is optional but comes first. A client lists tools (${methods.listTools}) before it can call one (${methods.callTool}).`,
});

/** 2 for the order first time, 1 after a miss, 0 if it was shown. */
export const orderScore = (missed: boolean, shown: boolean) => (shown ? 0 : missed ? 1 : 2);

export type Verdict = MessageProblem | "valid";

export const VERDICTS: Record<Verdict, string> = {
  valid: "Valid",
  "no-id": "No id, so no answer will ever come",
  "unknown-method": "A method that doesn't exist",
  "unknown-tool": "A tool the server never listed",
  "invalid-arguments": "Arguments fail the tool's input schema",
  "unmatched-response": "A response whose id matches no request",
};

const WHY: Record<Verdict, string> = {
  valid: "The method exists, it has an id, and the arguments fit the tool's schema.",
  "no-id": "Without an id a message is a notification, and a notification gets no response.",
  "unknown-method": "The method name is misspelt: the server would answer with a “method not found” error.",
  "unknown-tool": "The server's tool list has no such tool. It answers with a protocol error.",
  "invalid-arguments": "The schema wants a text product code. The server returns a tool result with isError.",
  "unmatched-response": "No request was sent with that id, so this answers nothing.",
};

const SENT = [1, 2, 3, 4];

const request = (id: number | undefined, method: string, params: Record<string, unknown>): Message => ({
  jsonrpc: "2.0",
  ...(id === undefined ? {} : { id }),
  method,
  params,
});

/** One message of each kind. */
export const LOG: readonly Message[] = [
  request(2, methods.callTool, { name: "search_help", arguments: { query: "returns window" } }),
  request(undefined, methods.listTools, {}),
  request(3, "tool/call", { name: "check_stock", arguments: { sku: "TR-2" } }),
  request(3, methods.callTool, { name: "cancel_order", arguments: { order_id: "A-10234" } }),
  request(4, methods.callTool, { name: "check_stock", arguments: { sku: 2 } }),
  { jsonrpc: "2.0", id: 9, result: { content: [{ type: "text", text: "Done" }], isError: false } },
];

export const verdictOf = (message: Message): Verdict => checkMessage(message, { tools: ACME_SERVER.tools, sent: SENT }) ?? "valid";

export const LOG_CONTEXT = `Requests sent so far had the ids ${SENT.join(", ")}. The server listed: ${ACME_SERVER.tools.map((t) => t.name).join(", ")}. check_stock takes a text sku.`;

/** The valid message and four of the five broken ones, shuffled. */
export function logRounds(rng: Rng) {
  const [valid, ...broken] = LOG;
  const verdicts = Object.keys(VERDICTS) as Verdict[];
  return shuffle([valid, ...shuffle(broken, rng).slice(0, 4)], rng).map((message, i) => {
    const found = verdictOf(message);
    return {
      id: `m${i}`,
      message,
      // A wrong pick names the checker's verdict, then the right option explains it.
      options: verdicts.map((verdict) => ({
        text: VERDICTS[verdict],
        why: verdict === found ? WHY[found] : `The checker's verdict: ${VERDICTS[found]}.`,
      })),
      answer: verdicts.indexOf(found),
    };
  });
}

export type Transport = "stdio" | "http";

export const TRANSPORTS: Record<Transport, string> = { stdio: "stdio", http: "Streamable HTTP" };

export const SETUPS: readonly { id: string; text: string; answer: Transport; why: string }[] = [
  {
    id: "laptop",
    text: "A file-search server for one developer, running on their own laptop.",
    answer: "stdio",
    why: "One user, one machine: the app starts the server as a subprocess. No network is needed.",
  },
  {
    id: "team",
    text: "Acme's order system, shared by the whole support team.",
    answer: "http",
    why: "Many people share one remote server, so it speaks HTTP, with authorization.",
  },
  {
    id: "desktop",
    text: "A local database tool inside a desktop assistant.",
    answer: "stdio",
    why: "The database is on the same machine as the app, so a subprocess is the simple choice.",
  },
];
