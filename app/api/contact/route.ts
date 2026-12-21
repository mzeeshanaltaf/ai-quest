import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { SITE_URL } from "@/lib/seo";

type Fields = {
  name: string;
  email: string;
  message: string;
  // Honeypot: a hidden field real people never fill. A bot that fills every input
  // trips it and its message is dropped without any signal.
  hpField: string;
};

async function parseBody(req: NextRequest): Promise<Fields> {
  const ct = req.headers.get("content-type") ?? "";
  if (ct.includes("application/x-www-form-urlencoded") || ct.includes("multipart/form-data")) {
    const fd = await req.formData();
    const get = (key: string) => String(fd.get(key) ?? "").trim();
    return { name: get("name"), email: get("email"), message: get("message"), hpField: get("hp_field") };
  }
  const body = await req.json();
  return {
    name: String(body.name ?? "").trim(),
    email: String(body.email ?? "").trim(),
    message: String(body.message ?? "").trim(),
    hpField: String(body.hp_field ?? "").trim(),
  };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "anonymous";
}

export async function POST(req: NextRequest) {
  // A native form post (the fallback when React has not hydrated) arrives url-encoded
  // and expects a redirect. The enhanced form sends JSON and expects JSON back.
  const isFormPost = (req.headers.get("content-type") ?? "").includes("urlencoded");

  // Redirect to the public origin: behind the proxy `req.url` holds the internal host.
  const back = (query: string) => NextResponse.redirect(new URL(`/contact?${query}`, SITE_URL), 303);

  const ok = () => (isFormPost ? back("sent=1") : NextResponse.json({ success: true }));

  const fail = (error: string, status: number, message: string) =>
    isFormPost ? back(`error=${error}`) : NextResponse.json({ success: false, message }, { status });

  let fields: Fields;
  try {
    fields = await parseBody(req);
  } catch {
    return fail("parse", 400, "Invalid submission. Please try again.");
  }

  const { name, email, message, hpField } = fields;

  if (hpField) return ok();

  if (!name || !email || !message) {
    return fail("fields", 400, "Please fill in all fields.");
  }
  if (name.length > 100) {
    return fail("length", 400, "Name must be 100 characters or fewer.");
  }
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return fail("email", 400, "Please enter a valid email address.");
  }
  if (message.length > 5000) {
    return fail("length", 400, "Message must be 5000 characters or fewer.");
  }

  const { success: underLimit } = await checkRateLimit(clientIp(req));
  if (!underLimit) {
    return fail("rate", 429, "Too many messages. Please try again later.");
  }

  const webhookUrl = process.env.N8N_WEBHOOK_URL;
  const apiKey = process.env.N8N_API_KEY;
  if (!webhookUrl || !apiKey) {
    console.error("[contact] Missing N8N_WEBHOOK_URL or N8N_API_KEY");
    return fail("server", 500, "Sending is not set up yet. Please try again later.");
  }

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        name,
        email,
        message,
        source: "ai-quest",
        submittedAt: new Date().toISOString(),
      }),
    });
    if (!res.ok) {
      console.error(`[contact] Webhook returned ${res.status}`);
      return fail("server", 502, "Could not send your message. Please try again later.");
    }
  } catch (err) {
    console.error("[contact] Webhook request failed:", err);
    return fail("server", 502, "Could not send your message. Please try again later.");
  }

  return ok();
}
