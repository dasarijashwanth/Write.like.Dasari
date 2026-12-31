import type { Metadata } from "next";
import { ToolGrid } from "@/components/ToolGrid";
import { ALL_TOOLS, TOOL_CATEGORIES } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Tools",
  description: "Browse all 21 free LinkedIn tools by category: writing, profile, strategy, visuals, and analytics.",
};

export default function ToolsPage() {
  return (
    <section className="page band on-white">
      <h1>Pick the job you’re stuck on</h1>
      <p className="lead">
        {ALL_TOOLS.length} free LinkedIn tools across {TOOL_CATEGORIES.length} categories to write, brand, plan, design, and measure in one workspace.
      </p>
      <ToolGrid mode="categorized" />
    </section>
  );
}
