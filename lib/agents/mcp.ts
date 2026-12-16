/**
 * An in-memory MCP server and client exchanging real JSON-RPC 2.0 messages (lessons A14 and A15),
 * and a checker for what can be wrong with a message in a log. Method names, the protocol version and
 * the `_meta` keys come from `FACTS.mcp`. Only what the lessons show is implemented.
 */
import { FACTS } from "../../data/facts";
import { validate, type JsonSchema } from "../jsonSchema";

const { methods, meta, version } = FACTS.mcp;

export const PROTOCOL_VERSION: string = version;
export const SIMPLIFIED_MCP_LABEL = `A small in-memory server and client, following the ${version} specification.`;

/** JSON-RPC 2.0 and MCP error codes. */
export const ERRORS = { methodNotFound: -32601, invalidParams: -32602, unsupportedVersion: -32022 } as const;

export interface Message {
  jsonrpc: "2.0";
  id?: number | string;
  method?: string;
  params?: Record<string, unknown>;
  result?: Record<string, unknown>;
  error?: { code: number; message: string; data?: unknown };
}

export interface McpTool {
  name: string;
  description: string;
  inputSchema: JsonSchema;
  /** Hints only. A client can't rely on them from a server it doesn't trust. */
  annotations?: Partial<Record<(typeof FACTS.mcp.annotations)[number], boolean>>;
  run: (args: Record<string, unknown>) => { text: string; isError?: boolean };
}

export interface McpResource {
  uri: string;
  name: string;
  mimeType: string;
  text: string;
}

export interface McpPrompt {
  name: string;
  description: string;
  arguments: readonly { name: string; required?: boolean }[];
  render: (args: Record<string, string>) => string;
}

export interface ServerDef {
  info: { name: string; version: string };
  tools: readonly McpTool[];
  resources: readonly McpResource[];
  prompts: readonly McpPrompt[];
}

export function createServer(def: ServerDef) {
  /** Which URIs each open listen request asked about. */
  const watching = new Map<number | string, readonly string[]>();
  const texts = new Map(def.resources.map((r) => [r.uri, r.text]));

  const capabilities = {
    ...(def.tools.length ? { tools: {} } : {}),
    ...(def.resources.length ? { resources: {} } : {}),
    ...(def.prompts.length ? { prompts: {} } : {}),
  };

  const answer = (method: string, params: Record<string, unknown>, id: number | string): Omit<Message, "jsonrpc" | "id"> => {
    const ok = (result: Record<string, unknown>) => ({ result: { resultType: "complete", ...result } });
    const fail = (code: number, message: string, data?: unknown) => ({ error: { code, message, ...(data ? { data } : {}) } });
    const name = params.name as string;
    switch (method) {
      case methods.discover:
        return ok({ supportedVersions: [version], capabilities });
      case methods.listTools:
        return ok({
          tools: def.tools.map(({ name, description, inputSchema, annotations }) => ({
            name,
            description,
            inputSchema,
            ...(annotations ? { annotations } : {}),
          })),
        });
      case methods.callTool: {
        const tool = def.tools.find((t) => t.name === name);
        // A tool that doesn't exist is a protocol error; arguments it can't accept come back as a result.
        if (!tool) return fail(ERRORS.invalidParams, `Unknown tool: ${name}`);
        const args = (params.arguments ?? {}) as Record<string, unknown>;
        const { valid, errors } = validate(tool.inputSchema, args);
        const out = valid
          ? tool.run(args)
          : { text: errors.map((e) => (e.path ? `${e.path}: ${e.message}` : e.message)).join(" "), isError: true };
        return ok({ content: [{ type: "text", text: out.text }], isError: Boolean(out.isError) });
      }
      case methods.listResources:
        return ok({ resources: def.resources.map(({ uri, name, mimeType }) => ({ uri, name, mimeType })) });
      case methods.readResource: {
        const resource = def.resources.find((r) => r.uri === params.uri);
        if (!resource) return fail(ERRORS.invalidParams, `Resource not found: ${params.uri}`);
        return ok({ contents: [{ uri: resource.uri, mimeType: resource.mimeType, text: texts.get(resource.uri) }] });
      }
      case methods.listPrompts:
        return ok({
          prompts: def.prompts.map(({ name, description, arguments: args }) => ({ name, description, arguments: args })),
        });
      case methods.getPrompt: {
        const prompt = def.prompts.find((p) => p.name === name);
        if (!prompt) return fail(ERRORS.invalidParams, `Unknown prompt: ${name}`);
        const args = (params.arguments ?? {}) as Record<string, string>;
        const missing = prompt.arguments.filter((a) => a.required && args[a.name] === undefined);
        if (missing.length) return fail(ERRORS.invalidParams, `Missing argument: ${missing.map((a) => a.name).join(", ")}`);
        return ok({ messages: [{ role: "user", content: { type: "text", text: prompt.render(args) } }] });
      }
      case methods.listen: {
        const asked = (params.notifications ?? {}) as { resourceSubscriptions?: string[] };
        watching.set(id, asked.resourceSubscriptions ?? []);
        return ok({});
      }
      default:
        return fail(ERRORS.methodNotFound, `Method not found: ${method}`);
    }
  };

  return {
    def,
    /** The reply to a request. A notification gets none. */
    handle(message: Message): Message | null {
      const { id, method, params = {} } = message;
      if (id === undefined || method === undefined) return null;
      const carried = (params._meta ?? {}) as Record<string, unknown>;
      const asked = carried[meta.protocolVersion];
      // Stateless: every request says which version it speaks and what the client can do.
      if (asked === undefined || carried[meta.clientCapabilities] === undefined) {
        return { jsonrpc: "2.0", id, error: { code: ERRORS.invalidParams, message: "Missing required _meta fields" } };
      }
      if (asked !== version) {
        return {
          jsonrpc: "2.0",
          id,
          error: { code: ERRORS.unsupportedVersion, message: "Unsupported protocol version", data: { supported: [version], requested: asked } },
        };
      }
      return { jsonrpc: "2.0", id, ...answer(method, params, id) };
    },
    /** A resource changes on the server. Returns the notifications owed to whoever asked about it. */
    change(uri: string, text: string): Message[] {
      texts.set(uri, text);
      return [...watching.values()]
        .filter((uris) => uris.includes(uri))
        .map(() => ({ jsonrpc: "2.0", method: methods.resourceUpdated, params: { uri } }));
    },
  };
}

