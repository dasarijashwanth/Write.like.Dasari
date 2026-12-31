import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GeneratorForm } from "@/components/GeneratorForm";
import { HashtagGenerator } from "@/components/HashtagGenerator";
import { GENERATORS, isGeneratorId } from "@/lib/generators";

interface Props { params: Promise<{ tool: string }> }

export function generateStaticParams() {
  return Object.keys(GENERATORS).map((tool) => ({ tool }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool } = await params;
  if (!isGeneratorId(tool)) return {};
  const gen = GENERATORS[tool];
  return { title: gen.title, description: gen.intro };
}

export default async function GeneratePage({ params }: Props) {
  const { tool } = await params;
  if (!isGeneratorId(tool)) notFound();
  if (tool === "hashtags") return <HashtagGenerator />;
  return <GeneratorForm key={tool} generator={GENERATORS[tool]} />;
}
