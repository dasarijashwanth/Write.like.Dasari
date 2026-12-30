import type { Metadata } from "next";
import { IndustryFinder } from "@/components/tools/IndustryFinder";
export const metadata: Metadata = { title: "Industry finder" };
export default function Page() { return <IndustryFinder />; }
