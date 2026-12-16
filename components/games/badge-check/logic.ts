/** Badge Check: `auth.ts` decides, against the product's fixed "now". */
import { NOW_SECONDS, TOKEN_SECRET } from "@/data/topics/ai-app-engineering/product";
import { AUTH, tokenFor } from "@/data/topics/ai-app-engineering/server";
import { authenticate, decodeToken, keyRecord, signToken, tamper, type ApiKeyRecord, type AuthFailure } from "@/lib/appeng/auth";
import type { ApiRequest } from "@/lib/appeng/types";

export { MAX_SCORE } from "./max";

export const VERDICTS = [
  { id: "accept", label: "Accept it" },
  { id: "accept-own", label: "Accept it as the token's user, and ignore the body's user_id" },
  { id: "signature", label: "401: bad signature" },
  { id: "expired", label: "401: expired" },
  { id: "algorithm", label: "401: algorithm not allowed" },
  { id: "revoked", label: "401: revoked" },
] as const;

export type VerdictId = (typeof VERDICTS)[number]["id"];

const REVOKED_KEY = "aa_live_9f2c4e81b7d05a63";

export const KEYS: readonly ApiKeyRecord[] = [keyRecord(REVOKED_KEY, "key-7", "t-bikes", { revoked: true })];

export interface BadgeCase {
  id: string;
  /** What happened, as the learner is told it. */
  text: string;
  request: ApiRequest;
  why: string;
}

const bearer = (credential: string) => `Bearer ${credential}`;
const valid = tokenFor("u-101");

export const CASES: readonly BadgeCase[] = [
  {
    id: "valid",
    text: "u-101 signed in a minute ago and asks for a reply.",
    request: { authorization: bearer(valid), body: { message: "Draft a reply." } },
    why: "Signed by us with an allowed algorithm, still in date and not revoked.",
  },
  {
    id: "expired",
    text: "A token issued 17 minutes ago. Ours last 15.",
    request: { authorization: bearer(tokenFor("u-101", { secondsAgo: 17 * 60 })) },
    why: "Past its exp time, however good the signature. The client should refresh it.",
  },
  {
    id: "edited",
    text: "u-101 was issued a token with role agent, and someone changed the payload to say admin.",
    request: { authorization: bearer(tamper(valid, { role: "admin" })) },
    why: "The signature was made for the old payload, so it no longer fits the new one.",
  },
  {
    id: "none",
    text: "A token that says it needs no signature at all.",
    request: {
      authorization: bearer(
        signToken({ sub: "u-101", tenant: "t-acme", role: "admin", sid: "s-x", iat: NOW_SECONDS - 60, exp: NOW_SECONDS + 900 }, TOKEN_SECRET, "none"),
      ),
    },
    why: 'Anyone can write an unsigned token. Allow only the algorithms you name, never "none".',
  },
  {
    id: "revoked",
    text: "A shop's program calls with an API key that the shop deleted yesterday.",
    request: { authorization: bearer(REVOKED_KEY) },
    why: "The key is real, but it was revoked. That is why keys can be revoked.",
  },
  {
    id: "body",
    text: "u-101's valid token, and a body that says the request is from u-202, an admin.",
    request: { authorization: bearer(valid), body: { user_id: "u-202", message: "Show the billing." } },
    why: "Who you are comes from the verified token, never from a field the client wrote.",
  },
];

const AS_VERDICT: Record<Exclude<AuthFailure, "malformed" | "missing" | "unknown-key">, VerdictId> = {
  signature: "signature",
  expired: "expired",
  algorithm: "algorithm",
  revoked: "revoked",
};

export function verdictFor({ request }: BadgeCase): VerdictId {
  const result = authenticate(request, { ...AUTH, keys: KEYS });
  if (!result.ok) return AS_VERDICT[result.reason as keyof typeof AS_VERDICT];
  const claimed = (request.body as { user_id?: string } | undefined)?.user_id;
  return claimed && claimed !== result.identity.userId ? "accept-own" : "accept";
}

const clock = (seconds: number) => new Date(seconds * 1000).toISOString().slice(11, 19);

/** The request as the checkpoint sees it: the decoded token, or the key and its record. */
export function shown({ request }: BadgeCase): string {
  const credential = request.authorization!.slice("Bearer ".length);
  const token = decodeToken(credential);
  const lines = token
    ? [
        `header   ${JSON.stringify(token.header)}`,
        `payload  sub: ${token.claims.sub}, tenant: ${token.claims.tenant}, role: ${token.claims.role}`,
        `         issued ${clock(token.claims.iat)}, expires ${clock(token.claims.exp)}`,
        `signature ${token.signature || "(empty)"}`,
      ]
    : (() => {
        const record = KEYS[0];
        return [`API key  ${record.prefix}`, `record   tenant: ${record.tenantId}, revoked: ${record.revoked ? "yes" : "no"}`];
      })();
  const body = request.body ? [``, `body     ${JSON.stringify(request.body)}`] : [];
  return [`now      ${clock(NOW_SECONDS)}`, ...lines, ...body].join("\n");
}

// Round 2: where each secret lives.

export interface Secret {
  id: string;
  text: string;
  /** The first one is right; they are shuffled on screen. */
  options: readonly { text: string; why: string }[];
}

export const STORAGE: readonly Secret[] = [
  {
    id: "provider-key",
    text: "Your API key for the model provider",
    options: [
      { text: "A server environment variable or secrets store", why: "Only your server needs it, and it never reaches a browser." },
      { text: "In the frontend code, so the app can call the model", why: "Anyone can read the frontend and spend your money." },
      { text: "In the git repository, next to the code", why: "Everyone with the repository, and its history, has it." },
    ],
  },
  {
    id: "password",
    text: "A user's password",
    options: [
      { text: "A slow password hash", why: "You can check a password against it, and a stolen table is slow to crack." },
      { text: "Encrypted, so you can email it back", why: "Whoever gets the key gets every password. Nobody should be able to read it back." },
      { text: "A fast hash such as MD5", why: "Fast to check means fast to guess, billions of times a second." },
    ],
  },
  {
    id: "customer-key",
    text: "A customer's API key to your service",
    options: [
      { text: "A hash of it, showing the key once when it is made", why: "Your database then holds nothing anyone can use." },
      { text: "In plain text, so support can read it out", why: "A leaked table would hand out every customer's access." },
      { text: "In a cookie in the customer's browser", why: "The key is for the customer's servers, not a browser." },
    ],
  },
  {
    id: "session",
    text: "The signed-in user's session token in the browser",
    options: [
      { text: "An HttpOnly, Secure, SameSite cookie", why: "The browser sends it, but page scripts can't read it." },
      { text: "localStorage, so it survives a restart", why: "Any script on the page, injected ones too, can read it." },
      { text: "In the page's URL", why: "URLs end up in history, logs and referrer headers." },
    ],
  },
];
