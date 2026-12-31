"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ThemeToggle";

const NAV = [
  ["/tools", "Tools"],
  ["/studio", "Studio"],
  ["/carousel", "Carousel"],
  ["/pricing", "Pricing"],
];

function Logo() {
  return <Link className="logo" href="/"><span>WriteLike</span>Dasari</Link>;
}

export function Header() {
  const path = usePathname();
  return (
    <header>
      <Logo />
      <nav aria-label="Main">
        {NAV.map(([href, label]) => (
          <Link key={href} href={href} aria-current={path === href || (href === "/tools" && path.startsWith("/tools/")) ? "page" : undefined}>{label}</Link>
        ))}
      </nav>
      <button
        type="button"
        className="theme-btn"
        aria-label="Quick search tools (Ctrl+K)"
        title="Search tools (Ctrl+K or /)"
        onClick={() => window.dispatchEvent(new Event("wld:open-palette"))}
      >
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      </button>
      <ThemeToggle />
    </header>
  );
}

export function Footer() {
  return (
    <footer className="band">
      <span className="logo"><span>WriteLike</span>Dasari</span>
      {NAV.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
      <Link href="/counter">Counter</Link>
      <Link href="/legal">Privacy &amp; Terms</Link>
      <p>Made by Jashwanth Dasari. Independent project, not affiliated with LinkedIn.</p>
    </footer>
  );
}
