"use client";

import { motion } from "motion/react";
import { Check, IdCard, Minus, RefreshCw, X } from "lucide-react";
import { BADGES } from "@/data/topics/ai-app-engineering/demos";
import { AUTH, sessionFor } from "@/data/topics/ai-app-engineering/server";
import { ACCESS_TOKEN_SECONDS } from "@/data/topics/ai-app-engineering/product";
import { checkLights, decodeToken, refresh, TOY_SIGNATURE_LABEL, verifyToken } from "@/lib/appeng/auth";
import AnimFrame from "./AnimFrame";

const RENEWED = refresh(sessionFor("u-101"), { ...AUTH, lifetime: ACCESS_TOKEN_SECONDS })!;

const CASES = BADGES.map((badge) => {
  const result = verifyToken(badge.token, AUTH);
  return { ...badge, result, lights: checkLights(result), claims: decodeToken(badge.token)!.claims, expired: !result.ok && result.reason === "expired" };
});

/** Per badge: it arrives, three lights, the verdict, and for the expired one a new token. */
const FRAMES = CASES.flatMap((c, i) => Array.from({ length: c.expired ? 6 : 5 }, (_, step) => ({ badge: i, step })));

function Badge({ index, step }: { index: number; step: number }) {
  const { title, claims, lights, result, expired } = CASES[index];
  const shown = (from: number) => ({ initial: false as const, animate: { opacity: step >= from ? 1 : 0 } });
  return (
    <div className="flex flex-col gap-2 text-sm">
      <div className="rounded-card border-2 border-ink bg-intermediate-light/50 px-3 py-2">
        <p className="flex items-center gap-1.5 font-semibold">
          <IdCard className="size-4" />
          {title}
        </p>
        <p className="mt-0.5 font-mono text-xs wrap-anywhere">
          sub: {claims.sub} · tenant: {claims.tenant} · role: {claims.role}
        </p>
      </div>
      <ul className="grid grid-cols-3 gap-1.5">
        {lights.map((light, i) => {
          const lit = step >= i + 1;
          const Icon = !lit || light.state === "skipped" ? Minus : light.state === "pass" ? Check : X;
          return (
            <li
              key={light.label}
              className={`flex flex-col items-center gap-1 rounded-control border-2 px-1 py-2 text-center ${
                !lit || light.state === "skipped" ? "border-line" : light.state === "pass" ? "border-brand-dark" : "border-[#e0606a]"
              }`}
            >
              <Icon
                className={`size-5 ${!lit || light.state === "skipped" ? "text-soft" : light.state === "pass" ? "text-brand-ink" : "text-[#a5262f]"}`}
              />
              <span className="text-xs font-semibold">{light.label}</span>
            </li>
          );
        })}
      </ul>
      <motion.p {...shown(4)} className={`rounded-control border-2 px-3 py-1.5 font-semibold ${result.ok ? "border-brand-dark" : "border-[#e0606a]"}`}>
        {result.ok ? `Passes as user ${result.claims.sub}, tenant ${result.claims.tenant}` : "401: turned away"}
      </motion.p>
      {expired && (
        <motion.p {...shown(5)} className="flex items-center gap-1.5 rounded-control border border-brand-dark px-3 py-1.5">
          <RefreshCw className="size-4" />
          The browser uses its refresh token and gets a new one, which {verifyToken(RENEWED, AUTH).ok ? "passes" : "fails"}.
        </motion.p>
      )}
    </div>
  );
}

export default function BadgeCheckpoint() {
  return (
    <AnimFrame
      label="A request arrives wearing a badge, its token, and passes three checks: signature, not expired, not revoked. A good token passes as user u-101 of tenant t-acme. A token edited to say admin fails the signature check and gets 401. A token that expired two minutes ago gets 401, and the browser uses its refresh token to get a new one."
      caption={`The server checks the badge on every request. ${TOY_SIGNATURE_LABEL}`}
      illustrative
      frames={FRAMES.length}
      frameMs={(f) => (f === FRAMES.length - 1 || FRAMES[f + 1]?.badge !== FRAMES[f].badge ? 3000 : 700)}
    >
      {(frame, { isStatic }) =>
        isStatic ? (
          <div className="flex flex-col gap-5">
            {CASES.map((c, i) => (
              <Badge key={c.id} index={i} step={5} />
            ))}
          </div>
        ) : (
          <div className="grid">
            {CASES.map((c, i) => (
              <div key={c.id} className={`min-w-0 [grid-area:1/1] ${i === FRAMES[frame].badge ? "" : "invisible"}`}>
                <Badge index={i} step={i === FRAMES[frame].badge ? FRAMES[frame].step : 0} />
              </div>
            ))}
          </div>
        )
      }
    </AnimFrame>
  );
}
