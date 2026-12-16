/**
 * Acme Assist wired to the engine: how it signs tokens, who it lets in and how `POST /v1/replies`
 * runs. The model's reply is canned. Import only from lazily loaded code.
 */
import { runPipeline, type PipelineRun } from "@/lib/appeng/api";
import { accessToken, authenticate, type Session, type VerifyContext } from "@/lib/appeng/auth";
import { authorize } from "@/lib/appeng/authz";
import type { ApiRequest, Identity, User } from "@/lib/appeng/types";
import { ACCESS_TOKEN_SECONDS, endpointById, NOW_SECONDS, POLICY, TOKEN_SECRET, userById } from "./product";

export const AUTH: VerifyContext = { secret: TOKEN_SECRET, now: NOW_SECONDS };

export const identityOf = ({ id, tenantId, role }: User): Identity => ({ userId: id, tenantId, role });

/** A signed-in session that can still be refreshed for a day. */
export const sessionFor = (userId: string, sid = `s-${userId}`): Session => ({
  sid,
  identity: identityOf(userById(userId)),
  refreshExpires: NOW_SECONDS + 86_400,
});

/** An access token issued `secondsAgo` before the fixed "now". */
export const tokenFor = (userId: string, { secondsAgo = 60, sid }: { secondsAgo?: number; sid?: string } = {}) =>
  accessToken(sessionFor(userId, sid), { ...AUTH, now: NOW_SECONDS - secondsAgo, lifetime: ACCESS_TOKEN_SECONDS });

const REPLY = {
  reply_id: "r-501",
  reply: "Your tent ships on Friday.",
  finish_reason: "stop",
  usage: { input_tokens: 640, output_tokens: 8, total_tokens: 648 },
};

/** Runs one request to `POST /v1/replies` through the whole pipeline. */
export function callReplies(request: ApiRequest): PipelineRun {
  const endpoint = endpointById("replies");
  return runPipeline(
    endpoint,
    request,
    {
      authenticate: (r) => {
        const result = authenticate(r, AUTH);
        return result.ok ? result.identity : null;
      },
      authorize: (identity) => authorize(POLICY, identity, endpoint.permission),
      callModel: () => REPLY,
    },
    "req_2b91",
  );
}
