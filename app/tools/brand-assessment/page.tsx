import type { Metadata } from "next";
import { BrandAssessment } from "@/components/tools/BrandAssessment";
export const metadata: Metadata = { title: "Personal brand assessment", description: "Score your LinkedIn personal brand across 5 pillars and pinpoint the highest-leverage improvements." };
export default function Page() { return <BrandAssessment />; }
