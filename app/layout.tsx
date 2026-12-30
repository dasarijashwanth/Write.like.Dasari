import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Figtree, Gabarito } from "next/font/google";
import { Footer, Header } from "@/components/Chrome";
import { ScrollEffects } from "@/components/ScrollEffects";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const body = Figtree({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const display = Gabarito({ subsets: ["latin"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  title: { default: "WriteLikeDasari", template: "%s | WriteLikeDasari" },
  description: "Write, format, preview and package LinkedIn posts in one place.",
};

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("wld-theme");if(!t){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.dataset.theme=t;}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <SmoothScroll />
        <ScrollEffects />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
