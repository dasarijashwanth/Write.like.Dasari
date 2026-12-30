import type { Metadata } from "next";
import { ContentPlanner } from "@/components/tools/ContentPlanner";
export const metadata: Metadata = { title: "Weekly content mix planner", description: "Pick your goal and weekly time budget to generate a balanced LinkedIn posting schedule." };
export default function Page() { return <ContentPlanner />; }
