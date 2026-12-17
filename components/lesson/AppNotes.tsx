/** The AI Application Engineering lessons' code samples and provider facts. */
import CodeBlock from "@/components/ui/CodeBlock";
import { FACTS, formatAsOf } from "@/data/facts";
import { APP_SAMPLES } from "./appSamples";

export function AppSample({ name }: { name: keyof typeof APP_SAMPLES }) {
  const [label, code] = APP_SAMPLES[name];
  const { fastapi, asOf } = FACTS.webStack;
  return (
    <div>
      <CodeBlock label={label} code={code} />
      <p className="mt-1 text-sm text-soft">
        Written for FastAPI {fastapi} ({formatAsOf(asOf)}).
      </p>
    </div>
  );
}

function Cards({ items, note }: { items: readonly { id: string; label: string; rows: [string, string][] }[]; note: string }) {
  return (
    <div>
      <ul className="grid gap-3">
        {items.map((item) => (
          <li key={item.id} className="rounded-control border border-line px-4 py-3">
            <p className="font-semibold">{item.label}</p>
            <dl className="mt-2 flex flex-col gap-2 text-base">
              {item.rows.map(([label, value]) => (
                <div key={label} className="flex flex-wrap gap-x-3">
                  <dt className="w-44 shrink-0 text-soft">{label}</dt>
                  <dd className="min-w-0 flex-1 basis-60 wrap-anywhere">{value}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-soft">{note}</p>
    </div>
  );
}

export function StreamingNotes() {
  const { providers, googleNote, proxyHeader, asOf } = FACTS.streaming;
  return (
    <Cards
      items={providers.map((p) => ({
        id: p.id,
        label: p.label,
        rows: [
          ["Ask for a stream", p.request],
          ["Text arrives in", p.delta],
          ["The end", p.end],
          ["Token usage", p.usage],
          ["An error mid-stream", p.error],
        ],
      }))}
      note={`Names as of ${formatAsOf(asOf)}. ${googleNote} To stop a proxy buffering your stream: ${proxyHeader}.`}
    />
  );
}

export function ProviderErrorNotes() {
  const { providers, asOf } = FACTS.providerErrors;
  return (
    <Cards
      items={providers.map((p) => ({
        id: p.id,
        label: p.label,
        rows: [
          ["Rate limit", p.rateLimit],
          ["Overloaded", p.overloaded],
          ["Server error", p.server],
          ["Bad API key", p.badKey],
          ["Request ID", p.requestId],
        ],
      }))}
      note={`As of ${formatAsOf(asOf)}. SDKs turn these into exceptions; check the current error pages.`}
    />
  );
}

export function AuthNotes() {
  const { password, jwt, oidc, libraries, asOf } = FACTS.auth;
  return (
    <Cards
      items={[
        {
          id: "auth",
          label: "Standards and examples",
          rows: [
            ["Password hashing", `${password.first} (at least ${password.minimum}); ${password.others}`],
            ["Tokens", `JWT is ${jwt.standard}; its best practices are ${jwt.practices}`],
            ["Sign-in with another account", oidc],
            ["Next.js sign-in, for example", libraries.next.join(", ")],
            ["FastAPI's tutorial uses", `${libraries.tokens} for tokens, ${libraries.passwords} for passwords`],
          ],
        },
      ]}
      note={`As of ${formatAsOf(asOf)}, from OWASP, the RFCs and the frameworks' guides. Examples, not recommendations.`}
    />
  );
}

export function QueueNotes() {
  const { examples, inProcess, sqs, asOf } = FACTS.queues;
  return (
    <Cards
      items={examples.map((e) => ({
        id: e.name,
        label: e.name,
        rows: [
          ["Language", e.language],
          ["Backed by", e.backs],
        ],
      }))}
      note={`Examples, not recommendations, as of ${formatAsOf(asOf)}. For small jobs that need the app's own objects, FastAPI has ${inProcess.name}. Amazon SQS calls the wait ${sqs.visibilityTimeout} (${sqs.visibilityDefault} by default) and moves a message to a dead-letter queue after ${sqs.deadLetterSetting} receives.`}
    />
  );
}

export function BatchNotes() {
  const { providers, asOf } = FACTS.batchApis;
  return (
    <Cards
      items={providers.map((p) => ({
        id: p.id,
        label: `${p.label}: ${p.name}`,
        rows: [
          ["Price", p.discount],
          ["Time", p.window],
          ["Size", p.limits],
          ["Results", p.results],
        ],
      }))}
      note={`As of ${formatAsOf(asOf)}. Check each provider's page before relying on a figure.`}
    />
  );
}

export function RedisNotes() {
  const { set, setIfAbsent, get, increment, expire, expireOnce, expireOnceSince, ttl, vectorSearch, asOf } = FACTS.redis;
  return (
    <Cards
      items={[
        {
          id: "redis",
          label: "Redis commands",
          rows: [
            ["Store, with an expiry", set],
            ["Store only if absent", setIfAbsent],
            ["Read", get],
            ["Count up", increment],
            ["Set an expiry", expire],
            ["Only if there is none", `${expireOnce} (Redis ${expireOnceSince} and later)`],
            ["Seconds left", ttl],
            ["Vectors", vectorSearch],
          ],
        },
      ]}
      note={`As of ${formatAsOf(asOf)}, from the Redis command reference.`}
    />
  );
}

export function RateLimitNotes() {
  const { providers, retryAfter, draftHeaders, asOf } = FACTS.rateLimits;
  return (
    <Cards
      items={providers.map((p) => ({
        id: p.id,
        label: p.label,
        rows: [
          ["What is limited", p.limited],
          ["Tiers", p.tiers],
          ["Headers", p.headers],
          ["Over the limit", p.status],
        ],
      }))}
      note={`As of ${formatAsOf(asOf)}. Retry-After is defined in ${retryAfter.standard}: ${retryAfter.forms}. The ${draftHeaders}. Our own API's header names are our choice.`}
    />
  );
}

export function AsyncClientNotes() {
  const { asyncClients, asyncio, asOf } = FACTS.webStack;
  return (
    <Cards
      items={[
        {
          id: "async",
          label: "Async in Python",
          rows: [
            ["OpenAI's async client", asyncClients.openai],
            ["Anthropic's async client", asyncClients.anthropic],
            ["Google's async client", asyncClients.google],
            ["Run calls together", asyncio.gather],
            ["Limit how many at once", asyncio.semaphore],
            ["Give up after a time", asyncio.timeout],
            ["Wait without blocking", asyncio.sleep],
            ["Move blocking work to a thread", asyncio.toThread],
          ],
        },
      ]}
      note={`As of ${formatAsOf(asOf)}, from each SDK's page and the Python documentation.`}
    />
  );
}

export function PostgresRlsNotes() {
  const { setLocalMeaning, missingOk, bypass, defaultDeny, asOf } = FACTS.postgresRls;
  return (
    <Cards
      items={[
        {
          id: "rls",
          label: "What the PostgreSQL docs say",
          rows: [
            ["Turn it on", "ALTER TABLE … ENABLE ROW LEVEL SECURITY"],
            ["Include the owner", "ALTER TABLE … FORCE ROW LEVEL SECURITY"],
            ["Who skips it", bypass],
            ["With no policy", defaultDeny],
            ["A setting for this request", setLocalMeaning],
            ["If the setting is missing", missingOk],
          ],
        },
      ]}
      note={`As of ${formatAsOf(asOf)}, from the PostgreSQL documentation for row-level security, CREATE POLICY and set_config.`}
    />
  );
}

export function GatewayNotes() {
  const { examples, baseUrlNote, asOf } = FACTS.gateways;
  return (
    <Cards
      items={examples.map((e) => ({
        id: e.name,
        label: e.name,
        rows: [
          ["Kind", e.kind],
          ["What it does", e.line],
          ["Per tenant or team", e.tenantHint],
        ],
      }))}
      note={`Examples, not recommendations, as of ${formatAsOf(asOf)}: this list changes quickly. ${baseUrlNote}`}
    />
  );
}

/** The example price, read from the facts file. */
export function ExamplePrice() {
  const { inputPerMillion, outputPerMillion } = FACTS.examplePrice;
  return (
    <>
      ${inputPerMillion} per million input tokens and ${outputPerMillion} per million output tokens
    </>
  );
}
