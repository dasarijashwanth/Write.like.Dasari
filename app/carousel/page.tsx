import type { Metadata } from "next";
import { Carousel } from "@/components/Carousel";

export const metadata: Metadata = { title: "Carousel maker" };

export default function CarouselPage() {
  return <Carousel />;
}
