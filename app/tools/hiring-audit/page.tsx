import type { Metadata } from "next";
import { HiringAudit } from "@/components/tools/HiringAudit";
export const metadata: Metadata = { title: "Hiring post audit" };
export default function Page() { return <HiringAudit />; }
