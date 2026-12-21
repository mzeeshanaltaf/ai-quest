"use client";

import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useState } from "react";
import Button from "@/components/ui/Button";

type Status = "idle" | "loading" | "success" | "error";

interface Props {
  initialSuccess?: boolean;
  initialError?: string;
}

const inputClass =
  "w-full min-h-11 rounded-control border border-line bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-soft/70 hover:border-line-strong focus:border-focus";

/**
 * Works without JavaScript: the form posts natively to /api/contact, which redirects back with
 * `?sent=1` or `?error=…`. Once React has hydrated, `onSubmit` sends the same fields with fetch.
 */
export default function ContactForm({ initialSuccess = false, initialError }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [hpField, setHpField] = useState("");
  const [status, setStatus] = useState<Status>(initialSuccess ? "success" : initialError ? "error" : "idle");
  const [errorMsg, setErrorMsg] = useState(initialError ?? "");

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "loading") return;

    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus("error");
      setErrorMsg("Please fill in all fields.");
      return;
    }

    setStatus("loading");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, hp_field: hpField }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus("success");
      } else {
        setStatus("error");
        setErrorMsg(data.message ?? "Something went wrong. Please try again.");
      }
    } catch {
      setStatus("error");
      setErrorMsg("Could not send. Check your connection and try again.");
    }
  };

  if (status === "success") {
    return (
      <div role="status" className="flex flex-col items-center gap-3 px-2 py-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-brand-light">
          <CheckCircle2 aria-hidden className="size-6 text-brand-ink" />
        </span>
        <h2 className="text-xl font-semibold tracking-tight">Message sent</h2>
        <p className="max-w-[44ch] leading-relaxed text-soft">
          Thank you. Every message is read, and a reply follows if one is needed.
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            setName("");
            setEmail("");
            setMessage("");
            setErrorMsg("");
            setStatus("idle");
          }}
        >
          Send another
        </Button>
      </div>
    );
  }

  return (
    <form action="/api/contact" method="post" onSubmit={handleSubmit} noValidate className="relative flex flex-col gap-5">
      {/* Honeypot: off screen, out of the tab order and the accessibility tree. */}
      <div aria-hidden="true" className="absolute top-[-9999px] left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="hp_field">Leave this field empty</label>
        <input
          id="hp_field"
          name="hp_field"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={hpField}
          onChange={(e) => setHpField(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="name" className="font-semibold">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          maxLength={100}
          autoComplete="name"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="font-semibold">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="message" className="font-semibold">
          Feedback
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={7}
          maxLength={5000}
          placeholder="What worked, what confused you, a mistake you found, or an idea for a lesson."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className={`${inputClass} resize-y leading-relaxed`}
        />
      </div>

      {status === "error" && (
        <p role="alert" className="rounded-control border border-[#c0392b] bg-[#fdecea] px-3.5 py-2.5 text-[#8e2418]">
          {errorMsg}
        </p>
      )}

      <div>
        <Button type="submit" size="lg" disabled={status === "loading"}>
          {status === "loading" ? <Loader2 aria-hidden className="size-5 animate-spin" /> : <Send aria-hidden className="size-5" />}
          {status === "loading" ? "Sending…" : "Send feedback"}
        </Button>
      </div>
    </form>
  );
}
