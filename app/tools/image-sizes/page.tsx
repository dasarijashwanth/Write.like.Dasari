import type { Metadata } from "next";
import { ImageSizeChecker } from "@/components/tools/ImageSizeChecker";
export const metadata: Metadata = { title: "Image size checker" };
export default function Page() { return <ImageSizeChecker />; }
