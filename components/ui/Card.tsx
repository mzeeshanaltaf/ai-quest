import type { ComponentProps } from "react";

export default function Card({ className = "", ...rest }: ComponentProps<"div">) {
  return <div className={`rounded-card border border-line bg-white shadow-soft ${className}`} {...rest} />;
}
