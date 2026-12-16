"use client";

import { Check, Lock, LockOpen, Minus } from "lucide-react";
import { identityOf } from "@/data/topics/ai-app-engineering/server";
import { conversationById, POLICY, userById } from "@/data/topics/ai-app-engineering/product";
import { authorize, authorizeToolCall } from "@/lib/appeng/authz";
import type { Permission, Role } from "@/lib/appeng/types";
import AnimFrame from "./AnimFrame";

const ROLES: Role[] = ["viewer", "agent", "admin"];
const COLUMNS: [Permission, string][] = [
  ["conversation:read", "Read"],
  ["reply:send", "Send"],
  ["settings:update", "Settings"],
  ["usage:read", "Usage"],
];

const REQUESTS: { who: string; role: Role; permission: Permission; ask: string; verdict: ReturnType<typeof authorize> }[] = [
  {
    who: "u-101, an agent at t-acme",
    role: "agent",
    permission: "reply:send",
    ask: "Send this reply",
    verdict: authorize(POLICY, identityOf(userById("u-101")), "reply:send"),
  },
  {
    who: "u-104, an agent at t-books",
    role: "agent",
    permission: "conversation:read",
    ask: "Open conversation c-77, which belongs to t-acme",
    verdict: authorize(POLICY, identityOf(userById("u-104")), "conversation:read", conversationById("c-77")),
  },
  {
    who: "An AI agent acting for u-103, a viewer",
    role: "viewer",
    permission: "reply:send",
    ask: "The model calls send_reply",
    verdict: authorizeToolCall(POLICY, { send_reply: "reply:send" }, identityOf(userById("u-103")), "send_reply"),
  },
];

export default function PermissionGate() {
  return (
    <AnimFrame
      label="A table of roles and what each may do. Three requests reach a gate. An agent sending a reply is allowed. An agent of t-books asking for a t-acme conversation gets 404, as if it didn't exist. An AI agent acting for a viewer asks to send a reply and is blocked with 403, although the agent has that tool."
      caption="Code decides, per request and per item. Anything not granted is refused."
      frames={REQUESTS.length * 2}
      frameMs={(f) => (f % 2 ? 2800 : 900)}
      staticFrame={5}
    >
      {(frame, { isStatic }) => {
        const index = Math.floor(frame / 2);
        const decided = frame % 2 === 1 || isStatic;
        return (
          <div className="flex flex-col gap-2 text-sm">
            <table className="w-full table-fixed border-separate border-spacing-0.5 text-center">
              <thead>
                <tr className="text-xs text-soft">
                  <th className="w-16 text-left font-semibold">Role</th>
                  {COLUMNS.map(([, label]) => (
                    <th key={label} className="font-semibold">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROLES.map((role) => (
                  <tr key={role}>
                    <th className="text-left font-semibold capitalize">{role}</th>
                    {COLUMNS.map(([permission, label]) => {
                      const may = Boolean(POLICY[role][permission]);
                      const lit = !isStatic && role === REQUESTS[index].role && permission === REQUESTS[index].permission;
                      return (
                        <td key={label} className={`rounded-md border-2 py-1 ${lit ? "border-ink bg-intermediate-light" : "border-line"}`}>
                          {may ? <Check className="mx-auto size-4 text-brand-ink" /> : <Minus className="mx-auto size-4 text-soft" />}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="grid">
              {REQUESTS.map((request, i) => {
                const current = isStatic || i === index;
                const show = isStatic || (i === index && decided);
                const { verdict } = request;
                const Gate = show && verdict.allowed ? LockOpen : Lock;
                return (
                  <div key={request.who} className={`flex flex-col gap-1 ${isStatic ? "mb-2" : "[grid-area:1/1]"} ${current ? "" : "invisible"}`}>
                    <p className="rounded-control border-2 border-ink bg-intermediate-light/50 px-3 py-1.5">
                      <span className="font-semibold">{request.who}</span>
                      <span className="block">{request.ask}</span>
                    </p>
                    <p
                      className={`flex items-start gap-2 rounded-control border-2 px-3 py-1.5 ${
                        !show ? "border-line" : verdict.allowed ? "border-brand-dark" : "border-[#e0606a]"
                      }`}
                    >
                      <Gate className={`mt-0.5 size-4 shrink-0 ${!show ? "text-soft" : verdict.allowed ? "text-brand-ink" : "text-[#a5262f]"}`} />
                      <span className={show ? "" : "invisible"}>
                        <strong>{verdict.allowed ? "Allowed" : `Denied, ${verdict.status}`}.</strong>{" "}
                        {verdict.allowed ? "The role grants it, in their own tenant." : verdict.reason}
                      </span>
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }}
    </AnimFrame>
  );
}
