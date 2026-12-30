import type { Metadata } from "next";
import { Studio } from "@/components/Studio";

export const metadata: Metadata = {
  title: "Post studio",
  description: "Format LinkedIn posts with Unicode styles, apply your saved My style signature, preview the mobile fold, keep multiple drafts, and convert posts to carousels.",
};

export default function StudioPage() {
  return <Studio />;
}
