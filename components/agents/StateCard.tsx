"use client";

import { Circle, CircleCheck } from "lucide-react";
import type { TaskState } from "@/lib/agents/types";

const FIELDS = [
  ["order_id", "orderId"],
  ["delivered_at", "deliveredAt"],
  ["days_since", "daysSince"],
  ["eligible", "eligible"],
  ["refund_status", "refundStatus"],
  ["email_sent", "emailSent"],
] as const;

/** The structured state code keeps beside the message history, and the to-do list. */
export default function StateCard({ state, fields }: { state: TaskState; fields?: readonly string[] }) {
  const rows = fields ? FIELDS.filter(([name]) => fields.includes(name)) : FIELDS;
  return (
    <div className="min-w-0 rounded-control border-2 border-ink p-3">
      <p className="text-sm font-semibold">State</p>
      <dl className="mt-1 flex flex-col font-mono text-xs leading-relaxed">
        {rows.map(([name, key]) => {
          const value = state[key];
          return (
            <div key={name} className="flex justify-between gap-3 border-b border-line py-0.5">
              <dt className="text-soft">{name}</dt>
              <dd className="min-w-0 text-right wrap-anywhere">{value === null ? "—" : String(value)}</dd>
            </div>
          );
        })}
      </dl>
      {state.todo.length > 0 && (
        <>
          <p className="mt-2 text-sm font-semibold">To do</p>
          <ul className="mt-1 flex flex-col gap-0.5 text-sm">
            {state.todo.map((todo) => (
              <li key={todo.id} className="flex items-start gap-1.5">
                {todo.done ? (
                  <CircleCheck aria-label="Done:" className="mt-0.5 size-4 shrink-0 text-brand-ink" />
                ) : (
                  <Circle aria-label="To do:" className="mt-0.5 size-4 shrink-0 text-soft" />
                )}
                <span className={todo.done ? "text-soft line-through" : ""}>{todo.text}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
