# AI Developer path: topics

Source: Pathfinder AI, `E:\Projects\Claude Code\4_Others\Roadmaps\data\roadmap.ts` (track `developer`; phases start at lines 438, 489, 548, 610, 679, 740, 802). Copy each topic's **summary** verbatim from that file when building `data/curriculum.ts`. The snapshot below gives the order, names and subtopic groups as of 2026-12-12.

The foundation phases (Programming, Math, ML; track `common`) are **out of scope**.

| Order | AI Quest `TopicId` | Pathfinder phase id | Title (subtitle) | Duration | v1 status |
|---|---|---|---|---|---|
| 1 | `llm-fundamentals` | `dev-llm-lighthouse` | LLM Fundamentals (Pathfinder island: LLM Lighthouse) | 1–2 weeks | **live** |
| 2 | `prompt-engineering` | `dev-prompt-workshop` | Prompt Engineering (Prompt Workshop) | 1–2 weeks | soon |
| 3 | `rag` | `dev-rag-library` | Retrieval-Augmented Generation (RAG Library) | 2–8 weeks | soon |
| 4 | `ai-agents` | `dev-agent-hq` | AI Agents (Agent HQ) | ~1 month | soon |
| 5 | `ai-app-engineering` | `dev-app-factory` | AI Application Engineering (App Factory) | ~1 month | soon |
| 6 | `ai-eval-security` | `dev-shield-fort` | AI Evaluation & Security (Shield Fort) | — | soon |
| 7 | `ai-observability` | `dev-watchtower` | AI Observability (Watchtower) | — | soon |

## Subtopic groups (for the "Coming soon" cards and later topic plans)
**1. LLM Fundamentals.** Tools: OpenAI API, Anthropic API, Google API.
- How LLMs read: what LLMs are, tokens, tokenization, embeddings, context window
- Generation & limits: inference, temperature, top-p, hallucination, model limitations
- Choosing models: open models, model selection, multimodal models

**2. Prompt Engineering.** Curriculum: [prompt-engineering.md](prompt-engineering.md).
- Instructing: system instructions, user prompts, few-shot prompting, context engineering
- Structured outputs: structured outputs, JSON Schema, Pydantic
- Prompts as code: prompt templates, prompt versioning
- Anti-patterns: endlessly making prompts longer; putting business logic entirely inside prompts; trusting LLM output without validation
- Project: AI Customer Support Assistant

**3. RAG.** Tools: PostgreSQL + pgvector, Qdrant, Elasticsearch/OpenSearch. Curriculum: [rag.md](rag.md).
- Ingestion: parsing & OCR, chunking, metadata, embeddings
- Retrieval: vector databases, vector search, similarity search, metadata filtering, hybrid search, reranking
- Answer & check: grounding, citations, retrieval evaluation
- Project: Company Knowledge Assistant

**4. AI Agents.** Curriculum: [ai-agents.md](ai-agents.md).
- Tools: tool calling, function calling
- Reasoning: agent loops, ReAct, planning
- State & memory: state, memory
- Orchestration: workflow patterns, routing, retries, human approval
- Frameworks & MCP: LangGraph, OpenAI Agents SDK, MCP, MCP primitives
- Project: AI Research Agent

**5. AI Application Engineering.** Curriculum: [ai-app-engineering.md](ai-app-engineering.md).
- Speed & scale: streaming responses, async processing, background jobs, caching, semantic caching
- Users & access: authentication, authorization, multi-tenancy, rate limiting
- Model layer: model routing, LLM gateways, cost optimization
- Robust APIs: API design, error handling
- Project: Production AI SaaS

**6. AI Evaluation & Security.** Curriculum: [ai-eval-security.md](ai-eval-security.md).
- LLM & RAG evaluation: test datasets, LLM-as-a-judge, hallucination testing, RAG evaluation, regression testing
- Agent evaluation: agent task success, tool-call accuracy, trajectory evaluation
- Attacks: prompt injection, indirect prompt injection, jailbreaks, sensitive data leakage, tool abuse
- Guardrails & access: input & output guardrails, least privilege, authorization, tenant isolation

**7. AI Observability.** Tools: LangSmith, Langfuse, Arize Phoenix, Cloud observability. Curriculum: [ai-observability.md](ai-observability.md).
- Traces: traces & spans, LLM & tool call tracing, retrieval tracing
- Metrics: latency, token usage & cost, success & failure rates
- Logs: error & request logs, tool logs, audit logs
- OpenTelemetry: OpenTelemetry, GenAI semantic conventions
