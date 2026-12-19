/**
 * The AI Observability lessons' code samples: Python, at most 15 lines, with OpenTelemetry's Python
 * API. Package, function and attribute names come from `FACTS.otel` and `FACTS.genaiSemconv`. Names
 * such as `search`, `model`, `TOOLS`, `index` and `redact` stand for the reader's own code.
 */
import { FACTS } from "@/data/facts";

const { code } = FACTS.otel;
const A = FACTS.genaiSemconv.attributes;
const OP = FACTS.genaiSemconv.operations;

export const OBS_SAMPLES = {
  spans: [
    `Nested spans for one request (pip install ${FACTS.otel.packages.api} ${FACTS.otel.packages.sdk})`,
    `${code.importTrace}

${code.getTracer}

def handle_chat(request):
    with ${code.startSpan}("POST /v1/chat") as span:
        ${code.setAttribute}("acme.tenant", request.tenant)
        with ${code.startSpan}("retrieval knowledge-base"):
            chunks = search(request.question)
        with ${code.startSpan}(f"${OP.chat} {MODEL}") as llm:
            llm.set_attribute("${A.requestModel}", MODEL)
            reply = model.generate(request.question, chunks)
        return reply`,
  ],
  tool: [
    "A tool call in its own span, with the error recorded when it fails",
    `${code.statusImport}

def run_tool(call):
    with ${code.startSpan}(f"${OP.tool} {call.name}") as span:
        ${code.setAttribute}("${A.toolName}", call.name)
        ${code.setAttribute}("${A.toolArguments}", json.dumps(redact(call.args)))
        try:
            result = TOOLS[call.name](**call.args)
        except Exception as error:
            ${code.recordException}(error)
            ${code.setError}
            raise
        ${code.setAttribute}("${A.toolResult}", json.dumps(result))
        return result`,
  ],
  retrieval: [
    "A retrieval span: IDs, versions and scores, in the app's own namespace",
    `def retrieve(question, tenant):
    filters = {"tenant": tenant, "status": "current", "language": detect(question)}
    with ${code.startSpan}("retrieval knowledge-base") as span:
        ${code.setAttribute}("acme.retrieval.query", question)
        ${code.setAttribute}("acme.retrieval.filters", json.dumps(filters))
        ${code.setAttribute}("acme.retrieval.k", 3)
        ${code.setAttribute}("acme.retrieval.index_version", INDEX_VERSION)
        hits = index.search(question, filters=filters, k=3)
        ${code.setAttribute}("acme.retrieval.chunk_ids", [h.id for h in hits])
        ${code.setAttribute}("acme.retrieval.doc_versions", [h.doc_version for h in hits])
        ${code.setAttribute}("acme.retrieval.scores", [h.score for h in hits])
        return hits`,
  ],
  logger: [
    "One JSON line per request, joined to the trace, with email addresses redacted",
    `import json, logging, re
${code.importTrace}

EMAIL = re.compile(r"[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+")
log = logging.getLogger("acme.assist")

def log_request(request, status, error_type=None):
    context = trace.get_current_span().get_span_context()
    log.info(json.dumps({
        "request_id": request.id,
        "trace_id": format(context.trace_id, "032x"),
        "tenant": request.tenant, "route": request.route,
        "status": status, "error_type": error_type,
        "message": EMAIL.sub("[email]", request.summary),
    }))`,
  ],
} as const;
