"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { PATHFINDER_DEVELOPER_URL } from "@/lib/seo";
import Container from "./Container";
import Logo from "./Logo";
import ProgressBadge from "./ProgressBadge";

const LINKS = [
  { href: "/learn", label: "Learn" },
  { href: "/progress", label: "Progress" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const links = (itemClass: string) => (
    <>
      {LINKS.map((l) => {
        const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
        return (
          <Link
            key={l.href}
            href={l.href}
            onClick={close}
            aria-current={active ? "page" : undefined}
            className={`${itemClass} ${active ? "bg-brand-light/60" : "hover:bg-mist"}`}
          >
            {l.label}
            {l.href === "/progress" && <ProgressBadge />}
          </Link>
        );
      })}
      <a href={PATHFINDER_DEVELOPER_URL} target="_blank" rel="noopener" onClick={close} className={`${itemClass} hover:bg-mist`}>
        Roadmap
        <ArrowUpRight aria-hidden className="size-4 text-soft" />
        <span className="sr-only">on Pathfinder, opens in a new tab</span>
      </a>
    </>
  );

  return (
    <header
      className="border-b border-line bg-white"
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <Container className="flex items-center justify-between gap-3 py-3">
        <Link href="/" onClick={close} className="inline-flex min-h-11 items-center rounded-control">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 sm:flex">
          {links("inline-flex min-h-11 items-center gap-1 rounded-control px-3.5 text-[15px] font-medium")}
        </nav>
        <button
          type="button"
          className="grid size-11 place-items-center rounded-control border border-line sm:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
        </button>
      </Container>
      <nav id="mobile-menu" aria-label="Main" hidden={!open} className="border-t border-line sm:hidden">
        <Container className="flex flex-col gap-1 py-2">
          {links("flex min-h-12 items-center gap-1 rounded-control px-3 text-base font-medium")}
        </Container>
      </nav>
    </header>
  );
}
