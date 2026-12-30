import type { Metadata } from "next";
import { CompanyBenchmark } from "@/components/tools/CompanyBenchmark";
export const metadata: Metadata = { title: "Company page benchmark", description: "Compare company page post engagement, reach, and click-through rate by follower tier." };
export default function Page() { return <CompanyBenchmark />; }
