"use client";

import { ArrowDown, Link2Off, Unlink } from "lucide-react";
import { buildLog, chainOf, FAULT_LABEL, hashEntry, tamper, verify, type AuditEntry } from "@/lib/obs/audit";
import AnimFrame from "./AnimFrame";
import Stacked from "./Stacked";

const entry = (actor: string, action: string, detail: string, extra: Partial<AuditEntry> = {}) => ({
  time: 0,
  tenant: "t-acme",
  actor,
  actorKind: "person" as const,
  action,
  target: "order A-10501",
  detail,
  ...extra,
});

const LOG = buildLog([
  entry("u-202", "sign-in", "admin console", { target: "console" }),
  entry("u-202", "role.change", "viewer → agent", { target: "u-103" }),
  entry("u-202", "policy.publish", "refund policy v3", { target: "refund-policy" }),
  entry("ops-agent", "refund.issue", "$49", { actorKind: "agent", onBehalfOf: "u-101", approvedBy: "u-202", policyVersion: "v3" }),
  entry("u-101", "data.export", "orders", { target: "t-acme" }),
  entry("u-101", "sign-out", "admin console", { target: "console" }),
]);

const EDITED = tamper(LOG, 4, { detail: "$490" });
const DELETED = LOG.filter((e) => e.seq !== 5);
const short = (h: string) => h.slice(0, 6);

const fault = (log: readonly AuditEntry[]) => {
  const v = verify(log);
  return v.ok ? "Chain verified" : `Entry ${v.seq}. ${FAULT_LABEL[v.fault]}`;
};

const CAPTIONS = [
  "Each entry is hashed together with the hash of the one before, so they form a chain.",
  "Someone changes a refund of $49 to $490. Its content no longer matches its hash.",
  "Someone deletes an entry. The numbering and the link both show the gap.",
  "An AI's action names the whole chain of responsibility.",
];

function Chain({ log }: { log: readonly AuditEntry[] }) {
  const v = verify(log);
  return (
    <div className="flex flex-col">
      {log.map((e, i) => {
        const changed = hashEntry(e, e.prevHash) !== e.hash;
        const gap = i > 0 && e.prevHash !== log[i - 1].hash;
        return (
          <div key={e.seq} className="flex flex-col">
            {i > 0 &&
              (gap ? (
                <p className="flex items-center gap-1 pl-4 font-semibold">
                  <Unlink aria-hidden className="size-3.5" /> link broken
                </p>
              ) : (
                <ArrowDown aria-hidden className="ml-4 size-3 text-soft" />
              ))}
            <div className={`rounded-control border px-2 py-1 ${changed ? "border-2 border-ink" : "border-line"}`}>
              <p className="wrap-anywhere">
                <strong>{e.seq}.</strong> {e.actor} · {e.action} · {e.detail}
              </p>
              <p className="font-mono wrap-anywhere">
                prev {short(e.prevHash)} · hash {short(e.hash)}
              </p>
              {changed && (
                <p className="flex items-center gap-1 font-semibold">
                  <Link2Off aria-hidden className="size-3.5" /> tampered: now hashes to {short(hashEntry(e, e.prevHash))}
                </p>
              )}
            </div>
          </div>
        );
      })}
      <p className="mt-1.5 text-sm font-semibold">
        {v.ok ? "✓ " : "✕ "}
        {fault(log)}
      </p>
    </div>
  );
}

export default function HashChain() {
  const ai = LOG[3];
  return (
    <AnimFrame
      label={`Six audit entries, each holding its hash and the previous entry's hash. Editing entry 4 from $49 to $490 gives: ${fault(EDITED)}. Deleting entry 5 gives: ${fault(DELETED)}. The refund entry names ${chainOf(ai).map((l) => `${l.role} ${l.value}`).join(", ")}.`}
      caption="The entries are made up. The hashes are SHA-256 and the verification is computed."
      illustrative
      frames={CAPTIONS.length}
      frameMs={5200}
      staticFrame={1}
    >
      {(frame) => (
        <div className="flex flex-col gap-2.5 text-xs">
          <Stacked frame={frame}>
            {CAPTIONS.map((c) => (
              <p key={c} className="text-sm font-semibold">
                {c}
              </p>
            ))}
          </Stacked>
          <Stacked frame={frame}>
            {[
              <Chain key="ok" log={LOG} />,
              <Chain key="edited" log={EDITED} />,
              <Chain key="deleted" log={DELETED} />,
              <div key="ai" className="flex flex-col gap-1">
                <p className="rounded-control border-2 border-ink px-2 py-1">
                  <strong>{ai.seq}.</strong> {ai.action} · {ai.detail} · {ai.target}
                </p>
                {chainOf(ai).map((l) => (
                  <p key={l.role} className="ml-4 rounded-control border border-line px-2 py-1">
                    <span className="font-semibold">{l.role}</span> <span className="font-mono">{l.value}</span>
                  </p>
                ))}
              </div>,
            ]}
          </Stacked>
        </div>
      )}
    </AnimFrame>
  );
}
