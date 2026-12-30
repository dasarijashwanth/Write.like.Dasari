import type { Metadata } from "next";
import { TextStaircase } from "@/components/tools/TextStaircase";
export const metadata: Metadata = { title: "Text staircase", description: "Reorder your LinkedIn post lines into ascending, descending, pyramid, or wave rhythm and copy with spacing preserved." };
export default function Page() { return <TextStaircase />; }
