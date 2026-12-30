import type { Metadata } from "next";
import { IndustryFinder } from "@/components/tools/IndustryFinder";
export const metadata: Metadata = { title: "Industry finder", description: "Search curated LinkedIn industries by keyword or sector to pick the best match for your profile." };
export default function Page() { return <IndustryFinder />; }
