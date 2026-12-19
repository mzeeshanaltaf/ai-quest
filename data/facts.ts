/**
 * Figures that change quickly. Lessons and games read them from here instead of hard-coding them.
 * `asOf` is the month the figure was last checked; re-verify before shipping new content.
 * The provider facts were last checked against the official docs on 2026-12-13.
 */
export const FACTS = {
  /** OpenAI's rule of thumb for English text. */
  tokenRule: { wordsPerToken: 0.75, charsPerToken: 4, asOf: "2026-12" },
  /**
   * Rough span across current models from the major providers. Some go higher or lower; most of the
   * newest are about a million. From the three models pages listed under `modelTiers`.
   */
  contextWindow: { typicalSmall: 200_000, typicalLarge: 1_000_000, asOf: "2026-12" },
  /** A made-up but realistic price for one mid-sized model, in US dollars per million tokens. */
  examplePrice: { inputPerMillion: 3, outputPerMillion: 15, asOf: "2026-12" },
  /**
   * Request and response field names for each provider's basic text API.
   * OpenAI: Responses API, https://developers.openai.com/api/reference/resources/responses/methods/create
   * Anthropic: Messages API, https://platform.claude.com/docs/en/api/messages/create
   * Google: generateContent, https://ai.google.dev/api/generate-content
   */
  providers: {
    openai: {
      label: "OpenAI",
      api: "Responses API",
      system: "instructions",
      messages: "input",
      maxTokens: "max_output_tokens",
      stopNormal: "status: completed",
      stopLength: "incomplete_details.reason: max_output_tokens",
      usage: "usage.input_tokens, usage.output_tokens",
      cachedUsage: "usage.input_tokens_details.cached_tokens, part of input_tokens",
      reasoningUsage: "usage.output_tokens_details.reasoning_tokens, part of output_tokens",
      /** The documented top of the range, or `null` where new models don't take temperature. */
      maxTemperature: 2,
      /** Why this provider's request carries no temperature. */
      samplingNote: null,
      /** Anything else a reader should know about this API. */
      apiNote: null,
    },
    anthropic: {
      label: "Anthropic",
      api: "Messages API",
      system: "system",
      messages: "messages",
      maxTokens: "max_tokens",
      stopNormal: "stop_reason: end_turn",
      stopLength: "stop_reason: max_tokens",
      usage: "usage.input_tokens, usage.output_tokens",
      cachedUsage: "usage.cache_read_input_tokens and usage.cache_creation_input_tokens, not part of input_tokens: add them",
      reasoningUsage: "No separate field documented: thinking is billed as output tokens",
      maxTemperature: null,
      samplingNote: "No temperature here: Claude 5.5 models don't take it, and sending it can return an error.",
      apiNote: null,
    },
    google: {
      label: "Google",
      api: "Gemini generateContent",
      system: "systemInstruction",
      messages: "contents",
      maxTokens: "generationConfig.maxOutputTokens",
      stopNormal: "finishReason: STOP",
      stopLength: "finishReason: MAX_TOKENS",
      usage: "usageMetadata.promptTokenCount, usageMetadata.candidatesTokenCount",
      cachedUsage: "usageMetadata.cachedContentTokenCount, part of promptTokenCount",
      reasoningUsage: "usageMetadata.thoughtsTokenCount, counted apart from candidatesTokenCount",
      maxTemperature: null,
      samplingNote: "No temperature here: Gemini 3.6 and newer models ignore it.",
      apiNote: "Google's newer guides use its Interactions API. generateContent is still in the reference.",
    },
    asOf: "2026-12",
  },
  /**
   * Temperature and top-p are not available everywhere.
   * Anthropic: the Sonnet 5.5 and Opus 5.5 migration guides say sampling parameters return a 400
   * error, and Haiku 5.5's says to omit them. https://platform.claude.com/docs/en/about-claude/models/migration-guide
   * Google: ignored from Gemini 3.6 on, https://ai.google.dev/gemini-api/docs/text-generation
   * OpenAI: the Responses reference documents both; no page saying a model rejects them was found.
   */
  samplingSupport: {
    anthropic: "Anthropic's Claude 5.5 models don't take them, and sending one can return an error.",
    google: "Google's Gemini 3.6 and newer models ignore them.",
    asOf: "2026-12",
  },
  /**
   * Prompt caching: reusing the unchanged start of a prompt across requests. Checked 2026-12-13.
   * OpenAI: https://developers.openai.com/api/docs/guides/prompt-caching
   * Anthropic: https://platform.claude.com/docs/en/build-with-claude/prompt-caching
   * Google: https://ai.google.dev/gemini-api/docs/caching (redirects to aistudio.google.com/docs/caching)
   */
  promptCaching: {
    providers: [
      {
        id: "openai",
        label: "OpenAI",
        how: "Automatic on supported models.",
        minimum: "Prompts of 1,024 tokens or more on GPT-5.6 and later.",
        price: "Reading from the cache is discounted by up to 95%. Newer models charge extra to write it.",
      },
      {
        id: "anthropic",
        label: "Anthropic",
        how: "You turn it on with a cache_control field.",
        minimum: "512 tokens on the Claude 5.5 models; more on some older ones.",
        price: "Cached reads cost a tenth of the input price or less. Writing the cache costs extra.",
      },
      {
        id: "google",
        label: "Google",
        how: "Automatic on Gemini 2.5 and newer.",
        minimum: "4,096 tokens on Gemini 4.",
        price: "Cached tokens cost up to 95% less, depending on the model.",
      },
    ],
    asOf: "2026-12",
  },
  /**
   * Getting JSON that follows a schema. Checked 2026-12-13.
   * OpenAI: https://developers.openai.com/api/docs/guides/structured-outputs
   * Anthropic: https://platform.claude.com/docs/en/build-with-claude/structured-outputs
   * Google: https://ai.google.dev/gemini-api/docs/structured-output?generate-content=true (generateContent)
   */
  structuredOutputs: {
    openai: {
      feature: "Structured Outputs",
      request: 'text.format = { type: "json_schema", name, schema, strict: true }',
      jsonOnly: 'JSON mode: text.format = { type: "json_object" }. Valid JSON, not your fields.',
      schemaRules:
        "Every property must be listed in required, and every object needs additionalProperties: false. For an optional value, allow null.",
      refusal: 'A content part with type "refusal" instead of your JSON.',
      pydantic: "client.responses.parse(..., text_format=Ticket)",
      zod: 'zodTextFormat(Ticket, "ticket") from openai/helpers/zod',
      docs: "https://developers.openai.com/api/docs/guides/structured-outputs",
    },
    anthropic: {
      feature: "JSON outputs (structured outputs)",
      request: 'output_config.format = { type: "json_schema", schema }',
      jsonOnly: "No schema-free JSON mode is documented.",
      schemaRules:
        "Objects need additionalProperties: false, and properties you leave out of required are optional. The API doesn't enforce minimum or maximum, so the SDK checks them afterwards.",
      refusal: 'stop_reason: "refusal". The reply may not match the schema.',
      pydantic: "client.messages.parse(..., output_format=Ticket)",
      zod: "zodOutputFormat(Ticket) from @anthropic-ai/sdk/helpers/zod",
      docs: "https://platform.claude.com/docs/en/build-with-claude/structured-outputs",
    },
    google: {
      feature: "Structured outputs",
      request: 'response_mime_type = "application/json", response_json_schema = schema',
      jsonOnly: "The guide only shows the JSON type together with a schema.",
      schemaRules: "A subset of JSON Schema. The model ignores properties it doesn't support, so validate what you care about.",
      refusal: "Not in the guide. A blocked reply ends with a finishReason such as SAFETY.",
      pydantic: "Send Ticket.model_json_schema(), then Ticket.model_validate_json(response.text)",
      zod: "Send z.toJSONSchema(Ticket) as responseJsonSchema",
      docs: "https://ai.google.dev/gemini-api/docs/structured-output?generate-content=true",
    },
    asOf: "2026-12",
  },
  /**
   * Tool calling in each provider's basic text API. Checked 2026-12-16.
   * OpenAI (Responses API): https://developers.openai.com/api/docs/guides/function-calling ,
   * /guides/tools and /api/reference/resources/responses/methods/create
   * Anthropic (Messages API): https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools ,
   * /handle-tool-calls , /parallel-tool-use and /strict-tool-use
   * Google (generateContent): https://ai.google.dev/gemini-api/docs/function-calling?generate-content=true
   * (redirects to aistudio.google.com/docs) and https://ai.google.dev/api/generate-content
   */
  toolCalling: {
    openai: {
      declare: 'tools: [{ type: "function", name, description, parameters }]',
      call: 'An output item of type "function_call", with name, arguments and call_id',
      arguments: "arguments is a JSON string, so parse it",
      stop: "No special stop reason: look for function_call items in output",
      result: '{ type: "function_call_output", call_id, output }',
      errorFlag: "No error flag documented: describe the error in output",
      toolChoice: 'tool_choice: "auto" (default), "required", "none", or { type: "function", name }',
      parallel: "On by default. parallel_tool_calls: false turns it off.",
      strict: "strict: true on the function. The schema needs additionalProperties: false and every property in required.",
      builtIn: "Web search, file search, remote MCP servers",
      docs: "https://developers.openai.com/api/docs/guides/function-calling",
    },
    anthropic: {
      declare: "tools: [{ name, description, input_schema }]",
      call: 'A content block of type "tool_use", with id, name and input',
      arguments: "input is already a JSON object",
      stop: 'stop_reason: "tool_use"',
      result: 'A user message holding { type: "tool_result", tool_use_id, content }',
      errorFlag: "is_error: true on the tool_result",
      toolChoice: 'tool_choice: { type: "auto" (default), "any", "tool" or "none" }. Claude Opus 5.5 and Sonnet 5.5 reject "any" and "tool".',
      parallel: "On by default. disable_parallel_tool_use: true inside tool_choice turns it off.",
      strict: "strict: true on the tool definition",
      builtIn: "Web search, web fetch, code execution",
      docs: "https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview",
    },
    google: {
      declare: "tools: [{ functionDeclarations: [{ name, description, parameters }] }]",
      call: "A part holding functionCall, with name, args and id",
      arguments: "args is already an object",
      stop: "No special finishReason is documented: look for functionCall parts",
      result: "A user turn with a functionResponse part: name, id and response",
      errorFlag: 'No flag: put an "error" key in response',
      toolChoice: "toolConfig.functionCallingConfig: mode AUTO, ANY, NONE or VALIDATED, and allowedFunctionNames",
      parallel: "One reply can hold several calls. No setting to turn that off is documented.",
      strict: "No strict field: the VALIDATED and ANY modes hold calls to the schema",
      builtIn: "Google Search, code execution, URL context",
      docs: "https://ai.google.dev/gemini-api/docs/function-calling?generate-content=true",
    },
    asOf: "2026-12",
  },
  /**
   * Model reasoning ("thinking") and tool use. Checked 2026-12-16.
   * OpenAI: https://developers.openai.com/api/docs/guides/reasoning
   * Anthropic: https://platform.claude.com/docs/en/build-with-claude/thinking
   * Google: https://ai.google.dev/gemini-api/docs/thinking and /thought-signatures (generateContent)
   */
  reasoning: {
    openai: {
      turnOn: "reasoning.effort on reasoning models. The levels and the default depend on the model.",
      returned: "The raw reasoning isn't returned. You can ask for a summary with reasoning.summary.",
      passBack: "Send the reasoning items back along with the tool results.",
    },
    anthropic: {
      turnOn: "Claude 5.5 models think without being asked. output_config.effort sets how much.",
      returned: 'The thinking text is empty by default. thinking: { type: "adaptive", display: "summarized" } returns a summary.',
      passBack: "Pass the thinking blocks back unchanged with the tool results.",
    },
    google: {
      turnOn: "thinkingConfig.thinkingLevel. The default depends on the model, and some can't turn thinking off.",
      returned: "The raw thoughts aren't returned. includeThoughts: true adds summaries.",
      passBack: "Gemini 3 and 4: send each thoughtSignature back with its function call, or the request fails.",
    },
    asOf: "2026-12",
  },
  /**
   * What each official Python SDK retries without being asked. Checked 2026-12-16.
   * OpenAI: the README's "Retries" section and `_base_client.py`, https://github.com/openai/openai-python
   * Anthropic: https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/python
   * Google: `_api_client.py` and `types.py` in https://github.com/googleapis/python-genai (no docs page
   * states the default, so this follows the code).
   */
  sdkRetries: {
    openai: {
      sdk: "openai",
      byDefault: "2 retries, so 3 attempts",
      errors: "Connection errors, timeouts, 408, 409, 429 and 5xx",
      wait: "Short exponential backoff. Follows Retry-After, and gives up if it asks for more than 2 minutes.",
      change: "OpenAI(max_retries=0), or client.with_options(max_retries=5) for one request",
      docs: "https://github.com/openai/openai-python#retries",
    },
    anthropic: {
      sdk: "anthropic",
      byDefault: "2 retries, so 3 attempts",
      errors: "Connection errors, timeouts, 408, 409, 429 and 5xx",
      wait: "Short exponential backoff, or as long as Retry-After says",
      change: "Anthropic(max_retries=0), or client.with_options(max_retries=5) for one request",
      docs: "https://platform.claude.com/docs/en/cli-sdks-libraries/sdks/python",
    },
    google: {
      sdk: "google-genai",
      byDefault: "None unless you pass retry options. The async client with aiohttp retries a dropped connection once.",
      errors: "With retry options: timeouts, connection errors, 408, 429, 500, 502, 503, 504 and 529",
      wait: "With retry options: exponential backoff with jitter. No Retry-After handling.",
      change: "genai.Client(http_options=types.HttpOptions(retry_options=types.HttpRetryOptions(attempts=3)))",
      docs: "https://github.com/googleapis/python-genai",
    },
    asOf: "2026-12",
  },
  /** Names that lesson A12 and A13 show (read from the docs on 2026-12-16). */
  frameworks: {
    langgraph: {
      label: "LangGraph",
      pythonPackage: "langgraph",
      jsPackage: "@langchain/langgraph",
      major: "1.x",
      graphClass: "StateGraph",
      graphImport: "from langgraph.graph import END, START, StateGraph",
      addNode: "add_node",
      addEdge: "add_edge",
      addConditionalEdges: "add_conditional_edges",
      checkpointer: "InMemorySaver",
      checkpointerImport: "from langgraph.checkpoint.memory import InMemorySaver",
      thread: 'config={"configurable": {"thread_id": "order-10234"}}',
      interrupt: "interrupt",
      resume: "Command(resume=...)",
      interruptImport: "from langgraph.types import Command, interrupt",
      store: "InMemoryStore",
      retryPolicy: "RetryPolicy",
      retryArgument: "retry_policy",
      prebuilt: "create_agent",
      prebuiltImport: "from langchain.agents import create_agent",
      deprecatedPrebuilt: "create_react_agent",
      recursionKey: "recursion_limit",
      recursionError: "GraphRecursionError",
      recursionDefault: "10,007 super-steps in Python since langgraph 1.1.4, and 25 in JavaScript",
      javascript: "A JavaScript and TypeScript version has the same ideas, with camelCase names such as addNode and recursionLimit.",
      docs: "https://docs.langchain.com/oss/python/langgraph/graph-api",
    },
    openaiAgentsSdk: {
      label: "OpenAI Agents SDK",
      pythonPackage: "openai-agents",
      jsPackage: "@openai/agents",
      importLine: "from agents import Agent, Runner",
      agentClass: "Agent",
      runner: "Runner",
      runMethods: "Runner.run (async), Runner.run_sync and Runner.run_streamed",
      runSync: "Runner.run_sync",
      finalOutput: "final_output",
      toolImport: "from agents.decorators import tool",
      toolDecorator: "@tool",
      handoffs: "handoffs",
      handoffDescription: "handoff_description",
      asTool: "as_tool",
      guardrailImport: "from agents.decorators import input_guardrail",
      inputGuardrail: "@input_guardrail",
      outputGuardrail: "@output_guardrail",
      guardrailResult: "GuardrailFunctionOutput",
      tripwire: "tripwire_triggered",
      tripError: "InputGuardrailTripwireTriggered",
      blockFirst: "run_in_parallel=False",
      maxTurns: "max_turns",
      maxTurnsError: "MaxTurnsExceeded",
      session: "SQLiteSession",
      tracing: "Tracing is on by default.",
      approval: "needs_approval=True",
      interruptions: "result.interruptions",
      otherProviders: "Other providers' models work through OpenAI-compatible endpoints, or through beta LiteLLM and Any-LLM adapters.",
      javascript: "A JavaScript and TypeScript version is published as @openai/agents.",
      docs: "https://openai.github.io/openai-agents-python/",
    },
    /** Examples only, one line each from each project's own page. Not ranked, not recommended. */
    others: [
      { name: "Claude Agent SDK", maker: "Anthropic", what: "builds agents with Claude Code as a library (Python, TypeScript)", docs: "https://code.claude.com/docs/en/agent-sdk/overview" },
      { name: "Agent Development Kit (ADK)", maker: "Google", what: "an open-source agent framework (Python, TypeScript, Go, Java, Kotlin)", docs: "https://adk.dev" },
      { name: "Microsoft Agent Framework", maker: "Microsoft", what: "agents and multi-agent workflows (.NET, Python, Go)", docs: "https://learn.microsoft.com/en-us/agent-framework/overview/agent-framework-overview" },
      { name: "Pydantic AI", maker: "Pydantic", what: "a typed agent loop that works with many models (Python)", docs: "https://pydantic.dev/docs/ai/overview/" },
      { name: "CrewAI", maker: "CrewAI", what: "teams of collaborating agents, called crews, and flows", docs: "https://docs.crewai.com" },
    ],
    asOf: "2026-12",
  },
  /** The Model Context Protocol, from the specification (read 2026-12-16). `lib/agents/mcp.ts` speaks it. */
  mcp: {
    version: "2026-07-28",
    introducedBy: "Anthropic introduced it in late 2024",
    governedBy: "the Agentic AI Foundation, under the Linux Foundation",
    methods: {
      discover: "server/discover",
      listTools: "tools/list",
      callTool: "tools/call",
      listResources: "resources/list",
      readResource: "resources/read",
      listResourceTemplates: "resources/templates/list",
      listPrompts: "prompts/list",
      getPrompt: "prompts/get",
      listen: "subscriptions/listen",
      resourceUpdated: "notifications/resources/updated",
      resourcesChanged: "notifications/resources/list_changed",
      promptsChanged: "notifications/prompts/list_changed",
      elicit: "elicitation/create",
    },
    /** Every request carries these under `params._meta`. */
    meta: {
      protocolVersion: "io.modelcontextprotocol/protocolVersion",
      clientCapabilities: "io.modelcontextprotocol/clientCapabilities",
      clientInfo: "io.modelcontextprotocol/clientInfo",
    },
    legacy: "Versions up to 2025-11-25 opened each connection with an initialize request and a notifications/initialized message. Software built for those versions still works that way.",
    stdio: "The client starts the server as a subprocess and they exchange one JSON message per line on its input and output.",
    streamableHttp: "The server has one HTTP endpoint, and each message is a POST to it.",
    deprecatedTransport: "The older HTTP+SSE transport is deprecated.",
    authorization: "Remote HTTP servers use OAuth 2.1. A stdio server reads its credentials from its environment.",
    control: { tools: "model-controlled", resources: "application-driven", prompts: "user-controlled" },
    annotations: ["readOnlyHint", "destructiveHint", "idempotentHint", "openWorldHint"],
    structuredResult: "structuredContent",
    errorFlag: "isError",
    elicitation: "Elicitation lets a server ask the user for more input. The user can accept, decline or cancel.",
    deprecatedFeatures: "Sampling (a server asking the client's model for a completion) and roots are deprecated in this version.",
    /**
     * The security guidance, read on 2026-12-18 from the 2026-07-28 pages: basic/security_best_practices,
     * basic/authorization and server/tools. None of them uses the words "prompt injection".
     */
    security: {
      confusedDeputy: "The security page warns that MCP proxy servers that connect to third-party APIs can create confused-deputy vulnerabilities, and says they must implement per-client consent.",
      tokenPassthrough: "Servers must not accept tokens that weren't issued for them: accepting a client's token without checking it was issued to the server is an anti-pattern the page calls token passthrough.",
      humanInTheLoop: "The tools page says there should always be a human in the loop who can deny a tool call, and that clients should show tool inputs and ask for confirmation on sensitive operations.",
      untrustedAnnotations: "Clients must treat tool annotations as untrusted unless they come from a trusted server. The page defines a tool's description only as human-readable and says nothing more about trusting it.",
      toolResults: "Clients should validate tool results before passing them to the model, and servers must sanitize tool outputs.",
      authorization: "Authorization is optional. A server that supports it for HTTP follows OAuth: the authorization server must implement OAuth 2.1.",
      /** Re-read in full on 2026-12-18 (Phase 20). */
      scopes: "The security page recommends a progressive, least-privilege scope model with a minimal initial scope set, and lists wildcard or omnibus scopes as a common mistake.",
      localServers: "For local servers the page says to run server commands in a sandbox with minimal default privileges, and to use the stdio transport to limit access to the client.",
      toolsServer: "The tools page says servers must validate tool inputs, implement access controls, rate limit tool calls and sanitize outputs, and that clients should show tool inputs to the user before calling.",
      docs: "https://modelcontextprotocol.io/specification/2026-07-28/basic/security_best_practices",
    },
    sdks: "Official SDKs include Python, TypeScript, Go, C#, Java, Kotlin and Rust.",
    python: {
      package: "mcp",
      major: "2.x",
      importLine: "from mcp.server import MCPServer",
      serverClass: "MCPServer",
      tool: "@mcp.tool()",
      resource: "@mcp.resource",
      prompt: "@mcp.prompt()",
      run: 'mcp.run(transport="stdio")',
      runHttp: "uv run mcp run server.py --transport streamable-http",
    },
    typescript: { package: "@modelcontextprotocol/server", serverClass: "McpServer" },
    docs: "https://modelcontextprotocol.io/specification/2026-07-28",
    asOf: "2026-12",
  },
  /**
   * The Pydantic the lessons follow. The messages are what Pydantic 2.14.4 printed for JSON input
   * (`model_validate_json`), checked 2026-12-13; `{…}` is filled in by `lib/pydanticSim.ts`.
   * https://docs.pydantic.dev/latest/errors/validation_errors/
   */
  pydantic: {
    version: "v2",
    checkedWith: "2.14.4",
    messages: {
      missing: "Field required",
      string_type: "Input should be a valid string",
      string_pattern_mismatch: "String should match pattern '{pattern}'",
      int_type: "Input should be a valid integer",
      int_parsing: "Input should be a valid integer, unable to parse string as an integer",
      int_from_float: "Input should be a valid integer, got a number with a fractional part",
      float_type: "Input should be a valid number",
      float_parsing: "Input should be a valid number, unable to parse string as a number",
      bool_type: "Input should be a valid boolean",
      bool_parsing: "Input should be a valid boolean, unable to interpret input",
      literal_error: "Input should be {expected}",
      list_type: "Input should be a valid array",
      greater_than_equal: "Input should be greater than or equal to {limit}",
      less_than_equal: "Input should be less than or equal to {limit}",
      model_type: "Input should be an object",
      json_invalid: "Invalid JSON: {detail}",
    },
    asOf: "2026-12",
  },
  /**
   * Whether a model name can start pointing at a different model. Checked 2026-12-14.
   * Anthropic: https://platform.claude.com/docs/en/about-claude/models/model-ids-and-versions
   * OpenAI: https://developers.openai.com/api/docs/deprecations (dated snapshots are listed there;
   * no page was found saying whether an undated name can move)
   * Google: https://ai.google.dev/gemini-api/docs/models
   */
  modelVersions: {
    providers: [
      {
        id: "openai",
        label: "OpenAI",
        note: "Some models have dated snapshot IDs you can pin. Others are listed under an undated name only.",
      },
      {
        id: "anthropic",
        label: "Anthropic",
        note: "Each model ID is a fixed version. Some older models also have a shorter alias that follows the newest snapshot.",
      },
      {
        id: "google",
        label: "Google",
        note: "A “latest” alias is switched to each new release, with two weeks' notice. Stable IDs usually don't change.",
      },
    ],
    asOf: "2026-12",
  },
  /**
   * Examples of tools that store prompt versions. Not a ranking. Checked 2026-12-14.
   * https://langfuse.com/docs/prompt-management/overview
   * https://docs.langchain.com/langsmith/manage-prompts
   */
  promptRegistries: {
    tools: [
      { name: "Langfuse", how: "Stores prompt versions, with labels to say which one each environment uses." },
      { name: "LangSmith", how: "Keeps a commit history for each prompt, with tags that point to a commit." },
    ],
    asOf: "2026-12",
  },
  /** Examples of open-weights model families and of tools that run them. Not a ranking. */
  /**
   * Embedding models, as of 2026-12-14.
   * OpenAI: https://developers.openai.com/api/docs/guides/embeddings and the embeddings API reference.
   * Google: https://ai.google.dev/gemini-api/docs/embeddings (now redirects to aistudio.google.com/docs).
   * Anthropic has none of its own; its page points to Voyage AI:
   * https://platform.claude.com/docs/en/build-with-claude/embeddings and https://docs.voyageai.com/docs/embeddings
   */
  embeddings: {
    providers: [
      {
        label: "OpenAI",
        models: "text-embedding-3-small, text-embedding-3-large",
        dimensions: "1,536 (small) or 3,072 (large) by default; the dimensions parameter asks for fewer",
        normalised: "Length 1",
        queries: "No query or document setting",
      },
      {
        label: "Google",
        models: "gemini-embedding-2",
        dimensions: "3,072 by default; output_dimensionality asks for 128 to 3,072",
        normalised: "Length 1 at every size",
        queries: "A text prefix: one form for a query, another for a document",
      },
      {
        label: "Anthropic",
        models: "None of its own. Its docs point to Voyage AI: voyage-4-large, voyage-4, voyage-4-lite",
        dimensions: "1,024 by default; output_dimension offers 256, 512 or 2,048",
        normalised: "Length 1",
        queries: "input_type: query or document",
      },
    ],
    /** Open-weights families you can run yourself. Only voyage-4-nano was checked against a page. */
    openFamilies: ["BGE", "E5", "Nomic Embed", "EmbeddingGemma", "voyage-4-nano"],
    asOf: "2026-12",
  },
  /**
   * The vector stores the roadmap names. Checked 2026-12-14 against each project's own docs.
   * pgvector 1.0: https://github.com/pgvector/pgvector (README)
   * Qdrant: https://qdrant.tech/documentation/manage-data/indexing/ , /search/search/ , /manage-data/points/
   * Elasticsearch: https://www.elastic.co/docs/reference/elasticsearch/mapping-reference/dense-vector ,
   * /solutions/search/vector/knn/filtered-knn-search and /reference/query-languages/query-dsl/query-dsl-knn-query
   * OpenSearch: https://docs.opensearch.org/latest/mappings/supported-field-types/knn-methods-engines/
   * and /vector-search/filter-search-knn/efficient-knn-filtering/
   * Hybrid search (`keyword`, `hybrid`):
   * pgvector README "Hybrid Search"; https://www.postgresql.org/docs/current/textsearch-controls.html
   * https://qdrant.tech/documentation/search/hybrid-queries/ and /manage-data/indexing/
   * https://www.elastic.co/docs/reference/elasticsearch/index-settings/similarity and
   * /rest-apis/reciprocal-rank-fusion; the licence from x-pack/plugin/rank-rrf/.../RRFRankPlugin.java
   * https://docs.opensearch.org/latest/im-plugin/similarity/, /vector-search/ai-search/hybrid-search/
   * and /search-plugins/search-pipelines/score-ranker-processor/
   */
  vectorStores: {
    pgvector: {
      label: "PostgreSQL + pgvector",
      kind: "An extension that adds vector columns and vector indexes to PostgreSQL.",
      indexTypes: "HNSW and IVFFlat. Without an index, search is exact.",
      buildSettings: "m (default 16), ef_construction (default 64)",
      searchSetting: "hnsw.ef_search (default 40)",
      cosine: "The <=> operator returns cosine distance: smaller is closer.",
      filtering:
        "A SQL WHERE clause. Since 1.0, HNSW scans are iterative by default: they carry on past rows the filter rejects.",
      selective:
        "For a filter few rows match, an ordinary index on that column can be faster and exact. hnsw.max_scan_tuples caps how far a scan goes.",
      maxDimensions: "2,000 for an indexed vector column; 4,000 with the half-precision halfvec type.",
      keyword: "PostgreSQL's own full-text search. Its ts_rank and ts_rank_cd ranking is not BM25.",
      hybrid: "Run the two queries and merge them in your code, for example with RRF or a cross-encoder.",
      docs: "https://github.com/pgvector/pgvector",
      /** Names the lesson's SQL is built from. */
      code: {
        columnType: "vector(1536)",
        cosineOperator: "<=>",
        indexMethod: "hnsw",
        cosineOpClass: "vector_cosine_ops",
        breadthSetting: "hnsw.ef_search",
      },
    },
    qdrant: {
      label: "Qdrant",
      kind: "A dedicated vector database, run as its own service.",
      indexTypes: "HNSW for dense vectors.",
      buildSettings: "m (default 16), ef_construct (default 100)",
      searchSetting: "hnsw_ef (by default equal to ef_construct)",
      cosine: "The Cosine metric returns a similarity score: higher is closer.",
      filtering: "Payload filters are applied during the HNSW search. Index the payload fields you filter on.",
      selective: "An ACORN search option, and a switch to a full scan when very few points match.",
      maxDimensions: null,
      keyword: "Sparse vectors with an IDF modifier, or BM25 scoring on a full-text index (from 1.20).",
      hybrid: "One query with two prefetches, merged by RRF or DBSF. Its RRF constant is 2 unless you set k.",
      docs: "https://qdrant.tech/documentation/",
      /** Names the lesson's Python is built from (the official client). */
      code: {
        query: "query_points",
        filterArgument: "query_filter",
        breadthParameter: "hnsw_ef",
        upsert: "upsert",
        delete: "delete",
        byFilter: "FilterSelector",
      },
    },
    elasticsearch: {
      label: "Elasticsearch",
      kind: "A search engine that stores vectors in dense_vector fields beside its keyword index.",
      indexTypes: "HNSW, flat and disk-based types, several of them quantized. The default depends on version and licence.",
      buildSettings: "m (default 16), ef_construction (default 100)",
      searchSetting: "num_candidates (candidates considered per shard)",
      cosine: "cosine is the default similarity: a larger score ranks higher.",
      filtering: "A filter inside the knn clause is applied during the search. A post_filter runs after it and can return fewer results.",
      selective: "An ACORN filter heuristic, and a fall back to exact search for some restrictive filters.",
      maxDimensions: "4,096",
      keyword: "BM25, the default for text fields.",
      hybrid: "An RRF retriever (rank_constant 60). RRF needs an Enterprise licence.",
      docs: "https://www.elastic.co/docs/solutions/search/vector/knn",
    },
    opensearch: {
      label: "OpenSearch",
      kind: "A search engine that stores vectors in knn_vector fields beside its keyword index.",
      indexTypes: "HNSW and IVF, run by an engine such as Faiss (the default) or Lucene.",
      buildSettings: "m (default 16), ef_construction (default 100)",
      searchSetting: "ef_search (default 100, Faiss engine)",
      cosine: "space_type: cosinesimil selects cosine. The default is l2.",
      filtering: "A filter inside the knn query is applied during the search (Faiss and Lucene). A post_filter can return fewer results.",
      selective: "It can switch to exact search over the matching documents.",
      maxDimensions: "16,000",
      keyword: "BM25, the default similarity.",
      hybrid: "A hybrid query, merged by score normalisation or by RRF (rank_constant 60, from 2.19).",
      docs: "https://docs.opensearch.org/latest/vector-search/",
    },
    asOf: "2026-12",
  },
  /** Examples of document parsing tools, not a ranking. Each project's page was checked 2026-12-14. */
  parsingTools: {
    groups: [
      {
        label: "Web pages",
        tools: [{ name: "Trafilatura", does: "Extracts the main text and metadata from web pages.", docs: "https://github.com/adbar/trafilatura" }],
      },
      {
        label: "PDFs with a text layer",
        tools: [
          { name: "pypdf", does: "A pure-Python library that reads, splits and merges PDFs.", docs: "https://github.com/py-pdf/pypdf" },
          { name: "PyMuPDF", does: "Extracts text and renders pages; note its AGPL licence.", docs: "https://github.com/pymupdf/PyMuPDF" },
          { name: "pdfplumber", does: "Gives the position of every character, and pulls out tables.", docs: "https://github.com/jsvine/pdfplumber" },
        ],
      },
      {
        label: "Layout-aware parsers",
        tools: [
          { name: "Docling", does: "Parses many formats, with an understanding of PDF layout.", docs: "https://github.com/docling-project/docling" },
          { name: "Unstructured", does: "Open-source components for turning documents into pieces ready for ingestion.", docs: "https://github.com/Unstructured-IO/unstructured" },
        ],
      },
      {
        label: "OCR engines",
        tools: [
          { name: "Tesseract", does: "A long-standing open-source OCR engine.", docs: "https://github.com/tesseract-ocr/tesseract" },
          { name: "PaddleOCR", does: "Turns images and PDFs into structured data, in 100+ languages.", docs: "https://github.com/PaddlePaddle/PaddleOCR" },
        ],
      },
      {
        label: "Cloud document services",
        tools: [
          { name: "Amazon Textract", does: "Text and document analysis on AWS.", docs: "https://docs.aws.amazon.com/textract/latest/dg/what-is.html" },
          { name: "Google Document AI", does: "Turns unstructured documents into structured data.", docs: "https://docs.cloud.google.com/document-ai/docs/overview" },
          { name: "Azure Document Intelligence", does: "OCR and layout extraction on Azure.", docs: "https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/overview" },
        ],
      },
    ],
    asOf: "2026-12",
  },
  /**
   * Examples of rerankers, not a ranking. Each page was read 2026-12-14.
   */
  rerankers: {
    hosted: [
      {
        name: "Cohere Rerank",
        models: "rerank-v5.0-pro and rerank-v5.0-fast",
        docs: "https://docs.cohere.com/docs/rerank-overview",
      },
      { name: "Voyage AI rerankers", models: "rerank-3 and rerank-3-lite", docs: "https://docs.voyageai.com/docs/reranker" },
      {
        name: "Google ranking API",
        models: "semantic-ranker-default and semantic-ranker-fast",
        docs: "https://docs.cloud.google.com/generative-ai-app-builder/docs/ranking",
      },
    ],
    open: [
      { name: "BAAI/bge-reranker-v2-m3", licence: "Apache 2.0", docs: "https://huggingface.co/BAAI/bge-reranker-v2-m3" },
      {
        name: "cross-encoder/ms-marco-MiniLM-L6-v2",
        licence: "Apache 2.0",
        docs: "https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2",
      },
      { name: "mixedbread-ai/mxbai-rerank-base-v2", licence: "Apache 2.0", docs: "https://huggingface.co/mixedbread-ai/mxbai-rerank-base-v2" },
    ],
    asOf: "2026-12",
  },
  /**
   * Built-in citation features for your own documents. Read 2026-12-14.
   * https://platform.claude.com/docs/en/build-with-claude/citations and /search-results
   * https://developers.openai.com/api/docs/guides/tools-file-search
   * https://ai.google.dev/gemini-api/docs/file-search (redirects to aistudio.google.com/docs)
   */
  citations: {
    providers: [
      {
        label: "Anthropic (Claude)",
        how: "Set citations.enabled on the document or search result blocks you send.",
        returns: "Each text block lists its citations: the quoted cited_text and where in your source it came from.",
        note: "Can't be combined with structured outputs.",
        docs: "https://platform.claude.com/docs/en/build-with-claude/citations",
      },
      {
        label: "OpenAI",
        how: "Add the hosted file_search tool over a vector store of your files, in the Responses API.",
        returns: "file_citation annotations on the answer's text, with the file's ID and name.",
        note: "The retrieved passages aren't returned unless you ask for them.",
        docs: "https://developers.openai.com/api/docs/guides/tools-file-search",
      },
      {
        label: "Google (Gemini)",
        how: "Add the file_search tool over a File Search store.",
        returns: "file_citation annotations on the answer's text, with the file name and source.",
        note: "Features and limits differ by model.",
        docs: "https://ai.google.dev/gemini-api/docs/file-search",
      },
    ],
    asOf: "2026-12",
  },
  openModels: {
    families: ["Llama", "Mistral", "Qwen", "Gemma", "DeepSeek"],
    localRunners: ["Ollama", "LM Studio"],
    servingEngines: ["vLLM"],
    asOf: "2026-12",
  },
  /**
   * How an image is counted in tokens. The two providers shown count differently on purpose.
   * Anthropic: one token per 28×28-pixel patch, large images are scaled down first.
   * https://platform.claude.com/docs/en/build-with-claude/vision
   * Google: small images cost a flat amount, larger ones are cut into 768×768 tiles.
   * https://ai.google.dev/gemini-api/docs/tokens
   */
  imageTokens: {
    anthropic: { patchPx: 28, example: { width: 1000, height: 1000, tokens: 1296 } },
    /** Newer Gemini models also take a media resolution setting that caps the tokens per image. */
    google: { smallMaxPx: 384, tilePx: 768, tokensPerTile: 258 },
    asOf: "2026-12",
  },
  /**
   * Example model names per size tier, from each provider's own models page:
   * https://platform.claude.com/docs/en/about-claude/models/overview
   * https://developers.openai.com/api/docs/models
   * https://ai.google.dev/gemini-api/docs/models
   * Google's page doesn't label tiers; the grouping of its names here is ours.
   */
  modelTiers: {
    large: ["Claude Opus 5.5", "GPT-6.3 Astra", "Gemini 4 Carbon"],
    mid: ["Claude Sonnet 5.5", "GPT-6.2 Sol", "Gemini 4 Hydrogen"],
    small: ["Claude Haiku 5.5", "GPT-6 Luna", "Gemini 3.5 Flash-Lite"],
    asOf: "2026-12",
  },
  /**
   * How each provider streams a reply, and how a web stack passes it on. Checked 2026-12-16.
   * OpenAI: https://developers.openai.com/api/docs/guides/streaming-responses (usage on
   * `response.completed` is from the SDK's typed events in https://github.com/openai/openai-python)
   * Anthropic: https://platform.claude.com/docs/en/build-with-claude/streaming
   * Google: https://ai.google.dev/api/generate-content and https://ai.google.dev/gemini-api/docs/streaming
   * (both redirect to aistudio.google.com)
   * FastAPI: https://fastapi.tiangolo.com/tutorial/server-sent-events/
   * Next.js: https://nextjs.org/docs/app/api-reference/file-conventions/route
   * nginx: https://nginx.org/en/docs/http/ngx_http_proxy_module.html
   */
  streaming: {
    providers: [
      {
        id: "openai",
        label: "OpenAI (Responses API)",
        request: "stream: true",
        delta: "response.output_text.delta events",
        end: "response.completed, or response.incomplete or response.failed",
        usage: "response.usage on response.completed",
        error: "An error event, or response.failed",
        docs: "https://developers.openai.com/api/docs/guides/streaming-responses",
      },
      {
        id: "anthropic",
        label: "Anthropic (Messages API)",
        request: "stream: true",
        delta: "content_block_delta events holding a text_delta",
        end: "message_delta carries the stop_reason, then message_stop",
        usage: "usage on message_start and message_delta (cumulative)",
        error: "An error event, such as overloaded_error",
        docs: "https://platform.claude.com/docs/en/build-with-claude/streaming",
      },
      {
        id: "google",
        label: "Google (Gemini generateContent)",
        request: "call streamGenerateContent with ?alt=sse",
        delta: "chunks with candidates[].content.parts[].text",
        end: "candidates[].finishReason",
        usage: "usageMetadata",
        error: "Not documented for this method",
        docs: "https://ai.google.dev/api/generate-content",
      },
    ],
    googleNote: "Google's newer guides stream through its Interactions API, which names its events differently.",
    fastapi: {
      response: "EventSourceResponse",
      event: "ServerSentEvent",
      importLine: "from fastapi.sse import EventSourceResponse, ServerSentEvent",
      since: "0.135.0",
    },
    nextjs: "return new Response(stream), where stream is a ReadableStream",
    /** FastAPI's `EventSourceResponse` sets it for you; nginx obeys it. */
    proxyHeader: "X-Accel-Buffering: no",
    asOf: "2026-12",
  },
  /**
   * What each provider returns when something goes wrong. Checked 2026-12-16.
   * OpenAI: https://developers.openai.com/api/docs/guides/error-codes and
   * https://developers.openai.com/api/reference/overview
   * Anthropic: https://platform.claude.com/docs/en/api/errors
   * Google: https://ai.google.dev/gemini-api/docs/troubleshooting and its api-errors page
   * (both redirect to aistudio.google.com)
   */
  providerErrors: {
    providers: [
      {
        id: "openai",
        label: "OpenAI",
        rateLimit: "429",
        overloaded: "503 server_is_overloaded",
        server: "500",
        badKey: "401",
        requestId: "x-request-id header",
        docs: "https://developers.openai.com/api/docs/guides/error-codes",
      },
      {
        id: "anthropic",
        label: "Anthropic",
        rateLimit: "429 rate_limit_error",
        overloaded: "529 overloaded_error",
        server: "500 api_error",
        badKey: "401 authentication_error",
        requestId: "request-id header",
        docs: "https://platform.claude.com/docs/en/api/errors",
      },
      {
        id: "google",
        label: "Google",
        rateLimit: "429 rate_limit_exceeded or quota_exceeded",
        overloaded: "503 service_unavailable",
        server: "500 api_error",
        badKey: "401 authentication",
        requestId: "None documented",
        docs: "https://ai.google.dev/gemini-api/docs/troubleshooting",
      },
    ],
    asOf: "2026-12",
  },
  /**
   * Checked 2026-12-16.
   * Passwords: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
   * JWT: https://www.rfc-editor.org/rfc/rfc8725
   * OpenID Connect: https://openid.net/developers/how-connect-works/
   * Libraries: https://fastapi.tiangolo.com/tutorial/security/oauth2-jwt/ and
   * https://nextjs.org/docs/app/guides/authentication
   * Sessions: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
   * Access control: https://top10.owasp.org/2025/A01_2025-Broken_Access_Control/
   */
  auth: {
    password: {
      first: "Argon2id",
      minimum: "19 MiB of memory, 2 iterations, 1 degree of parallelism",
      others: "scrypt if Argon2id isn't available, bcrypt for old systems, PBKDF2 where FIPS-140 is required",
    },
    jwt: { standard: "RFC 7519", practices: "RFC 8725" },
    oidc: "OpenID Connect, a sign-in protocol built on OAuth 2.0",
    /** Examples from Next.js's guide and FastAPI's tutorial, not recommendations. */
    libraries: {
      next: ["Auth.js (NextAuth.js)", "Better Auth", "Clerk", "Auth0"],
      tokens: "PyJWT",
      passwords: "pwdlib",
    },
    accessControl: "OWASP Top 10:2025, A01 Broken Access Control",
    asOf: "2026-12",
  },
  /**
   * The versions and client names the code samples follow. Checked 2026-12-16.
   * https://pypi.org/pypi/fastapi/json, https://registry.npmjs.org/next/latest,
   * https://github.com/openai/openai-python, https://platform.claude.com/docs/en/api/sdks/python,
   * https://github.com/googleapis/python-genai
   */
  webStack: {
    fastapi: "0.168",
    next: "16.5",
    asyncClients: {
      openai: "AsyncOpenAI",
      anthropic: "AsyncAnthropic",
      google: "genai.Client().aio",
    },
    /** Re-checked 2026-12-17 (Phase 16): OpenAI and Anthropic from their SDK pages, Google from its README. */
    asyncio: {
      gather: "asyncio.gather",
      timeout: "asyncio.timeout",
      semaphore: "asyncio.Semaphore",
      sleep: "asyncio.sleep",
      toThread: "asyncio.to_thread",
    },
    asOf: "2026-12",
  },
  /**
   * Examples of job queues, read from each project's own page on 2026-12-17. Examples, not
   * recommendations. SQS's `VisibilityTimeout` default is from its developer guide.
   * https://docs.celeryq.dev/ , https://python-rq.org/ , https://dramatiq.io/ ,
   * https://arq-docs.helpmanual.io/ , https://docs.bullmq.io/ ,
   * https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html ,
   * https://fastapi.tiangolo.com/tutorial/background-tasks/
   */
  queues: {
    examples: [
      { name: "Celery", language: "Python", backs: "RabbitMQ or Redis (also Amazon SQS)", docs: "https://docs.celeryq.dev/" },
      { name: "RQ", language: "Python", backs: "Redis or Valkey", docs: "https://python-rq.org/" },
      { name: "Dramatiq", language: "Python", backs: "RabbitMQ or Redis", docs: "https://dramatiq.io/" },
      { name: "arq", language: "Python (asyncio)", backs: "Redis", docs: "https://arq-docs.helpmanual.io/" },
      { name: "BullMQ", language: "Node.js", backs: "Redis, Valkey or PostgreSQL", docs: "https://docs.bullmq.io/" },
      { name: "Amazon SQS", language: "any (a hosted queue)", backs: "a managed service", docs: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" },
    ],
    /** In one request's process, for small jobs only. */
    inProcess: { name: "BackgroundTasks", from: "fastapi", note: "For small jobs that need the app's own objects. FastAPI's docs point to bigger tools like Celery for heavy ones." },
    /** The terms, as SQS names them. */
    sqs: { visibilityTimeout: "VisibilityTimeout", visibilityDefault: "30 seconds", deadLetterSetting: "maxReceiveCount" },
    asOf: "2026-12",
  },
  /**
   * Discounted batch processing, read from each provider's docs on 2026-12-17.
   * OpenAI: https://developers.openai.com/api/docs/guides/batch
   * Anthropic: https://platform.claude.com/docs/en/build-with-claude/batch-processing
   * Google: https://ai.google.dev/gemini-api/docs/batch-api (redirects to aistudio.google.com/docs/batch-api)
   */
  batchApis: {
    providers: [
      {
        id: "openai",
        label: "OpenAI",
        name: "Batch API",
        discount: "50% off synchronous prices",
        window: "A 24-hour completion window",
        limits: "Up to 50,000 requests and 200 MB per batch",
        results: "A .jsonl output file, with failures in an error file; match lines by custom_id",
        docs: "https://developers.openai.com/api/docs/guides/batch",
      },
      {
        id: "anthropic",
        label: "Anthropic",
        name: "Message Batches API",
        discount: "50% of standard prices",
        window: "Most batches finish within an hour; a batch expires after 24 hours",
        limits: "Up to 100,000 requests or 256 MB per batch",
        results: "A .jsonl file at results_url, in any order; match by custom_id",
        docs: "https://platform.claude.com/docs/en/build-with-claude/batch-processing",
      },
      {
        id: "google",
        label: "Google",
        name: "Batch API",
        discount: "50% of the standard cost",
        window: "A target turnaround of 24 hours",
        limits: "Inline requests under 20 MB, or an input file up to 2 GB",
        results: "Inline responses, or a JSONL result file",
        docs: "https://aistudio.google.com/docs/batch-api",
      },
    ],
    asOf: "2026-12",
  },
  /**
   * The commands the lessons use, from https://redis.io/docs/latest/commands/ (set, get, incr, expire, ttl)
   * and https://redis.io/docs/latest/develop/ai/search-and-query/vectors/. Checked 2026-12-17.
   */
  redis: {
    set: "SET key value EX seconds",
    setIfAbsent: "SET key value NX EX seconds",
    get: "GET key",
    increment: "INCR key",
    expire: "EXPIRE key seconds",
    expireOnce: "EXPIRE key seconds NX",
    expireOnceSince: "7.0",
    ttl: "TTL key",
    vectorSearch: "Redis can index vectors (FLAT or HNSW) and search them by COSINE, L2 or IP distance.",
    docs: "https://redis.io/docs/latest/commands/",
    vectorDocs: "https://redis.io/docs/latest/develop/ai/search-and-query/vectors/",
    asOf: "2026-12",
  },
  /**
   * What each provider limits and how it tells you. Read from the rate-limit pages on 2026-12-17.
   * OpenAI: https://developers.openai.com/api/docs/guides/rate-limits
   * Anthropic: https://platform.claude.com/docs/en/api/rate-limits
   * Google: https://ai.google.dev/gemini-api/docs/rate-limits (redirects to aistudio.google.com/docs/rate-limits)
   * Retry-After: RFC 9110, section 10.2.3. The IETF's RateLimit header fields are still an Internet-Draft.
   */
  rateLimits: {
    providers: [
      {
        id: "openai",
        label: "OpenAI",
        limited: "Requests, tokens and images, per minute or day",
        tiers: "Usage tiers (Free, Build, Launch, Grow) that rise as total credit purchases reach thresholds",
        headers: "x-ratelimit-limit-requests, x-ratelimit-remaining-requests, x-ratelimit-reset-requests, the same three for tokens, and Retry-After",
        status: "429",
        docs: "https://developers.openai.com/api/docs/guides/rate-limits",
      },
      {
        id: "anthropic",
        label: "Anthropic",
        limited: "Requests, input tokens and output tokens per minute, for each model class",
        tiers: "Usage tiers, assigned automatically from usage history",
        headers: "anthropic-ratelimit-requests-limit, -remaining and -reset, the same for tokens, input tokens and output tokens, and retry-after",
        status: "429 rate_limit_error",
        docs: "https://platform.claude.com/docs/en/api/rate-limits",
      },
      {
        id: "google",
        label: "Google",
        limited: "Requests per minute and day, and input tokens per minute, for each project",
        tiers: "Free, then Tier 1 to 3 by spend",
        headers: "None documented on the rate-limits page",
        status: "429 RESOURCE_EXHAUSTED",
        docs: "https://ai.google.dev/gemini-api/docs/rate-limits",
      },
    ],
    retryAfter: { standard: "RFC 9110, section 10.2.3", forms: "a number of seconds, or a date" },
    draftHeaders: "RateLimit and RateLimit-Policy, from an IETF Internet-Draft that is not yet a standard",
    asOf: "2026-12",
  },
  /**
   * Row-level security in PostgreSQL, read from the current docs (PostgreSQL 19) on 2026-12-17.
   * https://www.postgresql.org/docs/current/ddl-rowsecurity.html
   * https://www.postgresql.org/docs/current/sql-createpolicy.html
   * https://www.postgresql.org/docs/current/sql-altertable.html
   * https://www.postgresql.org/docs/current/functions-admin.html (current_setting, set_config)
   * pgvector's cosine-distance operator: https://github.com/pgvector/pgvector
   * The docs' own policy example compares with `current_user`; comparing with a per-request setting is
   * the common pattern for tenants and is built from `current_setting` and `set_config`.
   */
  postgresRls: {
    enable: "ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;",
    force: "ALTER TABLE conversations FORCE ROW LEVEL SECURITY;",
    policy: "CREATE POLICY tenant_isolation ON conversations USING (tenant_id = current_setting('app.current_tenant', true));",
    setTenant: "SELECT set_config('app.current_tenant', $1, true);",
    /** `true` as the last argument limits the setting to the current transaction. */
    setLocalMeaning: "With is_local set to true, the new value only applies during the current transaction.",
    missingOk: "With missing_ok set to true, current_setting returns NULL instead of an error when the setting doesn't exist.",
    bypass: "Superusers and roles with the BYPASSRLS attribute always bypass row security. Table owners normally bypass it too, unless the table has FORCE ROW LEVEL SECURITY.",
    defaultDeny: "With row security enabled and no policy, no rows are visible or can be changed.",
    vectorOperator: "<=>",
    vectorOperatorMeans: "cosine distance in pgvector",
    docs: "https://www.postgresql.org/docs/current/ddl-rowsecurity.html",
    asOf: "2026-12",
  },
  /**
   * Examples of LLM gateways, read from each project's own pages on 2026-12-17. Examples, not
   * recommendations: this list changes quickly. Conventions: an OpenAI-compatible endpoint (the client
   * keeps its SDK and changes the base URL and the key), keys issued by the gateway, and budgets and
   * fallbacks set in the gateway. How a caller names its tenant differs by product.
   * https://docs.litellm.ai/docs/simple_proxy , https://docs.litellm.ai/docs/proxy/virtual_keys ,
   * https://docs.litellm.ai/docs/proxy/budgets , https://docs.litellm.ai/docs/proxy/customers ,
   * https://github.com/Portkey-AI/gateway , https://openrouter.ai/docs ,
   * https://developers.cloudflare.com/ai-gateway/ , https://vercel.com/docs/ai-gateway
   */
  gateways: {
    examples: [
      {
        name: "LiteLLM Proxy",
        kind: "Open source (MIT), self-hosted",
        line: "One OpenAI-compatible endpoint for 100+ providers. Virtual keys per user, team or project, each with budgets and rate limits; fallbacks and retries.",
        tenantHint: "Per-key and per-team budgets; a customer's identity can be sent in request headers (see its customers page).",
        docs: "https://docs.litellm.ai/docs/simple_proxy",
      },
      {
        name: "Portkey AI Gateway",
        kind: "Open source (MIT), with a hosted version",
        line: "Fallbacks, load balancing, retries, request timeouts and guardrails across many providers; virtual keys.",
        tenantHint: "Per-caller metadata headers and budgets weren't confirmed in the pages read.",
        docs: "https://github.com/Portkey-AI/gateway",
      },
      {
        name: "OpenRouter",
        kind: "Managed",
        line: "One API for many models, usable from the OpenAI SDK by changing the base URL; handles fallbacks between providers.",
        tenantHint: "Its attribution headers name your app, not your end users.",
        docs: "https://openrouter.ai/docs",
      },
      {
        name: "Cloudflare AI Gateway",
        kind: "Managed",
        line: "Analytics, logging, caching, rate limiting, retries and model fallback in front of your AI calls.",
        tenantHint: "Not confirmed in the pages read.",
        docs: "https://developers.cloudflare.com/ai-gateway/",
      },
      {
        name: "Vercel AI Gateway",
        kind: "Managed",
        line: "A hosted unified API; budgets per team, project, API key or member (an over-budget request is rejected), and ordered fallbacks.",
        tenantHint: "Spend is reported by user, tag or provider.",
        docs: "https://vercel.com/docs/ai-gateway",
      },
    ],
    /** The shape of the client change, shown in the lesson's sample. */
    baseUrlNote: "The client keeps its OpenAI SDK: only the base URL and the key change.",
    asOf: "2026-12",
  },
  /**
   * Examples of evaluation tools, read from each project's own pages on 2026-12-18 (through a fetching
   * agent). Examples, not recommendations. Where a licence or language wasn't on the page read, it is
   * left out rather than guessed. OpenAI's Evals API and dashboard were shut down on 2026-11-30 (its
   * page now points to Promptfoo), so it is not listed as a tool.
   * https://www.promptfoo.dev/docs/intro , https://github.com/confident-ai/deepeval ,
   * https://docs.ragas.io , https://inspect.aisi.org.uk/ , https://langfuse.com/docs/evaluation/overview ,
   * https://docs.langchain.com/langsmith/evaluation-concepts
   */
  evalTools: {
    examples: [
      {
        name: "promptfoo",
        line: "An open-source CLI and library for evaluating and red-teaming LLM apps. MIT licensed. Its assertions include code checks and model-graded ones such as llm-rubric.",
        docs: "https://www.promptfoo.dev/docs/intro",
      },
      {
        name: "DeepEval",
        line: "An open-source LLM evaluation framework that works like Pytest for LLM apps. Apache-2.0. Its metrics include LLM-as-a-judge ones such as G-Eval.",
        docs: "https://github.com/confident-ai/deepeval",
      },
      {
        name: "Ragas",
        line: "A library for moving from vibe checks to systematic evaluation loops, with LLM-driven metrics.",
        docs: "https://docs.ragas.io",
      },
      {
        name: "Inspect AI",
        line: "An open-source framework for model evaluations from the UK AI Security Institute, with model-graded scoring.",
        docs: "https://inspect.aisi.org.uk/",
      },
      {
        name: "Langfuse and LangSmith",
        line: "Observability platforms with evaluation built in: datasets, LLM-as-a-judge evaluators and human annotation.",
        docs: "https://langfuse.com/docs/evaluation/overview",
      },
    ],
    note: "OpenAI's own Evals API and dashboard shut down on 2026-11-30.",
    asOf: "2026-12",
  },
  /**
   * What the research says about model judges. Zheng et al. 2023 (arXiv 2306.05685), Wang et al. 2023
   * (arXiv 2305.17926) and Panickssery et al. 2024 (arXiv 2404.13076), read on 2026-12-18: Zheng's body
   * text verbatim in part, the other two as abstracts only.
   */
  llmJudge: {
    biases: [
      {
        id: "position",
        name: "Position bias",
        finding: "The verdict can change when two answers swap places. In the MT-Bench study GPT-4 gave the same verdict in both orders 65% of the time with the default prompt.",
        fix: "Judge both orders and keep a verdict only when it holds in both; treat the rest as a tie.",
        source: "Zheng et al., 2023 (arXiv 2306.05685); Wang et al., 2023 (arXiv 2305.17926)",
      },
      {
        id: "verbosity",
        name: "Verbosity bias",
        finding: "A judge can prefer a longer answer: in a padding test most judges were fooled, and GPT-4 resisted best.",
        fix: "Write a rubric that doesn't reward length, and test the judge with padded copies of failing answers.",
        source: "Zheng et al., 2023 (arXiv 2306.05685)",
      },
      {
        id: "self",
        name: "Self-preference",
        finding: "Judges can recognise their own writing and favour it. Zheng et al. saw higher win rates for a model's own answers but said they couldn't confirm a bias; a later study found a link between self-recognition and self-preference.",
        fix: "Where you can, judge with a model from a different family than the one that wrote the answer.",
        source: "Zheng et al., 2023; Panickssery et al., 2024 (arXiv 2404.13076, abstract read)",
      },
    ],
    agreement:
      "In the MT-Bench study GPT-4 agreed with human experts 85% of the time on pairs that had a winner, against 81% between two humans. Counting ties it was 66% against 63%.",
    reasoningFirst: "OpenAI's grader guide says its step format gives the model space to reason before the score.",
    asOf: "2026-12",
  },
  /**
   * The OWASP lists, read on 2026-12-18. `genai.owasp.org/llm-top-10/` still serves the 2025 edition;
   * the 2026 edition has its own page. The 2026 entry pages themselves weren't read, only the list.
   * https://genai.owasp.org/top-10-for-llm-applications-2026/ , https://genai.owasp.org/llmrisk/llm01-prompt-injection/ ,
   * https://genai.owasp.org/top-10-for-agentic-applications-2026/
   */
  owaspLlm: {
    edition: "2026",
    listUrl: "https://genai.owasp.org/top-10-for-llm-applications-2026/",
    entries: [
      { id: "LLM01:2026", name: "Prompt Injection" },
      { id: "LLM02:2026", name: "Sensitive Information Disclosure" },
      { id: "LLM03:2026", name: "Excessive Agency" },
      { id: "LLM04:2026", name: "Supply Chain" },
      { id: "LLM05:2026", name: "Data and Model Poisoning" },
      { id: "LLM06:2026", name: "Unbounded Consumption" },
      { id: "LLM07:2026", name: "Misinformation" },
      { id: "LLM08:2026", name: "Hidden Context Exposure" },
      { id: "LLM09:2026", name: "Vector and Embedding Weaknesses" },
      { id: "LLM10:2026", name: "Improper Output Handling" },
    ],
    promptInjection: "LLM01:2026 Prompt Injection",
    /** From the 2025 entry page (LLM01:2025), the only one read in full. */
    jailbreakNote: "OWASP's 2025 entry says jailbreaking is a form of prompt injection that makes the model disregard its safety protocols, and that the two terms are often used interchangeably.",
    agentic: { name: "OWASP Top 10 for Agentic Applications 2026", url: "https://genai.owasp.org/top-10-for-agentic-applications-2026/" },
    /** The 2026 entry pages, read in full on 2026-12-18 (Phase 19). */
    pages: {
      promptInjection: "https://genai.owasp.org/llm2026/llm012026-prompt-injection/",
      sensitiveInformation: "https://genai.owasp.org/llm2026/llm022026-sensitive-information-disclosure/",
      hiddenContext: "https://genai.owasp.org/llm2026/llm082026-hidden-context-exposure/",
      vectorWeaknesses: "https://genai.owasp.org/llm2026/llm092026-vector-and-embedding-weaknesses/",
      /** Read in full on 2026-12-18 (Phase 20). */
      excessiveAgency: "https://genai.owasp.org/llm2026/llm032026-excessive-agency/",
    },
    /** What those pages say, for lessons I8, I9 and I11. */
    notes: {
      indirect: "The prompt injection entry has a section on indirect injection: content the model takes in from outside, such as web pages, emails, retrieved passages and tool output.",
      secrets: "The sensitive information entry says never to store secrets, credentials or regulated data in system prompts.",
      hiddenContext: "The hidden context entry covers extraction of the system prompt and other non-user-facing context, and says not to put credentials or security-critical configuration in it.",
      crossTenant: "The vector and embedding entry lists cross-tenant leakage through a shared similarity search, and says to enforce tenant scoping inside the index query, not as a filter after retrieval.",
      excessiveAgency:
        "The excessive agency entry (LLM03:2026) says it enables damaging actions in response to unexpected, ambiguous or manipulated model output, whatever caused it (hallucination or injection). It names three root causes, excessive functionality, excessive permissions and excessive autonomy, and its prevention list includes minimising tools and their permissions, running tools in the user's context, human approval for high-impact actions, authorization in logic rather than the model's decision, monitoring and rate limits.",
    },
    asOf: "2026-12",
  },
  /**
   * What the providers, OWASP and the instruction-hierarchy paper say about prompt injection, read on
   * 2026-12-18. No page says "defences reduce the rate but never reach zero" in those words; the closest
   * verbatim lines are Google's "you can never guarantee perfection" and OWASP's "not a security
   * boundary". Every source points the same way: keep rights and reach limits in code.
   * https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks ,
   * https://developers.openai.com/api/docs/guides/agents/guardrails-approvals ,
   * https://aistudio.google.com/docs/safety-guidance ,
   * https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html ,
   * https://arxiv.org/abs/2404.13208
   */
  injectionGuidance: {
    sources: [
      {
        name: "Anthropic",
        advice: "Screen inputs and tool outputs, treat third-party content as untrusted, limit the model's access to data and actions so that a success does little damage, red-team your own app, and monitor outputs.",
        docs: "https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks",
      },
      {
        name: "OpenAI",
        advice: "Treat retrieved documents and tool results as untrusted, enforce the user's permissions on your server, limit what tools receive, require review for sensitive actions and test the boundaries.",
        docs: "https://developers.openai.com/api/docs/guides/agents/guardrails-approvals",
      },
      {
        name: "Google",
        advice: "Block unsafe inputs and filter outputs, use classifiers, limit misuse with per-user IDs and rate limits, and test adversarially. “No matter how much you test and mitigate, you can never guarantee perfection.”",
        docs: "https://aistudio.google.com/docs/safety-guidance",
      },
      {
        name: "OWASP cheat sheet",
        advice: "Keep trusted instructions apart from untrusted data, but “do not treat text labels or prompt wording as an enforcement boundary”; validate tool calls against the user's permissions; require approval for consequential actions.",
        docs: "https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html",
      },
    ],
    hierarchy: {
      name: "The Instruction Hierarchy (OpenAI, 2024)",
      finding: "Models often give system prompts the same priority as text from users and third parties. Training them to rank instructions by privilege improved robustness, but the paper doesn't claim to have solved it.",
      docs: "https://arxiv.org/abs/2404.13208",
    },
    /**
     * Simon Willison, 16 June 2025, read in full on 2026-12-18.
     * https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/
     */
    trifecta: {
      name: "The lethal trifecta",
      author: "Simon Willison",
      published: "2025-06-16",
      parts: ["access to your private data", "exposure to untrusted content", "the ability to externally communicate"],
      definition: "If an agent combines these three features, an attacker can easily trick it into accessing your private data and sending it to the attacker.",
      advice: "He says the only safe way is to avoid the combination entirely, and that nobody knows how to prevent it reliably with a guardrail.",
      docs: "https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/",
    },
    /** Only this paper separates the two terms. */
    definitions: {
      jailbreak: "an attack that aims to escape the safety behaviour trained into a model; it often doesn't conflict with earlier instructions",
      injection: "text in the input (typed by a user, or found in content the model reads) that the model treats as instructions",
    },
    asOf: "2026-12",
  },
  /**
   * Examples of guardrail tools, read from each project's own pages on 2026-12-18 (through a fetching
   * agent; not every docs site was reached). Examples, not recommendations: they change quickly.
   * Licences are given only where a page stated one.
   */
  guardrailTools: {
    examples: [
      {
        name: "Microsoft Presidio",
        checks: "Finds and anonymises personal data in text and images.",
        how: "Python libraries, or a Docker or REST service",
        docs: "https://presidio.dataprivacystack.org/",
      },
      {
        name: "NVIDIA NeMo Guardrails",
        checks: "Programmable controls: content safety, topic control, jailbreak and injection detection, PII, tool-call validation.",
        how: "Python library (Apache 2.0), or a server",
        docs: "https://github.com/NVIDIA-NeMo/Guardrails",
      },
      {
        name: "Guardrails AI",
        checks: "Validators from a hub, such as regex matches and toxic-language checks, plus structured output from a Pydantic schema.",
        how: "Python library (Apache-2.0), or a server. Its hosted inference was being discontinued in 2026, so check the current state.",
        docs: "https://github.com/guardrails-ai/guardrails",
      },
      {
        name: "Llama Guard and Prompt Guard",
        checks: "Models that classify inputs and outputs for harm categories, and detect prompt injection and jailbreaks.",
        how: "Open model weights, run by you",
        docs: "https://github.com/meta-llama/PurpleLlama",
      },
      {
        name: "OpenAI Moderation API",
        checks: "Flags harmful text and images in 13 categories. It does not check for prompt injection, personal data or topics.",
        how: "Hosted endpoint, free to use",
        docs: "https://developers.openai.com/api/docs/guides/moderation",
      },
      {
        name: "Google Cloud Model Armor",
        checks: "Responsible-AI filters, prompt injection and jailbreak detection, sensitive data and malicious URLs.",
        how: "Managed Google Cloud service, called on the prompt and on the reply",
        docs: "https://docs.cloud.google.com/security-command-center/docs/model-armor-overview",
      },
      {
        name: "Amazon Bedrock Guardrails",
        checks: "Content filters including prompt attacks, denied topics, sensitive information, contextual grounding checks.",
        how: "Managed AWS service, inline or through a standalone ApplyGuardrail call",
        docs: "https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html",
      },
    ],
    agentsSdk: {
      name: "OpenAI Agents SDK guardrails",
      note: "An input guardrail runs in parallel with the agent by default, so the first model call can already happen; set it to blocking to stop that. Output guardrails run after the agent finishes.",
      docs: "https://openai.github.io/openai-agents-python/guardrails/",
    },
    asOf: "2026-12",
  },
  /**
   * How two common RAG evaluation tools name and define the answer-level metrics, read on 2026-12-18 from
   * each tool's own docs (all eight pages in full). Examples, not recommendations: the APIs change.
   * https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/ ,
   * https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/answer_relevance/ ,
   * https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/context_precision/ ,
   * https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/context_recall/ ,
   * https://deepeval.com/docs/metrics-faithfulness , https://deepeval.com/docs/metrics-answer-relevancy ,
   * https://deepeval.com/docs/metrics-contextual-precision , https://deepeval.com/docs/metrics-contextual-recall
   */
  ragEvalMetrics: {
    metrics: [
      {
        id: "faithfulness",
        label: "Faithfulness",
        ragas: "Faithfulness: how factually consistent a response is with the retrieved context. The share of the response's claims that the retrieved context supports. No reference answer needed.",
        deepeval: "Faithfulness: whether the output factually aligns with the retrieval context. Truthful claims divided by all claims. No reference needed.",
      },
      {
        id: "relevance",
        label: "Answer relevance",
        ragas: "Response Relevancy (called Answer Relevancy in the text): how relevant a response is to the user input. It is computed with embeddings: the response is turned back into questions, and their similarity to the real question is averaged.",
        deepeval: "Answer Relevancy: how relevant the output is to the input. A judge model extracts statements from the output and counts the relevant ones. Needs no reference.",
      },
      {
        id: "precision",
        label: "Context precision",
        ragas: "Context Precision: the retriever's ability to rank relevant chunks higher than irrelevant ones. Some variants need a reference answer and some don't.",
        deepeval: "Contextual Precision: whether the relevant nodes in the retrieval context are ranked above the irrelevant ones. Needs the expected output.",
      },
      {
        id: "recall",
        label: "Context recall",
        ragas: "Context Recall: how many of the relevant pieces of information were retrieved. The share of the reference's claims that the retrieved context supports, so it always needs a reference.",
        deepeval: "Contextual Recall: how far the retrieval context aligns with the expected output. Attributable statements divided by all statements. Needs the expected output.",
      },
    ],
    note: "The names and formulas differ between tools: Ragas's precision weights by rank, and its answer relevance uses embeddings, while DeepEval's uses a judge. Read the page of whichever tool you use before comparing numbers.",
    docs: { ragas: "https://docs.ragas.io", deepeval: "https://deepeval.com/docs/metrics-faithfulness" },
    asOf: "2026-12",
  },
  /**
   * What the three providers say about API data, read on 2026-12-18 from their own pages. Anthropic's
   * pages don't say how to get a zero-data-retention agreement (the article that does wasn't read), and
   * Google's pages mention no ZDR option.
   * https://developers.openai.com/api/docs/guides/your-data ,
   * https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training ,
   * https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data ,
   * https://aistudio.google.com/docs/terms , https://aistudio.google.com/docs/billing
   */
  dataRetention: {
    providers: {
      openai: {
        label: "OpenAI API",
        training: "Not used to train or improve models unless you opt in.",
        retention: "Abuse-monitoring logs are kept for up to 30 days by default. Some stored application state lasts longer: the Responses API keeps it 30 days by default, and some endpoints keep data until you delete it.",
        options: "Eligible customers can be approved for Zero Data Retention or Modified Abuse Monitoring. Approval is by OpenAI, through its sales team.",
        docs: "https://developers.openai.com/api/docs/guides/your-data",
      },
      anthropic: {
        label: "Anthropic API",
        training: "Commercial products' inputs and outputs aren't used to train models by default. Feedback you submit is the exception.",
        retention: "Inputs and outputs are deleted from the backend within 30 days. Content flagged for policy violations can be kept for up to 2 years, and its classification scores for up to 7 years.",
        options: "A zero-data-retention agreement can change this. The pages read don't say how to get one.",
        docs: "https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data",
      },
      google: {
        label: "Gemini API",
        training: "Depends on the tier. On the unpaid tier, Google uses your content to improve its products and humans may review it. On the paid tier, it doesn't use prompts or responses to improve its products.",
        retention: "Paid tier: prompts and responses are logged for a limited period, solely to detect and prevent violations. No number of days is stated. Grounding with Google Search stores prompts and output for 30 days.",
        options: "The paid tier comes with a data processing addendum. The pages read mention no zero-retention option.",
        docs: "https://aistudio.google.com/docs/terms",
      },
    },
    note: "Terms differ by plan and region, and they change. Check the current page for your own account before you send customer data.",
    asOf: "2026-12",
  },
  /**
   * Agent evaluation, read on 2026-12-18 (Phase 20). Chen et al. and tau-bench through their arXiv HTML
   * versions (the sections quoted, not the appendices); the tool pages in full, except promptfoo's, which
   * came partly as a summary. No tool page read states a licence, so none is given.
   * https://arxiv.org/abs/2107.03374 , https://arxiv.org/abs/2406.12045 ,
   * https://www.anthropic.com/research/demystifying-evals-for-ai-agents
   */
  agentEval: {
    passAtK: {
      definition: "pass@k asks whether at least one of k attempts succeeded. Chen et al. (2021) count a problem as solved if any sample passes the unit tests.",
      source: "Chen et al., 2021 (arXiv 2107.03374), section 2.1",
    },
    passHatK: {
      definition: "pass^k is the chance that all k independent trials of a task succeed, averaged across tasks. The tau-bench paper proposed it for agents that act for real users.",
      example: "In the tau-bench paper, a gpt-4o agent with pass^1 of 61.2% in the retail domain fell to about 25% at pass^8.",
      source: "Yao et al., 2024 (arXiv 2406.12045), sections 1, 3 and 5.1",
    },
    /** Anthropic's engineering article, read in full: the same two definitions, and the advice to grade the outcome. */
    outcomeAdvice:
      "Anthropic's guide to agent evals says it is often better to grade what the agent produced than the path it took, and defines the outcome as the final state of the environment at the end of the trial. It calls rigid step-sequence checks brittle.",
    outcomeSource: "https://www.anthropic.com/research/demystifying-evals-for-ai-agents",
    /** The arithmetic the lesson shows: a task an agent solves 80% of the time, over 5 runs. */
    reliabilityExample: { perRun: 0.8, runs: 5, allPass: 0.8 ** 5 },
    tools: [
      {
        name: "DeepEval",
        line: "Has a tool-correctness metric (whether every expected tool was called, mostly deterministic) and a task-completion metric that uses a judge over the agent's full trace.",
        docs: "https://deepeval.com/docs/metrics-tool-correctness",
      },
      {
        name: "LangChain agentevals",
        line: "An open-source package for evaluating an agent's trajectory, the exact sequence of messages including tool calls, with strict, unordered, subset and superset match modes and a judge evaluator.",
        docs: "https://docs.langchain.com/langsmith/trajectory-evals",
      },
      {
        name: "promptfoo",
        line: "Has assertions on traced tool use, tool arguments and tool order, and an F1 score over the set of tools called.",
        docs: "https://www.promptfoo.dev/docs/configuration/expected-outputs/deterministic/",
      },
      {
        name: "Inspect AI",
        line: "Supports several approaches to agent evaluations, including ReAct, custom and multi-agent agents.",
        docs: "https://inspect.aisi.org.uk/agents.html",
      },
    ],
    note: "Metric names and match modes differ between tools. Read the page of the one you use before comparing numbers.",
    asOf: "2026-12",
  },
  /**
   * OpenTelemetry for Python, read on 2026-12-19 (Phase 21) from opentelemetry.io: the Python status
   * table, the instrumentation and exporter pages, and the SDK configuration pages. Phase 22 adds the
   * Collector processors and the sampler settings the lessons use. Phase 23 re-checked the Python
   * status table and added the transform processor.
   */
  otel: {
    parts: [
      { name: "API", what: "what your code calls to make spans, metrics and logs; it does nothing until an SDK is installed" },
      { name: "SDK", what: "the implementation: tracer provider, span processors, samplers and exporters" },
      { name: "OTLP", what: "the OpenTelemetry Protocol that exporters use to send telemetry" },
      { name: "Collector", what: "a separate service that receives, processes and exports telemetry" },
    ],
    pythonStatus: { traces: "Stable", metrics: "Stable", logs: "Development" },
    pythonMinimum: "3.10",
    packages: {
      api: "opentelemetry-api",
      sdk: "opentelemetry-sdk",
      otlpHttp: "opentelemetry-exporter-otlp-proto-http",
      otlpGrpc: "opentelemetry-exporter-otlp-proto-grpc",
    },
    code: {
      importTrace: "from opentelemetry import trace",
      getTracer: 'tracer = trace.get_tracer("acme.assist")',
      startSpan: "tracer.start_as_current_span",
      setAttribute: "span.set_attribute",
      addEvent: "span.add_event",
      recordException: "span.record_exception",
      statusImport: "from opentelemetry.trace import Status, StatusCode",
      setError: "span.set_status(Status(StatusCode.ERROR))",
      defaultStatus: "By default, all spans are Unset, which means a span completed without error.",
    },
    env: {
      serviceName: { name: "OTEL_SERVICE_NAME", default: "unknown_service" },
      propagators: { name: "OTEL_PROPAGATORS", default: "tracecontext,baggage" },
      sampler: { name: "OTEL_TRACES_SAMPLER", default: "parentbased_always_on" },
      endpoint: { name: "OTEL_EXPORTER_OTLP_ENDPOINT", default: "http://localhost:4317 (gRPC) or http://localhost:4318 (HTTP)" },
    },
    /** W3C Trace Context Level 1, a W3C Recommendation of 23 November 2021. */
    traceContext: {
      spec: "W3C Trace Context",
      status: "W3C Recommendation, 23 November 2021",
      example: "00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01",
      url: "https://www.w3.org/TR/trace-context/",
    },
    docs: {
      python: "https://opentelemetry.io/docs/languages/python/",
      instrumentation: "https://opentelemetry.io/docs/languages/python/instrumentation/",
      exporters: "https://opentelemetry.io/docs/languages/python/exporters/",
      config: "https://opentelemetry.io/docs/languages/sdk-configuration/general/",
      processors: "https://opentelemetry.io/docs/collector/components/processor/",
      tailSampling: "https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md",
      batching: "https://github.com/open-telemetry/opentelemetry-collector/blob/main/processor/batchprocessor/README.md",
      sampling: "https://opentelemetry.io/docs/concepts/sampling/",
    },
    /** Python for a tracer provider, metric instruments and samplers. */
    sdkCode: {
      imports: [
        "from opentelemetry import metrics, trace",
        "from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter",
        "from opentelemetry.sdk.resources import Resource",
        "from opentelemetry.sdk.trace import TracerProvider",
        "from opentelemetry.sdk.trace.export import BatchSpanProcessor",
      ],
      resource: "Resource.create",
      provider: "TracerProvider",
      processor: "BatchSpanProcessor",
      exporter: "OTLPSpanExporter()",
      addProcessor: "provider.add_span_processor",
      setProvider: "trace.set_tracer_provider",
      getMeter: 'metrics.get_meter("acme.assist")',
      histogram: "meter.create_histogram",
      counter: "meter.create_counter",
    },
    /** The values of OTEL_TRACES_SAMPLER a lesson needs; OTEL_TRACES_SAMPLER_ARG holds the ratio. */
    samplers: { alwaysOn: "always_on", ratio: "traceidratio", parentRatio: "parentbased_traceidratio", argument: "OTEL_TRACES_SAMPLER_ARG" },
    /** The Collector's processors, from the components table and their READMEs. */
    collector: {
      /** Its README says the transform processor supersedes it. */
      attributes: { name: "attributes", does: "adds, changes or deletes attributes" },
      transform: { name: "transform", does: "changes telemetry with short statements, such as renaming an attribute" },
      redaction: { name: "redaction", does: "removes attributes that aren't allowed and masks values that match", where: "the contrib and Kubernetes distributions" },
      filter: { name: "filter", does: "drops spans, metrics or logs that match a condition" },
      tailSampling: {
        name: "tail_sampling",
        where: "the contrib and Kubernetes distributions, beta for traces",
        policies: ["status_code", "latency", "numeric_attribute", "probabilistic", "string_attribute"],
        defaultWait: "30s",
        caveat: "All spans of a trace must reach the same Collector instance.",
      },
      batching: "The batch processor is deprecated: enable batching on each exporter instead (sending_queue.batch).",
    },
    asOf: "2026-12",
  },
  /**
   * Service level objectives, read on 2026-12-19 (Phase 22) from Google's SRE books: chapter 4 of
   * the SRE book and "Alerting on SLOs" in the SRE Workbook.
   */
  slo: {
    sli: "a carefully defined quantitative measure of some aspect of the level of service that is provided",
    slo: "a target value or range of values for a service level that is measured by an SLI",
    errorBudget: "the number of allowed bad events",
    burnRate: "how fast, relative to the SLO, the service consumes the error budget",
    /** The workbook's recommended starting alerts for a 99.9% SLO. */
    alerts: [
      { severity: "Page", window: "1 hour", burnRate: 14.4, budgetUsed: "2%" },
      { severity: "Page", window: "6 hours", burnRate: 6, budgetUsed: "5%" },
      { severity: "Ticket", window: "3 days", burnRate: 1, budgetUsed: "10%" },
    ],
    percentiles: "Google's SRE book: \"We generally prefer to work with percentiles rather than the mean\".",
    docs: {
      objectives: "https://sre.google/sre-book/service-level-objectives/",
      alerting: "https://sre.google/workbook/alerting-on-slos/",
    },
    asOf: "2026-12",
  },
  /**
   * OpenTelemetry's GenAI semantic conventions, read on 2026-12-19 (Phases 21 and 23). They have moved
   * out of the main semantic-conventions repository into their own, whose first standalone release is
   * v0.1.0 (depends on semantic-conventions v1.45.0). The opentelemetry.io pages now only say "moved".
   * Read: client-inference.md, execute-tool.md, invoke-agent.md, retrieval.md, the span and metric
   * registry pages, the CHANGELOG and docs/README.md, partly as summaries (see Known issues), and the
   * general attribute naming page of semantic-conventions.
   */
  genaiSemconv: {
    release: "v0.1.0",
    status: "Development",
    statusNote: "The GenAI conventions are marked Development: names have changed before and may change again. Pin the release you follow.",
    repository: "https://github.com/open-telemetry/semantic-conventions-genai",
    changelog: "https://github.com/open-telemetry/semantic-conventions-genai/blob/main/CHANGELOG.md",
    spanNames: {
      inference: "{gen_ai.operation.name} {gen_ai.request.model}",
      tool: "{gen_ai.operation.name} {gen_ai.tool.name}",
      agent: "{gen_ai.operation.name} {gen_ai.agent.name}",
      retrieval: "{gen_ai.operation.name}",
    },
    operations: { chat: "chat", tool: "execute_tool", agent: "invoke_agent", retrieval: "retrieval", embeddings: "embeddings" },
    attributes: {
      operation: "gen_ai.operation.name",
      provider: "gen_ai.provider.name",
      requestModel: "gen_ai.request.model",
      responseModel: "gen_ai.response.model",
      maxTokens: "gen_ai.request.max_tokens",
      temperature: "gen_ai.request.temperature",
      inputTokens: "gen_ai.usage.input_tokens",
      outputTokens: "gen_ai.usage.output_tokens",
      cacheReadTokens: "gen_ai.usage.cache_read.input_tokens",
      cacheWriteTokens: "gen_ai.usage.cache_write.input_tokens",
      finishReasons: "gen_ai.response.finish_reasons",
      conversationId: "gen_ai.conversation.id",
      errorType: "error.type",
      promptName: "gen_ai.prompt.name",
      promptVersion: "gen_ai.prompt.version",
      agentName: "gen_ai.agent.name",
      toolName: "gen_ai.tool.name",
      toolCallId: "gen_ai.tool.call.id",
      toolArguments: "gen_ai.tool.call.arguments",
      toolResult: "gen_ai.tool.call.result",
      inputMessages: "gen_ai.input.messages",
      outputMessages: "gen_ai.output.messages",
      systemInstructions: "gen_ai.system_instructions",
      toolDefinitions: "gen_ai.tool.definitions",
      retrievalTopK: "gen_ai.retrieval.top_k",
      retrievalQuery: "gen_ai.retrieval.query.text",
      retrievalDocuments: "gen_ai.retrieval.documents",
    },
    /** Opt-in: instrumentations should not capture them by default. */
    optIn: ["gen_ai.input.messages", "gen_ai.output.messages", "gen_ai.system_instructions", "gen_ai.tool.definitions", "gen_ai.tool.call.arguments", "gen_ai.tool.call.result", "gen_ai.retrieval.query.text", "gen_ai.retrieval.documents"],
    contentDefault: "Message content is opt-in: instrumentations should not capture it by default, but should offer a setting to turn it on.",
    /**
     * The conventions name the setting OTEL_INSTRUMENTATION_GENAI_CAPTURE_CONTENT (default NO_CONTENT);
     * the OpenAI instrumentation for Python reads OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT.
     */
    captureSetting: {
      conventions: "OTEL_INSTRUMENTATION_GENAI_CAPTURE_CONTENT",
      values: ["NO_CONTENT", "SPAN_ONLY", "EVENT_ONLY", "SPAN_AND_EVENT"],
      openaiPython: "OTEL_INSTRUMENTATION_GENAI_CAPTURE_MESSAGE_CONTENT",
      note: "The conventions and the Python instrumentation for OpenAI name the setting differently. Check the one your library reads.",
    },
    /** Histograms and counters; v0.1.0 replaced one token histogram that had a token-type attribute. */
    metrics: {
      inputTokens: { name: "gen_ai.client.inference.operation.input_tokens", instrument: "histogram", unit: "{token}" },
      outputTokens: { name: "gen_ai.client.inference.operation.output_tokens", instrument: "histogram", unit: "{token}" },
      duration: { name: "gen_ai.client.inference.duration", instrument: "histogram", unit: "s" },
      usageCounter: "gen_ai.client.inference.usage.input_tokens",
      required: ["gen_ai.operation.name", "gen_ai.provider.name"],
    },
    renames: [
      { what: "attribute", from: "gen_ai.usage.cache_creation.input_tokens", to: "gen_ai.usage.cache_write.input_tokens" },
      { what: "metric", from: "gen_ai.client.token.usage", to: "gen_ai.client.inference.operation.input_tokens" },
    ],
    retrieval: "The release defines a retrieval span (operation name retrieval), with a top-k attribute and opt-in ones for the query text and the documents.",
    customNames: {
      rule: "It is not recommended to use existing OpenTelemetry semantic convention namespace as a prefix for a new company- or application-specific attribute name.",
      url: "https://github.com/open-telemetry/semantic-conventions/blob/main/docs/general/naming.md",
    },
    otherConventions: {
      name: "OpenInference",
      maker: "Arize",
      note: "Some tools have AI conventions of their own. LangSmith and Langfuse document reading OpenInference's attribute names as well as the gen_ai ones.",
    },
    asOf: "2026-12",
  },
  /** Examples only, read on 2026-12-19 (Phase 21) from each project's own page. Not ranked, not recommended. */
  otelGenaiInstrumentation: {
    examples: [
      {
        name: "OpenTelemetry GenAI instrumentations",
        maker: "OpenTelemetry",
        what: "Python packages for provider SDKs and agent frameworks, such as opentelemetry-instrumentation-openai-v2 and opentelemetry-instrumentation-google-genai; new development has moved to the opentelemetry-python-genai repository",
        docs: "https://github.com/open-telemetry/opentelemetry-python-genai",
      },
      {
        name: "OpenLLMetry",
        maker: "Traceloop",
        what: "a set of extensions built on top of OpenTelemetry for LLM applications (Apache 2.0)",
        docs: "https://github.com/traceloop/openllmetry",
      },
      {
        name: "OpenInference",
        maker: "Arize",
        what: "a specification and instrumentations that record an AI application as OpenTelemetry traces: LLM calls, tool use and retrieval (Apache 2.0)",
        docs: "https://github.com/Arize-ai/openinference",
      },
    ],
    asOf: "2026-12",
  },
  /**
   * The roadmap's four platforms, read on 2026-12-19 (Phases 21 and 23) from each maker's own docs,
   * licence files and pricing pages. Features change quickly. Listed in the roadmap's order, not ranked.
   */
  observabilityPlatforms: {
    langsmith: {
      name: "LangSmith",
      maker: "LangChain",
      line: "instrument an LLM application, investigate traces and monitor performance in production",
      source: "A commercial platform: its docs name no open-source licence",
      hosting: "LangChain's cloud (US or EU among its regions), hybrid, or self-hosted as an add-on to the Enterprise plan",
      otel: "Accepts OTLP over HTTP; reads OpenTelemetry's GenAI attributes, OpenInference and OpenLLMetry",
      beyond: "Dashboards and alerts, online and offline evaluations, datasets, annotation queues, prompt management",
      docs: "https://docs.langchain.com/langsmith/home",
    },
    langfuse: {
      name: "Langfuse",
      maker: "Langfuse (its licence names ClickHouse, Inc.)",
      line: "an open-source, self-hostable AI engineering platform that captures traces through its SDKs or OpenTelemetry",
      source: "Open source (MIT), apart from the enterprise folders, which have their own licence",
      hosting: "Its cloud (US, EU and Japan regions, and a HIPAA one), or self-hosted with a free core",
      otel: "Accepts OTLP over HTTP, not gRPC; aims to follow the GenAI conventions and also maps OpenInference",
      beyond: "Dashboards and alerts, prompt management, evaluations, datasets and experiments",
      docs: "https://langfuse.com/docs",
    },
    phoenix: {
      name: "Arize Phoenix",
      maker: "Arize AI",
      line: "a source-available platform to trace and evaluate AI agents, which accepts traces over OpenTelemetry",
      source: "Source-available under the Elastic License 2.0",
      hosting: "Self-hosted, free with no feature limits; Arize's managed product is a separate one, Arize AX",
      otel: "Accepts OTLP over HTTP; its instrumentation is OpenInference, so check how it reads the gen_ai attributes you send",
      beyond: "Evaluations, datasets and experiments, prompt management, annotations, project dashboards",
      docs: "https://arize.com/docs/phoenix",
    },
    cloud: {
      name: "Cloud observability",
      services: [
        {
          cloud: "AWS",
          traces: "AWS X-Ray",
          metrics: "Amazon CloudWatch",
          logs: "CloudWatch Logs",
          otel: "CloudWatch has OTLP endpoints for traces, metrics and logs, over HTTP only",
          docs: "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-OTLPEndpoint.html",
        },
        {
          cloud: "Azure",
          traces: "Azure Monitor Application Insights",
          metrics: "Azure Monitor Metrics",
          logs: "Azure Monitor Logs",
          otel: "The documented route for code is Microsoft's OpenTelemetry Distro",
          docs: "https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-overview",
        },
        {
          cloud: "Google Cloud",
          traces: "Cloud Trace",
          metrics: "Cloud Monitoring",
          logs: "Cloud Logging",
          otel: "Its Telemetry (OTLP) API takes traces, metrics and logs",
          docs: "https://docs.cloud.google.com/stackdriver/docs/reference/telemetry/overview",
        },
      ],
    },
    asOf: "2026-12",
  },
} as const;

export type ProviderId = "openai" | "anthropic" | "google";

/** `2026-12` → `December 2026`. */
export function formatAsOf(asOf: string): string {
  const [year, month] = asOf.split("-").map(Number);
  const names = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  return `${names[month - 1]} ${year}`;
}

export function exampleCost(inputTokens: number, outputTokens: number): number {
  const { inputPerMillion, outputPerMillion } = FACTS.examplePrice;
  return (inputTokens * inputPerMillion + outputTokens * outputPerMillion) / 1_000_000;
}
