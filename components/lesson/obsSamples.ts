/**
 * The AI Observability lessons' code samples: Python, at most 15 lines, with OpenTelemetry's Python
 * API. Package, function and attribute names come from `FACTS.otel` and `FACTS.genaiSemconv`. Names
 * such as `search`, `model`, `TOOLS`, `index` and `redact` stand for the reader's own code.
 */
import { FACTS } from "@/data/facts";

const { code, sdkCode: sdk } = FACTS.otel;
const price = FACTS.examplePrice;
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
  latency: [
    "Time to first token and total time, each in a histogram",
    `import time
from opentelemetry import metrics

meter = ${sdk.getMeter}
ttft = ${sdk.histogram}("acme.reply.ttft", unit="s")
total = ${sdk.histogram}("acme.reply.duration", unit="s")

def stream_reply(request):
    labels = {"http.route": request.route, "${A.requestModel}": MODEL}
    start = time.monotonic()
    for i, piece in enumerate(model.stream(request.question)):
        if i == 0:
            ttft.record(time.monotonic() - start, labels)
        yield piece
    total.record(time.monotonic() - start, labels)`,
  ],
  cost: [
    "Cost from a span's token attributes, counted per tenant and feature",
    `from opentelemetry import metrics

meter = ${sdk.getMeter}
spend = ${sdk.counter}("acme.llm.cost", unit="{usd}")
PRICE = {"a-large": (${price.inputPerMillion}e-6, ${price.outputPerMillion}e-6)}  # dollars a token

def record_cost(span, tenant, feature, cached=0):
    model = span["${A.requestModel}"]
    per_in, per_out = PRICE[model]
    fresh = span["${A.inputTokens}"] - cached
    usd = fresh * per_in + cached * per_in * 0.1 + span["${A.outputTokens}"] * per_out
    spend.add(usd, {"acme.tenant": tenant, "acme.feature": feature})
    return usd`,
  ],
  outcome: [
    "Success as a rule code can check, and its rate per prompt version",
    `SOFT = ("refused", "fallback", "validation_retry", "escalated", "thumbs_down")

def outcome(log):
    if log["status"] >= 400:
        return "hard failure"
    if any(log.get(field) for field in SOFT):
        return "soft failure"
    return "success"

def success_rate(logs, version):
    rows = [log for log in logs if log["prompt_version"] == version]
    good = sum(outcome(log) == "success" for log in rows)
    return good / len(rows) if rows else None`,
  ],
  provider: [
    `Setting up tracing (the exporter reads ${FACTS.otel.env.endpoint.name})`,
    `${sdk.imports.join("\n")}

resource = ${sdk.resource}({"service.name": "acme-assist-api", "service.version": "1.4.0"})
provider = ${sdk.provider}(resource=resource)
${sdk.addProcessor}(${sdk.processor}(${sdk.exporter}))
${sdk.setProvider}(provider)

tracer = trace.get_tracer("acme.assist")`,
  ],
} as const;
