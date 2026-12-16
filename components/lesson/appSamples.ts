/**
 * The code in the AI Application Engineering lessons: FastAPI first, with the names that change
 * read from `data/facts.ts`. Each sample is at most 15 lines. `model`, `log` and `db` stand for
 * your own clients.
 */
import { FACTS } from "@/data/facts";

const { fastapi: sse } = FACTS.streaming;
const { tokens } = FACTS.auth.libraries;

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

export const APP_SAMPLES = {
  endpoint: ["Python · FastAPI", ENDPOINT_SAMPLE],
  stream: ["Python · FastAPI", STREAM_SAMPLE],
  fallback: ["Python", FALLBACK_SAMPLE],
  auth: ["Python · FastAPI", AUTH_SAMPLE],
  permission: ["Python · FastAPI", PERMISSION_SAMPLE],
} as const;
