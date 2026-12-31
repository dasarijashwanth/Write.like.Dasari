import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { Figtree, Gabarito } from "next/font/google";
import { Footer, Header } from "@/components/Chrome";
import { CommandPalette } from "@/components/CommandPalette";
import { ScrollEffects } from "@/components/ScrollEffects";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const body = Figtree({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const display = Gabarito({ subsets: ["latin"], variable: "--font-display", display: "swap" });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://writelikedasari.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "WriteLikeDasari", template: "%s | WriteLikeDasari" },
  description: "21 free LinkedIn tools to write, format, preview, package, and measure posts in one workspace.",
  openGraph: {
    type: "website",
    siteName: "WriteLikeDasari",
    title: "WriteLikeDasari: Free LinkedIn Writing & Planning Tools",
    description: "Write, format, preview, build carousels and banners, and measure LinkedIn posts in one calm workspace.",
  },
  twitter: {
    card: "summary_large_image",
    title: "WriteLikeDasari",
    description: "21 free LinkedIn tools to write, format, preview, package, and measure posts in one workspace.",
  },
};

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("wld-theme")||"light";document.documentElement.dataset.theme=t==="dark"?"dark":"light";}catch(e){document.documentElement.dataset.theme="light";}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body suppressHydrationWarning>
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-PXWVKRNT"
          strategy="afterInteractive"
        />
        <Script id="gtm-datalayer" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
        </Script>
        <SmoothScroll />
        <ScrollEffects />
        <CommandPalette />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
