import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { validate } from "@/lib/jsonSchema";
import { CONVERSATIONS, ENDPOINTS, ERROR_SCHEMA, NOW, NOW_SECONDS, PLANS, TENANTS, USERS } from "./product";

describe("Acme Assist product data", () => {
  it("has schemas the validator accepts", () => {
    const schemas = [ERROR_SCHEMA, ...ENDPOINTS.flatMap((e) => (e.request ? [e.request, e.response] : [e.response]))];
    // The validator throws on anything outside its subset.
    for (const schema of schemas) expect(() => validate(schema, {})).not.toThrow();
  });

  it("puts every user and conversation in exactly one tenant", () => {
    const tenants = new Set(TENANTS.map((t) => t.id));
    expect(tenants.size).toBe(4);
    expect(new Set(USERS.map((u) => u.id)).size).toBe(USERS.length);
    for (const thing of [...USERS, ...CONVERSATIONS]) expect(tenants.has(thing.tenantId), thing.id).toBe(true);
    for (const tenant of TENANTS) expect(PLANS[tenant.plan]).toBeDefined();
  });

  it("runs on a fixed clock", () => {
    expect(NOW_SECONDS).toBe(Date.parse(NOW) / 1000);
    const read = (dir: string) =>
      readdirSync(dir)
        .filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts"))
        .map((f) => readFileSync(join(dir, f), "utf8"));
    for (const source of [...read("data/topics/ai-app-engineering"), ...read("lib/appeng")]) {
      expect(source).not.toMatch(/Date\.now|new Date\(\)/);
    }
  });
});
