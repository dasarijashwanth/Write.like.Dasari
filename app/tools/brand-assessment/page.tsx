import type { Metadata } from "next";
import { BrandAssessment } from "@/components/tools/BrandAssessment";
export const metadata: Metadata = { title: "Personal brand assessment" };
export default function Page() { return <BrandAssessment />; }
