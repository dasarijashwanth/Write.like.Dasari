import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Figtree, Gabarito } from "next/font/google";
import { Footer, Header } from "@/components/Chrome";
import "./globals.css";

const body = Figtree({ subsets: ["latin"], variable: "--font-body" });
const display = Gabarito({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: { default: "WriteLikeDasari", template: "%s | WriteLikeDasari" },
  description: "Write, format, preview and package LinkedIn posts in one place.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
