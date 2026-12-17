"use client";

import { motion } from "motion/react";
import { Archive, Check, Clock, X } from "lucide-react";
import { HELP_QUESTIONS } from "@/data/topics/ai-app-engineering/traffic";
import { buildKey, chipValue, replay, type KeyChip, type LoggedRequest } from "@/lib/appeng/cache";
import AnimFrame from "./AnimFrame";

const CHIPS: KeyChip[] = ["tenant", "promptVersion", "model", "question"];
const WINDOW = HELP_QUESTIONS[0];

const request = (id: string, tenant: string, user: string, question: string, content: "v3" | "v4", reply: string): LoggedRequest => ({
  id,
  at: Number(id.slice(1)) * 60,
  tenant,
  user,
  question,
  promptVersion: "replies-v3",
  model: "small-a",
  temperature: 0.2,
  answer: `${tenant}|returns|${content}`,
  reply,
  content: `returns-policy:${content}`,
  inputTokens: 900,
  outputTokens: 110,
});

const LOG = [
  request("r1", "t-acme", "u-101", "What is your returns window?", "v3", WINDOW.v3),
  request("r2", "t-acme", "u-103", "what is your  returns window", "v3", WINDOW.v3),
  request("r3", "t-books", "u-104", "What is your returns window?", "v3", "Books can be returned within 14 days if unmarked."),
  request("r4", "t-acme", "u-101", "What is your returns window?", "v4", WINDOW.v4),
];
const RESULT = replay(LOG, { chips: CHIPS, versioned: true });

const SCENES: { title: string; row: number; note: string; update?: boolean }[] = [
  { title: "The first request from Acme", row: 0, note: "No entry under this key yet, so the model answers and the reply goes on the shelf." },
  { title: "The same question, typed differently", row: 1, note: "Case and spaces are tidied before the key is built, so it is the same key." },
  { title: "The bookshop asks the same words", row: 2, note: "The tenant is part of the key, so this is a different shelf slot. Its returns policy is not Acme's." },
  { title: "Acme updates its returns policy", row: 2, note: "The policy version is in the key. Entries under the old version can't be reached any more.", update: true },
  { title: "Acme asks again after the update", row: 3, note: "A new key, so a miss: the model answers and the new version goes on the shelf." },
];

const money = (usd: number) => `$${usd.toFixed(4)}`;

function Scene({ index }: { index: number }) {
  const scene = SCENES[index];
  const row = RESULT.rows[scene.row];
  const shown = scene.update ? null : row;
  const target = LOG[scene.row];
  // What is on the shelf after this scene.
  const shelf = RESULT.rows
    .slice(0, scene.row + 1)
    .filter((r) => r.served === "miss")
    .map((r) => ({ key: buildKey(r.request, CHIPS, true), request: r.request }));
  const updated = index >= 3;
  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="font-semibold">{scene.title}</p>
      {shown && (
        <>
          <ul aria-label="Key" className="flex flex-wrap items-center gap-1">
            {[...CHIPS, "version" as const].map((chip, i) => (
              <li key={chip} className="flex items-center gap-1">
                {i > 0 && <span className="text-soft">·</span>}
                <span className={`rounded-control border-2 px-2 py-0.5 font-mono text-xs ${chip === "tenant" && target.tenant === "t-books" ? "border-ink bg-intermediate-light" : chip === "version" && index === 4 ? "border-ink bg-intermediate-light" : "border-line"}`}>
                  {chip === "version" ? target.content : chipValue(target, chip)}
                </span>
              </li>
            ))}
          </ul>
          <motion.div initial={false} animate={{ opacity: 1 }} className={`flex flex-wrap items-center gap-2 rounded-control border-2 px-3 py-2 ${shown.served === "hit" ? "border-brand-dark" : "border-line-strong"}`}>
            {shown.served === "hit" ? <Check aria-hidden className="size-5 text-brand-ink" /> : <Clock aria-hidden className="size-5 text-soft" />}
            <span className="font-semibold">{shown.served === "hit" ? "Hit" : "Miss"}</span>
            <span>
              {shown.served === "hit" ? `about ${Math.round(shown.seconds * 1000)} ms, no model cost` : `the model answers in ${shown.seconds.toFixed(1)} s for ${money(shown.usd)}`}
            </span>
          </motion.div>
        </>
      )}
      <p>{scene.note}</p>
      <div>
        <p className="flex items-center gap-1.5 text-xs font-semibold text-soft">
          <Archive aria-hidden className="size-4" />
          The shelf
        </p>
        <ul className="mt-1 flex min-h-24 flex-col gap-1">
          {shelf.map((entry) => {
            const old = updated && entry.request.tenant === "t-acme" && entry.request.content.endsWith("v3");
            return (
              <li key={entry.key} className={`flex flex-wrap items-center gap-x-2 rounded-control border px-2 py-1 ${old ? "border-[#e0606a] bg-[#ffe9e8]" : "border-line"}`}>
                {old && <X aria-hidden className="size-4 shrink-0 text-[#a5262f]" />}
                <span className={`font-mono text-xs wrap-anywhere ${old ? "line-through decoration-2" : ""}`}>{entry.key}</span>
                {old && <span className="text-xs font-semibold text-[#a5262f]">old version: unreachable</span>}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

export default function CacheShelf() {
  return (
    <AnimFrame
      label="A cache key is built from the tenant, prompt version, model and the tidied question. The first request misses and the model answers in about two seconds. The same question again hits in milliseconds. The bookshop's same question has a different key and misses. When Acme's returns policy updates to version 4, the old entry is struck through and the next request refills the shelf."
      caption="A hit costs milliseconds and nothing. The key decides who shares an answer, and a version in the key retires old ones."
      illustrative
      frames={SCENES.length}
      frameMs={2800}
    >
      {(frame, { isStatic }) =>
        isStatic ? (
          <div className="flex flex-col gap-5">
            <Scene index={1} />
            <Scene index={4} />
          </div>
        ) : (
          <div className="grid">
            {SCENES.map((_, i) => (
              <div key={i} className={`min-w-0 [grid-area:1/1] ${i === frame ? "" : "invisible"}`}>
                <Scene index={i} />
              </div>
            ))}
          </div>
        )
      }
    </AnimFrame>
  );
}
