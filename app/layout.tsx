import type { Metadata } from "next";
import type { ReactNode } from "react";
import Script from "next/script";
import { Figtree, Gabarito } from "next/font/google";
import { Footer, Header } from "@/components/Chrome";
import { CommandPalette } from "@/components/CommandPalette";
import { QuickToolsPopup } from "@/components/QuickToolsPopup";
import { ScrollEffects } from "@/components/ScrollEffects";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const body = Figtree({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const display = Gabarito({ subsets: ["latin"], variable: "--font-display", display: "swap" });

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://write-like-dasari.vercel.app").replace(/\/$/, "");

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "WriteLikeDasari",
      url: SITE_URL,
      description: "21 free LinkedIn tools to write, format, preview, build carousels and banners, detect AI slop, and measure posts.",
      author: { "@type": "Person", name: "Jashwanth Dasari" },
    },
    {
      "@type": "SoftwareApplication",
      name: "WriteLikeDasari",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any",
      url: SITE_URL,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: "LinkedIn text formatter, post preview, carousel PDF maker, banner library, AI slop detector, hook library, and engagement calculator.",
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "WriteLikeDasari", template: "%s | WriteLikeDasari" },
  description: "21 free LinkedIn tools to write, format, preview, package, and measure posts in one workspace.",
  keywords: [
    "LinkedIn text formatter",
    "LinkedIn post preview",
    "LinkedIn carousel maker",
    "LinkedIn AI slop detector",
    "LinkedIn character counter",
    "LinkedIn hook generator",
    "LinkedIn banner maker",
    "LinkedIn engagement rate calculator",
    "LinkedIn best time to post",
    "free LinkedIn tools",
    "WriteLikeDasari",
  ],
  authors: [{ name: "Jashwanth Dasari" }],
  creator: "Jashwanth Dasari",
  alternates: { canonical: "./" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "x5_HJ-e0IAQHNvOcyo8rIEeR2ZcccipvkKzazizAjwc",
  },
  openGraph: {
    type: "website",
    siteName: "WriteLikeDasari",
    url: SITE_URL,
    title: "WriteLikeDasari: Free LinkedIn Writing & Planning Tools",
    description: "Write, format, preview, build carousels and banners, detect AI slop, and measure LinkedIn posts in one calm workspace.",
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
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
        <QuickToolsPopup />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
