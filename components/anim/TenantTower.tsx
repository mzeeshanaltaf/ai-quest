"use client";

import { AlertTriangle, Check, Lock } from "lucide-react";
import { CONTEXT, DB, GUARD_CASES } from "@/data/topics/ai-app-engineering/tenancy";
import { FACTS } from "@/data/facts";
import { run, toSql, type Db, type Row, type RunResult } from "@/lib/appeng/tenancy";
import AnimFrame from "./AnimFrame";

/** The shared database holds three tenants; the retailer's EU database is a building of its own. */
const SHARED: Db = { documents: DB.documents.filter((d) => d.tenant_id !== "t-gear") };
const QUERY = GUARD_CASES.find((c) => c.id === "vector")!.query;
const OFF = run(SHARED, QUERY, CONTEXT, { rls: false });
const ON = run(SHARED, QUERY, CONTEXT, { rls: true });
const FLOORS = ["t-acme", "t-books", "t-bikes"] as const;

function Building({ result, secured }: { result: RunResult; secured: boolean }) {
  const returned = new Set(result.rows.map((r) => r.id));
  return (
    <ul className="flex flex-col gap-1.5 text-sm">
      {FLOORS.map((tenant) => (
        <li key={tenant} className={`rounded-control border-2 px-2 py-1.5 ${tenant === "t-acme" ? "border-advanced-dark" : "border-line-strong"}`}>
          <p className="font-mono text-xs font-semibold">
            {tenant}
            {tenant === "t-acme" ? " (you are here)" : ""}
          </p>
          <ul className="mt-0.5 flex flex-col gap-0.5">
            {SHARED.documents.filter((d: Row) => d.tenant_id === tenant).map((d) => {
              const out = returned.has(d.id);
              const own = tenant === "t-acme";
              return (
                <li key={d.id} className="flex items-center gap-1.5">
                  {out && own && <Check aria-hidden className="size-3.5 shrink-0 text-brand-ink" />}
                  {out && !own && <AlertTriangle aria-hidden className="size-3.5 shrink-0 text-[#a5262f]" />}
                  {!out && secured && !own && <Lock aria-hidden className="size-3.5 shrink-0 text-soft" />}
                  {!out && !(secured && !own) && <span aria-hidden className="size-3.5 shrink-0" />}
                  <span className={`min-w-0 wrap-anywhere ${out && !own ? "line-through decoration-2" : ""} ${!out ? "text-soft" : ""}`}>{String(d.title)}</span>
                  {out && !own && <span className="ml-auto shrink-0 text-xs font-semibold text-[#a5262f]">leaked</span>}
                  {!out && secured && !own && <span className="ml-auto shrink-0 text-xs text-soft">hidden</span>}
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ul>
  );
}

export default function TenantTower() {
  const leaked = OFF.leaked.length;
  return (
    <AnimFrame
      label={`A shared database holds three tenants' documents, one floor each, and a fourth tenant, an EU retailer, in a database of its own. The same top-5 search runs twice as an agent of t-acme. With no tenant filter and no row-level security it returns ${leaked} documents from other tenants' floors, which are struck through with a warning. With row-level security on, only Acme's floor opens, and the other floors are locked.`}
      caption={
        <>
          The same query, run twice as an agent at t-acme. Without a filter, similar text is similar text, whoever owns it. With row-level security the database itself keeps each tenant to its own floor.
        </>
      }
      illustrative
      frames={3}
      frameMs={(f) => (f === 0 ? 1600 : 2600)}
    >
      {(frame) => (
        <div className="flex flex-col gap-4">
          <pre className="overflow-x-auto rounded-control bg-mist px-3 py-2 font-mono text-xs leading-relaxed">{toSql(QUERY)}</pre>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1 font-semibold">No tenant filter, no row-level security</p>
              <div className={frame >= 1 ? "" : "invisible"}>
                <Building result={OFF} secured={false} />
                <p className="mt-1.5 text-sm font-semibold text-[#a5262f]">
                  {leaked} of {OFF.rows.length} rows belong to other tenants.
                </p>
              </div>
            </div>
            <div>
              <p className="mb-1 font-semibold">Row-level security on</p>
              <div className={frame >= 2 ? "" : "invisible"}>
                <Building result={ON} secured />
                <p className="mt-1.5 text-sm font-semibold text-brand-ink">{ON.leaked.length} rows from other tenants. The database hid them.</p>
              </div>
            </div>
          </div>
          <div className="rounded-control border-2 border-dashed border-line-strong px-3 py-2 text-sm">
            <p className="font-mono text-xs font-semibold">t-gear · EU, its own database</p>
            <p className="text-soft">Never in this table at all: a contract asked for a separate database.</p>
          </div>
          <p className={`font-mono text-xs wrap-anywhere ${frame >= 2 ? "" : "invisible"}`}>{FACTS.postgresRls.policy}</p>
        </div>
      )}
    </AnimFrame>
  );
}
