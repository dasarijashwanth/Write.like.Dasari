import type { Metadata } from "next";
import { ArchetypeQuiz } from "@/components/tools/ArchetypeQuiz";
export const metadata: Metadata = { title: "Leadership archetype quiz" };
export default function Page() { return <ArchetypeQuiz />; }