export type Server = ReturnType<typeof createServer>;

export interface Exchange {
  request: Message;
  response: Message;
}

export function createClient(server: Server, name = "acme-ops-agent") {
  const log: Exchange[] = [];
  let next = 1;

  const send = (method: string, params: Record<string, unknown> = {}): Message => {
    const request: Message = {
      jsonrpc: "2.0",
      id: next++,
      method,
      params: {
        ...params,
        _meta: { [meta.protocolVersion]: version, [meta.clientInfo]: { name, version: "1.0.0" }, [meta.clientCapabilities]: {} },
      },
    };
    const response = server.handle(request)!;
    log.push({ request, response });
    return response;
  };

  return {
    log,
    discover: () => send(methods.discover),
    listTools: () => send(methods.listTools),
    callTool: (tool: string, args: Record<string, unknown>) => send(methods.callTool, { name: tool, arguments: args }),
    listResources: () => send(methods.listResources),
    readResource: (uri: string) => send(methods.readResource, { uri }),
    listPrompts: () => send(methods.listPrompts),
    getPrompt: (prompt: string, args: Record<string, string>) => send(methods.getPrompt, { name: prompt, arguments: args }),
    listen: (uris: string[]) => send(methods.listen, { notifications: { resourceSubscriptions: uris } }),
  };
}

/** The messages of an exchange log, in the order they crossed the wire. */
export const wire = (log: readonly Exchange[]): Message[] => log.flatMap((e) => [e.request, e.response]);

export type MessageProblem = "no-id" | "unknown-method" | "unknown-tool" | "invalid-arguments" | "unmatched-response";

export interface LogContext {
  /** The tools the server listed. */
  tools: readonly Pick<McpTool, "name" | "inputSchema">[];
  /** The IDs of the requests sent. */
  sent: readonly (number | string)[];
}

const KNOWN_METHODS: readonly string[] = Object.values(methods);

/** What is wrong with one message of a session log, or `null`. */
export function checkMessage(message: Message, { tools, sent }: LogContext): MessageProblem | null {
  const { id, method, params = {} } = message;
  if (method === undefined) return id !== undefined && sent.includes(id) ? null : "unmatched-response";
  if (!KNOWN_METHODS.includes(method)) return "unknown-method";
  if (method.startsWith("notifications/")) return null;
  // Without an ID it is a notification, so no answer will ever come.
  if (id === undefined) return "no-id";
  if (method !== methods.callTool) return null;
  const tool = tools.find((t) => t.name === params.name);
  if (!tool) return "unknown-tool";
  return validate(tool.inputSchema, params.arguments ?? {}).valid ? null : "invalid-arguments";
}

/** What a capability is like, which decides the primitive it should be. */
export interface Capability {
  /** A person starts it from a menu or a slash command. */
  userStarts?: boolean;
  /** It is data with a stable address: nothing to compute, nothing changes. */
  addressableData?: boolean;
}

export type Primitive = "tool" | "resource" | "prompt";

export const primitiveFor = ({ userStarts, addressableData }: Capability): Primitive =>
  userStarts ? "prompt" : addressableData ? "resource" : "tool";
