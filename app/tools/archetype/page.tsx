import type { Metadata } from "next";
import { ArchetypeQuiz } from "@/components/tools/ArchetypeQuiz";
export const metadata: Metadata = { title: "Leadership archetype quiz", description: "Take a 5-question quiz to uncover your natural LinkedIn voice, strengths, and headline structure." };
export default function Page() { return <ArchetypeQuiz />; }
