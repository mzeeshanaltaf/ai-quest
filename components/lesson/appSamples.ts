/**
 * The code in the AI Application Engineering lessons: FastAPI first, with the names that change
 * read from `data/facts.ts`. Each sample is at most 15 lines. `model`, `log` and `db` stand for
 * your own clients.
 */
import { FACTS } from "@/data/facts";

const { fastapi: sse } = FACTS.streaming;
const { tokens } = FACTS.auth.libraries;
const { gather, semaphore, timeout } = FACTS.webStack.asyncio;
const { redis, postgresRls: rls } = FACTS;

export const ENDPOINT_SAMPLE = `class ReplyRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")   # no system_prompt, no user_id
    message: str = Field(min_length=1, max_length=2000)
    conversation_id: str | None = None

class Reply(BaseModel):
    reply_id: str
    reply: str
    usage: Usage

@app.post("/v1/replies", response_model=Reply)
async def create_reply(body: ReplyRequest, user: User = Depends(current_user)):
    result = await model.generate(build_prompt(body, user.tenant_id))
    return Reply(reply_id=new_id(), reply=result.text, usage=result.usage)`;

export const STREAM_SAMPLE = `${sse.importLine}

@app.post("/v1/replies", response_class=${sse.response})
async def stream_reply(body: ReplyRequest, request: Request):
    async with model.stream(build_prompt(body)) as stream:  # closed on the way out
        async for piece in stream:
            if await request.is_disconnected():
                return                                       # stop paying
            yield ${sse.event}(event="delta", data={"text": piece})
        yield ${sse.event}(event="done", data=stream.summary())`;

export const FALLBACK_SAMPLE = `async def answer(prompt, request_id):
    for model in (PRIMARY, FALLBACK):
        for attempt in range(2):                      # one retry each
            try:
                async with asyncio.timeout(8):        # never wait for ever
                    return await model.generate(prompt)
            except RETRYABLE as error:
                log.warning("%s %s %r", request_id, model.name, error)
                await asyncio.sleep(2**attempt)
    body = {"code": "unavailable", "message": "Please try again shortly.",
            "request_id": request_id, "retry_after": 30}
    return JSONResponse(body, status_code=503, headers={"Retry-After": "30"})`;

export const AUTH_SAMPLE = `import jwt   # ${tokens}
from fastapi.security import HTTPBearer

bearer = HTTPBearer()

def current_user(auth=Depends(bearer)) -> User:
    try:   # checks the signature, the expiry and the algorithm
        claims = jwt.decode(auth.credentials, PUBLIC_KEY, algorithms=["RS256"])
    except jwt.InvalidTokenError:
        raise HTTPException(401)
    if claims["sid"] in revoked_sessions:
        raise HTTPException(401)
    return User(id=claims["sub"], tenant_id=claims["tenant"], role=claims["role"])`;

export const PERMISSION_SAMPLE = `def require(permission):
    def check(user: User = Depends(current_user)):
        if permission not in ROLE_PERMISSIONS[user.role]:     # deny by default
            raise HTTPException(403)
        return user
    return check

@app.get("/v1/conversations/{conversation_id}")
def read(conversation_id: str, user: User = Depends(require("conversation:read"))):
    row = db.find(conversation_id, tenant_id=user.tenant_id)  # this item, this tenant
    if row is None:
        raise HTTPException(404)                              # don't confirm it exists
    return row`;

export const ASYNC_SAMPLE = `limit = ${semaphore}(10)               # sized to the provider's limit

async def model_call(prompt):
    async with limit, ${timeout}(20):   # a cap, and a timeout
        return await model.generate(prompt)      # an async client

@app.post("/v1/replies")
async def reply(body: ReplyRequest, user: User = Depends(current_user)):
    conversation, docs, order = await ${gather}(
        load_conversation(body.conversation_id, user.tenant_id),
        search_docs(body.message, user.tenant_id),
        fetch_order(user.id),
    )
    return await model_call(build_prompt(body, conversation, docs, order))`;

export const JOB_SAMPLE = `@app.post("/v1/documents", status_code=202)
async def upload(body: DocumentUpload, user: User = Depends(require("documents:upload"))):
    job_id = new_id()
    await db.create_job(job_id, user.tenant_id, status="queued")
    await queue.enqueue(ingest_document, job_id, body.document_id)
    return {"job_id": job_id, "status": "queued"}      # a worker does the rest

async def ingest_document(job_id, document_id):        # runs in a worker
    await db.update_job(job_id, status="running")
    chunks = embed(chunk(parse(await storage.read(document_id))))
    await db.replace_chunks(document_id, chunks)       # replace, never append
    await db.update_job(job_id, status="done")`;

