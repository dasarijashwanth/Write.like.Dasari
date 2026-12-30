import type { Metadata } from "next";
import { HiringAudit } from "@/components/tools/HiringAudit";
export const metadata: Metadata = { title: "Hiring post audit", description: "Score your LinkedIn job post across 7 practical elements that drive stronger applications." };
export default function Page() { return <HiringAudit />; }
