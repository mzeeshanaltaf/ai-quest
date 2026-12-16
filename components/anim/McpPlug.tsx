"use client";

import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Cable, Plug } from "lucide-react";
import { ACME_SERVER } from "@/data/topics/ai-agents/mcpServer";
import { createClient, createServer, SIMPLIFIED_MCP_LABEL, wire, type Message } from "@/lib/agents/mcp";
import AnimFrame from "./AnimFrame";

const client = createClient(createServer(ACME_SERVER));
client.discover();
client.listTools();
client.callTool("check_stock", { sku: "TR-2", warehouse: "eu-hub" });
const MESSAGES = wire(client.log);

/** The parts of a message worth a line on a phone. */
function short({ id, method, params, result }: Message): string {
  if (method) {
    const called = params?.name ? `, "name": "${params.name}"` : "";
    return `{"id": ${id}, "method": "${method}"${called}}`;
  }
  const { supportedVersions, tools, content } = (result ?? {}) as {
    supportedVersions?: string[];
    tools?: { name: string }[];
    content?: { text: string }[];
  };
  const body = supportedVersions
    ? `"supportedVersions": ["${supportedVersions[0]}"]`
    : tools
      ? `"tools": [${tools.map((t) => `"${t.name}"`).join(", ")}]`
      : `"content": ${content?.[0].text}`;
  return `{"id": ${id}, "result": {${body}}}`;
}

const SERVICES = ["Orders", "Help pages", "Payments", "Email"];

/** 0 the adapters, 1 the sockets, then one message per frame. */
const FRAMES = 2 + MESSAGES.length;

export default function McpPlug() {
  return (
    <AnimFrame
      label="Before MCP, an agent app has a different custom adapter for each of four services. With MCP, each service sits behind an MCP server and the app has one client connection per server. Then six JSON messages cross one connection: server/discover and its result, tools/list and its result, and tools/call and its result."
      caption={`One protocol replaces many adapters. Each request has an id, and its response carries the same one. ${SIMPLIFIED_MCP_LABEL}`}
      frames={FRAMES}
      frameMs={(f) => (f === FRAMES - 1 ? 3500 : f < 2 ? 1800 : 1100)}
    >
      {(frame, { isStatic }) => {
        const after = frame >= 1;
        return (
          <div className="flex flex-col gap-3">
            <div className="grid">
              {[false, true].map((mcp) => (
                <div key={String(mcp)} className={`[grid-area:1/1] ${mcp === after ? "" : "invisible"}`}>
                  <p className="text-center text-sm font-semibold">{mcp ? "With MCP" : "Before: one custom adapter each"}</p>
                  <ul className="mt-1 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {SERVICES.map((service, i) => (
                      <li
                        key={service}
                        className={`flex flex-col items-center gap-0.5 rounded-control border-2 px-2 py-1 text-center ${mcp ? "border-ink" : "border-dashed border-line-strong"}`}
                      >
                        {mcp ? <Plug aria-hidden className="size-4" /> : <Cable aria-hidden className="size-4" />}
                        <span className="text-sm font-semibold">{service}</span>
                        <span className="text-xs text-soft">{mcp ? "MCP server" : `adapter ${"ABCD"[i]}`}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-1 text-center text-sm text-soft">{mcp ? "Your app: one MCP client per server" : "Your app: four kinds of code"}</p>
                </div>
              ))}
            </div>
            <ol className="flex flex-col gap-1">
              {MESSAGES.map((message, i) => {
                const request = message.method !== undefined;
                const Arrow = request ? ArrowRight : ArrowLeft;
                return (
                  <motion.li
                    key={i}
                    initial={false}
                    animate={{ opacity: frame >= i + 2 ? 1 : 0 }}
                    transition={{ duration: isStatic ? 0 : 0.3 }}
                    className={`flex min-w-0 items-start gap-1.5 rounded border px-2 py-1 ${request ? "mr-4 border-ink" : "ml-4 border-line bg-mist"}`}
                  >
                    <Arrow aria-label={request ? "to the server" : "back"} className="mt-0.5 size-3.5 shrink-0" />
                    <span className="min-w-0 font-mono text-[12px] leading-snug wrap-anywhere">{short(message)}</span>
                  </motion.li>
                );
              })}
            </ol>
          </div>
        );
      }}
    </AnimFrame>
  );
}
