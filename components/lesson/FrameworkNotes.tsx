/** Lesson blocks about LangGraph, the Agents SDK and MCP, from `data/facts.ts`, each with its date. */
import CodeBlock from "@/components/ui/CodeBlock";
import { FACTS, formatAsOf } from "@/data/facts";
import * as samples from "./frameworkSamples";

const SAMPLES = {
  graph: ["Python: the agent loop as a graph", samples.GRAPH_SAMPLE],
  state: ["Python: the state schema", samples.STATE_SAMPLE],
  interrupt: ["Python: pause for a person, then resume", samples.INTERRUPT_SAMPLE],
  agents: ["Python: two agents and a handoff", samples.AGENTS_SAMPLE],
  guardrail: ["Python: an input guardrail", samples.GUARDRAIL_SAMPLE],
  server: ["Python: an MCP server with one tool", samples.SERVER_SAMPLE],
  primitives: ["Python: a tool, a resource and a prompt", samples.PRIMITIVES_SAMPLE],
} as const;

const { frameworks, mcp } = FACTS;

const docsLink = (href: string, text: string) => (
  <a
    href={href}
    target="_blank"
    rel="noopener"
    className="inline-flex min-h-11 items-center rounded-sm underline decoration-brand-dark underline-offset-4"
  >
    {text}
  </a>
);

export function FrameworkSample({ name }: { name: keyof typeof SAMPLES }) {
  const [label, code] = SAMPLES[name];
  const source = name === "server" || name === "primitives" ? mcp : frameworks;
  return (
    <div>
      <CodeBlock label={label} code={code} />
      <p className="mt-1 text-sm text-soft">Names as of {formatAsOf(source.asOf)}. These libraries change quickly.</p>
    </div>
  );
}

function Rows({ rows }: { rows: readonly (readonly [string, string])[] }) {
  return (
    <dl className="flex flex-col gap-2 rounded-control border border-line px-4 py-3 text-base">
      {rows.map(([label, value]) => (
        <div key={label} className="flex flex-wrap gap-x-3">
          <dt className="w-44 shrink-0 text-soft">{label}</dt>
          <dd className="min-w-0 flex-1 basis-52 wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Practical details of LangGraph. */
export function LangGraphNotes() {
  const lg = frameworks.langgraph;
  return (
    <div>
      <Rows
        rows={[
          ["Packages", `${lg.pythonPackage} (Python, ${lg.major}) and ${lg.jsPackage}`],
          ["Ready-made loop", `${lg.prebuilt}, from the langchain package. The older ${lg.deprecatedPrebuilt} is deprecated.`],
          ["Step limit", `${lg.recursionKey}: going over it raises ${lg.recursionError}. The default is ${lg.recursionDefault}, so set your own.`],
          ["Long-term memory", `A store, such as ${lg.store}, beside the checkpointer`],
          ["Retries", `${lg.retryPolicy}, set on a node with ${lg.retryArgument}`],
          ["JavaScript", lg.javascript],
        ]}
      />
      <p className="mt-1 text-sm">{docsLink(lg.docs, "LangGraph docs")}</p>
    </div>
  );
}

/** Practical details of the Agents SDK. */
export function AgentsSdkNotes() {
  const sdk = frameworks.openaiAgentsSdk;
  return (
    <div>
      <Rows
        rows={[
          ["Packages", `${sdk.pythonPackage} (Python) and ${sdk.jsPackage}`],
          ["Run methods", sdk.runMethods],
          ["Turn limit", `${sdk.maxTurns}: going over it raises ${sdk.maxTurnsError}`],
          ["Agent as a tool", `agent.${sdk.asTool}(...)`],
          ["Sessions", `Keep the history, for example with ${sdk.session}`],
          ["Tracing", sdk.tracing],
          ["Approval", `${sdk.approval} on a tool. The run pauses, and the calls wait in ${sdk.interruptions}.`],
          ["Other models", sdk.otherProviders],
        ]}
      />
      <p className="mt-1 text-sm">{docsLink(sdk.docs, "Agents SDK docs")}</p>
    </div>
  );
}

/** Other frameworks, one line each. */
export function OtherFrameworks() {
  return (
    <div>
      <ul className="flex flex-col gap-1">
        {frameworks.others.map((f) => (
          <li key={f.name}>
            {docsLink(f.docs, f.name)} <span className="text-soft">({f.maker})</span>: {f.what}.
          </li>
        ))}
      </ul>
      <p className="mt-1 text-sm text-soft">Examples only, as of {formatAsOf(frameworks.asOf)}. Not a ranking.</p>
    </div>
  );
}

const MCP_ROWS = {
  messages: [
    ["Ask what it offers", mcp.methods.discover],
    ["List tools", mcp.methods.listTools],
    ["Call a tool", mcp.methods.callTool],
    ["Every request carries", `${mcp.meta.protocolVersion} and ${mcp.meta.clientCapabilities}, under params._meta`],
    ["Earlier versions", mcp.legacy],
  ],
  transports: [
    ["stdio", mcp.stdio],
    ["Streamable HTTP", mcp.streamableHttp],
    ["Deprecated", mcp.deprecatedTransport],
    ["Authorization", mcp.authorization],
  ],
  standard: [
    ["Current version", mcp.version],
    ["Origin", mcp.introducedBy],
    ["Governed by", mcp.governedBy],
    ["SDKs", mcp.sdks],
    ["Python package", `${mcp.python.package} (${mcp.python.major}), whose server class is ${mcp.python.serverClass}`],
    ["TypeScript package", `${mcp.typescript.package}, whose server class is ${mcp.typescript.serverClass}`],
  ],
  primitives: [
    ["Tools", `${mcp.methods.listTools}, ${mcp.methods.callTool}. They are ${mcp.control.tools}.`],
    [
      "Resources",
      `${mcp.methods.listResources}, ${mcp.methods.readResource}, ${mcp.methods.listResourceTemplates}. They are ${mcp.control.resources}.`,
    ],
    ["Prompts", `${mcp.methods.listPrompts}, ${mcp.methods.getPrompt}. They are ${mcp.control.prompts}.`],
    [
      "Changes",
      `A client asks to be told with ${mcp.methods.listen}, then gets ${mcp.methods.resourceUpdated} (or a list_changed notice)`,
    ],
    ["Results", `A tool returns content, optionally ${mcp.structuredResult}, and ${mcp.errorFlag} when it failed`],
    ["Annotations", `${mcp.annotations.join(", ")}: hints from the server, never a guarantee`],
    ["Asking back", mcp.elicitation],
    ["Going away", mcp.deprecatedFeatures],
  ],
} as const;

export function McpNotes({ only }: { only: keyof typeof MCP_ROWS }) {
  return (
    <div>
      <Rows rows={MCP_ROWS[only]} />
      <p className="mt-1 text-sm text-soft">
        From the {docsLink(mcp.docs, "specification")}, as of {formatAsOf(mcp.asOf)}.
      </p>
    </div>
  );
}
