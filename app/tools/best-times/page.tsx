import type { Metadata } from "next";
import { BestTimes } from "@/components/tools/BestTimes";
export const metadata: Metadata = { title: "Best times to post" };
export default function Page() { return <BestTimes />; }
