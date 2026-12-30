import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Figtree, Gabarito } from "next/font/google";
import { Footer, Header } from "@/components/Chrome";
import { ScrollEffects } from "@/components/ScrollEffects";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const body = Figtree({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const display = Gabarito({ subsets: ["latin"], variable: "--font-display", display: "swap" });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://writelikedasari.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "WriteLikeDasari", template: "%s | WriteLikeDasari" },
  description: "22 free LinkedIn tools to write, format, preview, package, and measure posts in one workspace.",
  openGraph: {
    type: "website",
    siteName: "WriteLikeDasari",
    title: "WriteLikeDasari: Free LinkedIn Writing & Planning Tools",
    description: "Write, format, preview, build carousels and banners, and measure LinkedIn posts in one calm workspace.",
  },
  twitter: {
    card: "summary_large_image",
    title: "WriteLikeDasari",
    description: "22 free LinkedIn tools to write, format, preview, package, and measure posts in one workspace.",
  },
};

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("wld-theme");if(!t){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.dataset.theme=t;}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <SmoothScroll />
        <ScrollEffects />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
