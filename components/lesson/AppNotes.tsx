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
