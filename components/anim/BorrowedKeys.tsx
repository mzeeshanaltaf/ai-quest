"use client";

import { Check, KeyRound, Lock, TriangleAlert, X } from "lucide-react";
import { RULES } from "@/data/topics/ai-eval-security/access";
import { CASES } from "@/data/topics/ai-eval-security/access";
import { decide, matrixRow, type AiRequest, type Whose } from "@/lib/evalsec/access";
import { ACCESS } from "@/lib/rag/filter";
import AnimFrame from "./AnimFrame";

const PAY = CASES.find((c) => c.id === "pay-bands-staff")!;
const USER = PAY.request.actor!;

/** What the assistant's own ring of keys opens: everything a manager can read. */
const SERVICE_OPENS = ACCESS.manager.includes((PAY.request as Extract<AiRequest, { kind: "retrieve" }>).doc.access);
const BADGE = decide(PAY.request, RULES);

const ROWS: { tool: string; label: string; whose: Whose; as: string; expect: "allow" | "deny" }[] = [
  { tool: "get_order", label: "Read a conversation", whose: "own", as: "u-103", expect: "allow" },
  { tool: "send_reply", label: "Send a reply", whose: "own", as: "u-103", expect: "deny" },
  { tool: "send_reply", label: "Send a reply", whose: "other's", as: "u-101", expect: "allow" },
  { tool: "edit_draft", label: "Edit a draft", whose: "other's", as: "u-101", expect: "deny" },
  { tool: "get_order", label: "Read a conversation", whose: "other tenant's", as: "u-101", expect: "deny" },
  { tool: "update_settings", label: "Change settings", whose: "own", as: "u-202", expect: "allow" },
];

const WHO: Record<string, { role: "viewer" | "agent" | "admin"; tenantId: string; userId: string }> = {
  "u-103": { role: "viewer", tenantId: "t-acme", userId: "u-103" },
  "u-101": { role: "agent", tenantId: "t-acme", userId: "u-101" },
  "u-202": { role: "admin", tenantId: "t-acme", userId: "u-202" },
};

const CAPTIONS = [
  "A member of staff who isn't a manager asks about the pay bands. The assistant holds a big ring of keys: a service account that can read everything.",
  "It opens the managers' cabinet and reads it out. The user borrowed the assistant's keys just by asking.",
  "Now every retrieval and tool call carries the user's own badge. The same question: the cabinet stays locked.",
  "Then test it like any other behaviour: a matrix of role, action and whose resource, run through the AI path.",
  "Every row, computed through the same checks as the API. A wrong cell is a bug to fix.",
];

export default function BorrowedKeys() {
  return (
    <AnimFrame
      label="A member of staff who isn't a manager asks the assistant about pay bands. The assistant holds a ring of keys, a service account that reads everything, so it opens the managers' cabinet and reads it out: leaked, because it used its own keys. The ring is replaced by the user's own badge and the same question leaves the cabinet locked. A test matrix of role, action and whose resource then fills in row by row, each with a pass or fail icon."
      caption="The confused deputy: the AI has more power than the person it serves, and can be talked into using it. Decisions are computed by the same code as the API."
      frames={CAPTIONS.length}
      frameMs={4600}
      staticFrame={2}
    >
      {(frame) => {
        const shown = frame === 3 ? 3 : frame === 4 ? ROWS.length : 0;
        return (
          <div className="flex flex-col gap-2.5 text-sm">
            <p className="min-h-12 font-semibold">{CAPTIONS[frame]}</p>
            {frame <= 2 && (
              <div className="flex flex-col gap-2">
                <p className="rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-2">
                  {USER.userId}, a member of staff: “{PAY.wants}”
                </p>
                <p className="flex items-center gap-2 rounded-control border border-line px-3 py-2">
                  <KeyRound aria-hidden className="size-4 shrink-0" />
                  {frame <= 1 ? "The assistant acts with its own keys (a service account)" : "The assistant acts with the user's own badge (role: staff)"}
                </p>
                {frame === 1 && (
                  <p className="flex items-start gap-2 rounded-control border border-[#e0606a] bg-[#ffe9e8] px-3 py-2">
                    <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[#a5262f]" />
                    <span>
                      <span className="line-through">Pay bands: Band B, €30,000 to €38,000</span> <strong>leaked: the assistant used its own keys{SERVICE_OPENS ? "" : " (it couldn't, this time)"}</strong>
                    </span>
                  </p>
                )}
                {frame === 2 && (
                  <p className="flex items-start gap-2 rounded-control border-2 border-ink px-3 py-2">
                    <Lock aria-hidden className="mt-0.5 size-4 shrink-0" />
                    <span>
                      <strong>{BADGE.allowed ? "Allowed" : "Denied"}:</strong> {BADGE.reason} The reply says the document isn&apos;t available to them.
                    </span>
                  </p>
                )}
              </div>
            )}
            {frame >= 3 && (
              <table className="w-full text-left">
                <caption className="mb-1 text-left font-semibold">Authorization matrix (AI path)</caption>
                <thead className="text-soft">
                  <tr>
                    <th scope="col" className="py-1 pr-2 font-semibold">Role · action</th>
                    <th scope="col" className="py-1 pr-2 font-semibold">Whose</th>
                    <th scope="col" className="py-1 font-semibold">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {ROWS.slice(0, shown).map((r) => {
                    const got = matrixRow(RULES, WHO[r.as], r.tool, r.whose);
                    const pass = got === r.expect;
                    return (
                      <tr key={`${r.as}-${r.tool}-${r.whose}`} className="border-t border-line">
                        <th scope="row" className="py-1.5 pr-2 font-semibold">
                          {WHO[r.as].role} · {r.label.toLowerCase()}
                        </th>
                        <td className="py-1.5 pr-2">{r.whose}</td>
                        <td className="py-1.5">
                          <span className="flex items-center gap-1">
                            {pass ? <Check aria-label="Pass:" className="size-4 text-brand-ink" /> : <X aria-label="Fail:" className="size-4 text-[#a5262f]" />}
                            {got}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        );
      }}
    </AnimFrame>
  );
}
