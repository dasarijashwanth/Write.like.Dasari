import type { Metadata } from "next";
import { SlopDetector } from "@/components/tools/SlopDetector";

export const metadata: Metadata = {
  title: "AI slop detector",
  description: "Free local LinkedIn AI slop detector. Spot em dashes, clichés, hype hooks, emoji spam, and flat sentence rhythm with zero API key.",
};

export default function SlopDetectorPage() {
  return <SlopDetector />;
}
