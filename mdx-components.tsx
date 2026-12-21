import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import Animation from "@/components/anim/Animation";
import Analogy from "@/components/lesson/Analogy";
import Callout from "@/components/lesson/Callout";
import Check from "@/components/lesson/Check";
import CheckSet from "@/components/lesson/CheckSet";
import Game from "@/components/lesson/Game";
import KeyTerms from "@/components/lesson/KeyTerms";
import Reveal from "@/components/lesson/Reveal";
import Step from "@/components/lesson/Step";

/** What lesson files can use without importing, and how their plain markdown is styled. */
const components: MDXComponents = {
  Analogy,
  Animation,
  Callout,
  Check,
  CheckSet,
  Game,
  KeyTerms,
  Reveal,
  Step,
  p: (props) => <p className="max-w-[68ch]" {...props} />,
  ul: (props) => <ul className="flex max-w-[68ch] list-disc flex-col gap-1.5 pl-5 marker:text-brand-dark" {...props} />,
  ol: (props) => <ol className="flex max-w-[68ch] list-decimal flex-col gap-1.5 pl-5 marker:font-semibold" {...props} />,
  h3: (props) => <h3 className="mt-2 text-lg font-semibold" {...props} />,
  strong: (props) => <strong className="font-semibold" {...props} />,
  // Internal links stay in the app; anything else opens in a new tab. The focus ring is global.
  a: ({ href = "", children, ...props }) => {
    const style = "rounded-sm font-medium underline decoration-brand-dark underline-offset-4 hover:decoration-2";
    return href.startsWith("/") ? (
      <Link {...props} href={href} className={style}>
        {children}
      </Link>
    ) : (
      <a {...props} href={href} target="_blank" rel="noopener" className={style}>
        {children}
      </a>
    );
  },
  code: (props) => <code className="rounded bg-mist px-1.5 py-0.5 font-mono text-[0.88em]" {...props} />,
  pre: (props) => (
    <pre
      tabIndex={0}
      className="overflow-x-auto rounded-control bg-ink p-4 text-sm leading-relaxed text-white [&>code]:bg-transparent [&>code]:p-0"
      {...props}
    />
  ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
