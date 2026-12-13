import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "inverse";
export type ButtonSize = "md" | "lg";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-control text-center font-semibold leading-snug transition-[background-color,border-color,transform] duration-200 motion-safe:active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-ink text-white hover:bg-[#3a3452]",
  secondary: "border border-line bg-white text-ink hover:border-line-strong",
  ghost: "text-ink hover:bg-mist",
  inverse: "bg-white text-ink hover:bg-[#ece9f6]",
};

const SIZES: Record<ButtonSize, string> = {
  md: "min-h-11 px-4 py-2 text-[15px]",
  lg: "min-h-12 px-6 py-2.5 text-base",
};

export const buttonClasses = (variant: ButtonVariant = "primary", size: ButtonSize = "md", className = "") =>
  `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`.trim();

interface Common {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

type AsButton = Common & Omit<ComponentProps<"button">, keyof Common> & { href?: undefined };
type AsLink = Common & Omit<ComponentProps<"a">, keyof Common | "href"> & { href: string };

/** A button, or a link styled as one when `href` is set. External links open in a new tab. */
export default function Button(props: AsButton | AsLink) {
  if (props.href !== undefined) {
    const { variant, size, className, href, ...rest } = props;
    const classes = buttonClasses(variant, size, className);
    return href.startsWith("http") ? (
      <a href={href} target="_blank" rel="noopener" className={classes} {...rest} />
    ) : (
      <Link href={href} className={classes} {...rest} />
    );
  }
  const { variant, size, className, type = "button", ...rest } = props;
  return <button type={type} className={buttonClasses(variant, size, className)} {...rest} />;
}