export const CACHE_SAMPLE = `def cache_key(tenant_id, prompt_version, model_name, question):
    tidy = " ".join(question.lower().split()).rstrip("?!. ")
    return f"reply:{tenant_id}:{prompt_version}:{model_name}:{tidy}"

async def cached_reply(user, question):
    key = cache_key(user.tenant_id, PROMPT_VERSION, MODEL, question)
    if (hit := await redis.get(key)) is not None:      # ${redis.get}
        return hit
    reply = await model_call(question)
    await redis.set(key, reply, ex=3600)               # ${redis.set}
    return reply`;

export const SEMANTIC_SAMPLE = `async def semantic_lookup(user, question, threshold=0.9):
    if is_personal(question):                  # "where is my order?": never cached
        return None
    vector = await embed(question)
    best = await index.nearest(vector, tenant_id=user.tenant_id)   # this tenant only
    if best and best.score >= threshold:
        return best.reply
    return None                                # a miss: ask the model, then store it`;

export const RATE_SAMPLE = `async def check_limit(user, limit=120, window=60):
    now = int(time.time())
    key = f"rate:{user.id}:{now // window}"
    count = await redis.incr(key)              # ${redis.increment}
    if count == 1:
        await redis.expire(key, window)        # ${redis.expire}
    if count > limit:
        wait = window - now % window
        raise HTTPException(429, headers={"Retry-After": str(wait)})`;

export const RLS_SAMPLE = `${rls.enable}
${rls.force}
${rls.policy}

-- on every request, inside its transaction, from the verified session:
${rls.setTenant}

-- the search filters by tenant in the same query (pgvector: ${rls.vectorOperator} is ${rls.vectorOperatorMeans}):
SELECT id FROM documents WHERE tenant_id = $1
ORDER BY embedding ${rls.vectorOperator} $2 LIMIT 5;`;

export const ROUTER_SAMPLE = `def pick_model(request, tenant):
    models = EU_MODELS if tenant.eu_only else ALL_MODELS   # the tenant's policy comes first
    if request.has_image:
        return models.large                                # a rule
    return models.small                                    # a cascade starts small

async def answer(request, tenant):
    reply = await call(pick_model(request, tenant), request)
    if not passes_checks(reply):                           # schema valid? sources cited?
        reply = await call(models_for(tenant).large, request)   # escalate
    return reply`;

export const GATEWAY_SAMPLE = `from openai import OpenAI               # the SDK you already use

client = OpenAI(
    base_url="https://gateway.internal.example/v1",   # the gateway, not a provider
    api_key=SERVICE_KEY,                # issued by the gateway: limited and revocable
)
reply = client.chat.completions.create(
    model="support-replies",            # a route name; the gateway picks the model
    messages=messages,
    extra_headers={"x-tenant-id": tenant_id},   # our own header: conventions differ by gateway
)`;

export const COST_SAMPLE = `def cost_usd(usage, price):
    fresh = usage.input_tokens - usage.cached_input_tokens
    return (fresh * price.input
            + usage.cached_input_tokens * price.input * 0.1   # a cached read costs a tenth or less
            + usage.output_tokens * price.output) / 1_000_000

log.info("llm_call", tenant=tenant_id, feature="replies", model=model,
         usd=cost_usd(usage, PRICES[model]))   # per request, per feature, per tenant`;

export const SAAS_SAMPLE = `@app.post("/v1/replies")
async def reply(body: ReplyRequest, user: User = Depends(current_user)):  # tenant from the token
    await limiter.check(user.tenant_id, user.id)                          # limits, in Redis
    key = cache_key(user.tenant_id, PROMPT_VERSION, body.message)
    if (hit := await cache.get(key)) is not None:                         # the tenant is in the key
        return stream_text(hit)
    async with db.for_tenant(user.tenant_id) as conn:                     # row-level security on
        chunks = await search_chunks(conn, body.message, user.tenant_id)  # filter inside the search
    prompt = render("replies", PROMPT_VERSION, body, chunks)              # a versioned prompt
    return stream_reply(gateway.stream(prompt, tenant=user.tenant_id))    # route, fall back, log`;

export const APP_SAMPLES = {
  endpoint: ["Python · FastAPI", ENDPOINT_SAMPLE],
  stream: ["Python · FastAPI", STREAM_SAMPLE],
  fallback: ["Python", FALLBACK_SAMPLE],
  auth: ["Python · FastAPI", AUTH_SAMPLE],
  permission: ["Python · FastAPI", PERMISSION_SAMPLE],
  async: ["Python · FastAPI", ASYNC_SAMPLE],
  job: ["Python · FastAPI", JOB_SAMPLE],
  cache: ["Python · Redis", CACHE_SAMPLE],
  semantic: ["Python", SEMANTIC_SAMPLE],
  rate: ["Python · FastAPI · Redis", RATE_SAMPLE],
  rls: ["SQL · PostgreSQL", RLS_SAMPLE],
  router: ["Python", ROUTER_SAMPLE],
  gateway: ["Python", GATEWAY_SAMPLE],
  cost: ["Python", COST_SAMPLE],
  saas: ["Python · FastAPI", SAAS_SAMPLE],
} as const;
