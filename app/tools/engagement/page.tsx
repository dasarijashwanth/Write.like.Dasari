import type { Metadata } from "next";
import { EngagementCalc } from "@/components/tools/EngagementCalc";
export const metadata: Metadata = { title: "Engagement rate calculator" };
export default function Page() { return <EngagementCalc />; }
