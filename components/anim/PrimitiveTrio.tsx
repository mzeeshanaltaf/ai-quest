"use client";

import { FileText, MessageSquareText, Wrench } from "lucide-react";
import { ACME_SERVER, RETURNS_URI } from "@/data/topics/ai-agents/mcpServer";
import { createClient, createServer } from "@/lib/agents/mcp";
import AnimFrame from "./AnimFrame";

const client = createClient(createServer(ACME_SERVER));
const called = client.callTool("check_stock", { sku: "TR-2", warehouse: "eu-hub" }).result as { content: { text: string }[] };
const read = client.readResource(RETURNS_URI).result as { contents: { text: string }[] };
const fetched = client.getPrompt("draft-reply", { tone: "warm" }).result as { messages: { content: { text: string } }[] };

const DRAWERS = [
  {
    name: "Tools",
    Icon: Wrench,
    who: "The model decides",
    does: "calls check_stock",
    shows: called.content[0].text,
  },
  {
    name: "Resources",
    Icon: FileText,
    who: "The app decides",
    does: `reads ${RETURNS_URI}`,
    shows: read.contents[0].text,
  },
  {
    name: "Prompts",
    Icon: MessageSquareText,
    who: "The user decides",
    does: "picks /draft-reply",
    shows: fetched.messages[0].content.text,
  },
];

export default function PrimitiveTrio() {
  return (
    <AnimFrame
      label="An Acme MCP server with three drawers. Tools: the model decides to call check_stock. Resources: the app decides to read the returns policy into the context. Prompts: the user picks the draft-reply template from a menu."
      caption="The difference between the three is who decides to use them."
      illustrative
      frames={DRAWERS.length}
      frameMs={2600}
      staticFrame={0}
    >
      {(frame, { isStatic }) => (
        <div className="flex flex-col gap-2">
          <p className="text-center font-mono text-sm font-semibold">acme-ops MCP server</p>
          <ul className="grid gap-2">
            {DRAWERS.map(({ name, Icon, who, does, shows }, i) => {
              const open = isStatic || frame === i;
              return (
                <li key={name} className={`rounded-control border-2 px-3 py-2 ${open ? "border-ink bg-advanced-light/60" : "border-line"}`}>
                  <p className="flex flex-wrap items-center justify-between gap-x-2">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Icon aria-hidden className="size-4" />
                      {name}
                    </span>
                    <span className="text-sm font-semibold">{who}</span>
                  </p>
                  <div className={open ? "" : "invisible"}>
                    <p className="font-mono text-[13px] wrap-anywhere">{does}</p>
                    <p className="text-sm text-soft wrap-anywhere">{shows}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </AnimFrame>
  );
}
