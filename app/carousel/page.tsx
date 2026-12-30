import type { Metadata } from "next";
import { Carousel } from "@/components/Carousel";

export const metadata: Metadata = {
  title: "Carousel maker",
  description: "Create editable 1080 by 1350 LinkedIn carousel slides and export a crisp 4:5 PDF directly in your browser.",
};

export default function CarouselPage() {
  return <Carousel />;
}
