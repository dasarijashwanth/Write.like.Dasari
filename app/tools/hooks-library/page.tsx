import type { Metadata } from "next";
import { HooksLibrary } from "@/components/tools/HooksLibrary";

export const metadata: Metadata = {
  title: "Hook swipe library",
  description: "Search 52 proven LinkedIn opening-line templates across 5 angles with no API key required.",
};

export default function HooksLibraryPage() {
  return <HooksLibrary />;
}
