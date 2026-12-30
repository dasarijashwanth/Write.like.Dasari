import type { Metadata } from "next";
import { BestTimes } from "@/components/tools/BestTimes";
export const metadata: Metadata = { title: "Best times to post", description: "Explore LinkedIn posting window heatmaps by account type, audience focus, and region." };
export default function Page() { return <BestTimes />; }
