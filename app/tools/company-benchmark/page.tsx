import type { Metadata } from "next";
import { CompanyBenchmark } from "@/components/tools/CompanyBenchmark";
export const metadata: Metadata = { title: "Company page benchmark" };
export default function Page() { return <CompanyBenchmark />; }
