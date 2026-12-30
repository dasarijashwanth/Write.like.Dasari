import type { Metadata } from "next";
import { ContentPlanner } from "@/components/tools/ContentPlanner";
export const metadata: Metadata = { title: "Weekly content mix planner" };
export default function Page() { return <ContentPlanner />; }
