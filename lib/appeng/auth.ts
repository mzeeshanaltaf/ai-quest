/**
 * Who is calling (lesson B4): tokens with a header, claims and a **toy** signature, expiry against a
 * time that is passed in, an allowlist of algorithms, revocation, and API keys stored as hashes.
 *
 * The signature and the hashes are toys for teaching. Real tokens are signed by a library, and real
 * secrets are hashed with real algorithms.
 */
import { hashSeed } from "../random";
import type { ApiRequest, Identity, Role } from "./types";

export const TOY_SIGNATURE_LABEL = "Toy signature for teaching: real tokens are signed by a library.";

export const TOY_ALGORITHM = "toy-hs";

export interface TokenHeader {
  alg: string;
  typ: "JWT";
}

export interface Claims {
  sub: string;
  tenant: string;
  role: Role;
  /** The session the token belongs to, which can be revoked. */
  sid: string;
  /** Issued at and expires at, in seconds since 1970. */
  iat: number;
  exp: number;
}

const encode = (value: object) => btoa(JSON.stringify(value)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");

function decode(part: string): unknown {
  try {
    return JSON.parse(atob(part.replaceAll("-", "+").replaceAll("_", "/")));
  } catch {
    return null;
  }
}

const hex = (value: number) => value.toString(16).padStart(8, "0");

/** Depends on the text and the secret, and changes completely when either does. Not secure. */
export const toySignature = (text: string, secret: string) => {
  const first = hex(hashSeed(`${secret}.${text}`));
  return first + hex(hashSeed(`${text}.${first}.${secret}`));
};

export function signToken(claims: Claims, secret: string, alg: string = TOY_ALGORITHM): string {
  const body = `${encode({ alg, typ: "JWT" })}.${encode(claims)}`;
  // "none" means unsigned: anyone can write one.
  return `${body}.${alg === "none" ? "" : toySignature(body, secret)}`;
}

/** Reads a token without trusting it. Anyone can do this: the payload isn't encrypted. */
export function decodeToken(token: string): { header: TokenHeader; claims: Claims; signature: string } | null {
  const [head, body, signature, ...rest] = token.split(".");
  if (signature === undefined || rest.length > 0) return null;
  const header = decode(head) as TokenHeader | null;
  const claims = decode(body) as Claims | null;
  return header && claims ? { header, claims, signature } : null;
}

/** What someone who edits a token can do: change the payload, but not the signature that fits it. */
export function tamper(token: string, changes: Partial<Claims>): string {
  const [header, , signature] = token.split(".");
  return `${header}.${encode({ ...decodeToken(token)!.claims, ...changes })}.${signature}`;
}

export type TokenFailure = "malformed" | "algorithm" | "signature" | "expired" | "revoked";

export interface VerifyContext {
  secret: string;
  /** Now, in seconds since 1970. */
  now: number;
  /** Revoked session IDs. */
  revoked?: ReadonlySet<string>;
  algorithms?: readonly string[];
}

export type TokenResult = { ok: true; claims: Claims } | { ok: false; reason: TokenFailure };

/** The checks in order. The signature comes first: nothing else in the token means anything without it. */
export function verifyToken(token: string, { secret, now, revoked, algorithms = [TOY_ALGORITHM] }: VerifyContext): TokenResult {
  const decoded = decodeToken(token);
  if (!decoded) return { ok: false, reason: "malformed" };
  const { header, claims, signature } = decoded;
  if (!algorithms.includes(header.alg)) return { ok: false, reason: "algorithm" };
  if (signature !== toySignature(token.slice(0, token.lastIndexOf(".")), secret)) return { ok: false, reason: "signature" };
  if (claims.exp <= now) return { ok: false, reason: "expired" };
  if (revoked?.has(claims.sid)) return { ok: false, reason: "revoked" };
  return { ok: true, claims };
}

/** The three checks a token goes through, for a picture of them. After a failure, the rest aren't run. */
export function checkLights(result: TokenResult): { label: string; state: "pass" | "fail" | "skipped" }[] {
  const reason = result.ok ? null : result.reason;
  const failed = reason === null ? 3 : reason === "expired" ? 1 : reason === "revoked" ? 2 : 0;
  return ["Signature", "Not expired", "Not revoked"].map((label, i) => ({
    label,
    state: i < failed ? "pass" : i === failed ? "fail" : "skipped",
  }));
}

export interface Session {
  sid: string;
  identity: Identity;
  /** When the refresh token stops working, in seconds since 1970. */
  refreshExpires: number;
}

export function accessToken({ sid, identity }: Session, { secret, now, lifetime }: { secret: string; now: number; lifetime: number }): string {
  const { userId, tenantId, role } = identity;
  return signToken({ sub: userId, tenant: tenantId, role, sid, iat: now, exp: now + lifetime }, secret);
}

/** A new access token for a session that is still good, or `null`. */
export function refresh(session: Session, context: VerifyContext & { lifetime: number }): string | null {
  const gone = session.refreshExpires <= context.now || context.revoked?.has(session.sid);
  return gone ? null : accessToken(session, context);
}

// API keys: for programs that call the API.

export const API_KEY_PREFIX = "aa_live_";

export interface ApiKeyRecord {
  id: string;
  /** The start of the key, to tell keys apart. It is not enough to use one. */
  prefix: string;
  /** The key itself is shown once and never stored. */
  hash: string;
  tenantId: string;
  role: Role;
  revoked: boolean;
}

export const hashKey = (key: string) => hex(hashSeed(key)) + hex(hashSeed(`key:${key}`));

export function keyRecord(key: string, id: string, tenantId: string, options: { role?: Role; revoked?: boolean } = {}): ApiKeyRecord {
  return { id, prefix: `${key.slice(0, API_KEY_PREFIX.length + 4)}…`, hash: hashKey(key), tenantId, role: options.role ?? "agent", revoked: options.revoked ?? false };
}

export type KeyResult = { ok: true; record: ApiKeyRecord } | { ok: false; reason: "unknown-key" | "revoked" };

export function verifyApiKey(key: string, records: readonly ApiKeyRecord[]): KeyResult {
  const record = records.find((r) => r.hash === hashKey(key));
  if (!record) return { ok: false, reason: "unknown-key" };
  return record.revoked ? { ok: false, reason: "revoked" } : { ok: true, record };
}

export type AuthFailure = TokenFailure | "unknown-key" | "missing";

export type AuthResult = { ok: true; identity: Identity; via: "token" | "api-key" } | { ok: false; reason: AuthFailure };

/** The identity comes from the `Authorization` header only. The body is never looked at. */
export function authenticate(request: ApiRequest, context: VerifyContext & { keys?: readonly ApiKeyRecord[] }): AuthResult {
  const credential = /^Bearer (\S+)$/.exec(request.authorization ?? "")?.[1];
  if (!credential) return { ok: false, reason: "missing" };

  if (credential.startsWith(API_KEY_PREFIX)) {
    const result = verifyApiKey(credential, context.keys ?? []);
    if (!result.ok) return result;
    const { id, tenantId, role } = result.record;
    return { ok: true, via: "api-key", identity: { userId: id, tenantId, role } };
  }

  const result = verifyToken(credential, context);
  if (!result.ok) return result;
  const { sub, tenant, role } = result.claims;
  return { ok: true, via: "token", identity: { userId: sub, tenantId: tenant, role } };
}
