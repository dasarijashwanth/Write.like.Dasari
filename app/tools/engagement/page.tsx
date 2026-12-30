import type { Metadata } from "next";
import { EngagementCalc } from "@/components/tools/EngagementCalc";
export const metadata: Metadata = { title: "Engagement rate calculator", description: "Calculate impression-based LinkedIn engagement rate, compare reach and follower tiers, and save your post log." };
export default function Page() { return <EngagementCalc />; }
