import type { Metadata } from "next";
import { ToolGrid } from "@/components/ToolGrid";

export const metadata: Metadata = { title: "Tools" };

export default function ToolsPage() {
  return (
    <section className="page band on-white">
      <h1>Pick the job you’re stuck on</h1>
      <p className="lead">Anything you generate opens in the studio with a click.</p>
      <ToolGrid />
    </section>
  );
}
