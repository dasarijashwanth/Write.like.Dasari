import type { Metadata } from "next";
import { Counter } from "@/components/Counter";

export const metadata: Metadata = {
  title: "Character counter",
  description: "Count LinkedIn characters and words across posts, About sections, comments, connection notes, and headlines.",
};

export default function CounterPage() {
  return <Counter />;
}
