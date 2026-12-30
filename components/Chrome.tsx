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
      <ThemeToggle />
    </header>
  );
}

export function Footer() {
  return (
    <footer className="band">
      <Logo />
      {NAV.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
      <Link href="/counter">Counter</Link>
      <Link href="/privacy">Privacy</Link>
      <Link href="/terms">Terms</Link>
      <p>Made by Jashwanth Dasari. Independent project, not affiliated with LinkedIn.</p>
    </footer>
  );
}
