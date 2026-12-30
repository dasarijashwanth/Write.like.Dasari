import type { Metadata } from "next";
import { TextStaircase } from "@/components/tools/TextStaircase";
export const metadata: Metadata = { title: "Text staircase" };
export default function Page() { return <TextStaircase />; }
