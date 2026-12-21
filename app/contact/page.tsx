import type { Metadata } from "next";
import ContactForm from "@/components/contact/ContactForm";
import Card from "@/components/ui/Card";
import Container from "@/components/ui/Container";
import { SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Send feedback",
  description: "Tell AI Quest what worked, what confused you or what is wrong. A short form, no account needed.",
  alternates: { canonical: "/contact" },
};

/** Keys match the codes the API route redirects with (`/contact?error=…`). */
const ERROR_MESSAGES: Record<string, string> = {
  fields: "Please fill in all fields.",
  email: "Please enter a valid email address.",
  length: "That is too long. Name up to 100 characters and feedback up to 5000.",
  rate: "Too many messages. Please try again later.",
  server: "Sending is not available right now. Please try again later.",
  parse: "Invalid submission. Please try again.",
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ sent?: string; error?: string }> }) {
  const { sent, error } = await searchParams;
  const initialError = error ? (ERROR_MESSAGES[error] ?? "Something went wrong. Please try again.") : undefined;

  return (
    <Container className="py-10 sm:py-16">
      <header className="max-w-[68ch]">
        <p className="font-mono text-xs font-semibold tracking-[0.14em] text-brand-ink uppercase">Feedback</p>
        <h1 className="mt-3 text-[clamp(34px,5vw,52px)] leading-[1.05] font-semibold tracking-tight text-balance">
          Help improve {SITE_NAME}
        </h1>
        <p className="mt-4 text-xl leading-relaxed text-soft">
          Found a mistake, got stuck on a lesson or have an idea? Write it here. Your email is used only to reply.
        </p>
      </header>

      <Card className="mt-8 max-w-2xl p-6 sm:p-8">
        <ContactForm initialSuccess={!!sent} initialError={initialError} />
      </Card>
    </Container>
  );
}
