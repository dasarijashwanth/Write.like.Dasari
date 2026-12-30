import type { Metadata } from "next";
import { ImageSizeChecker } from "@/components/tools/ImageSizeChecker";
export const metadata: Metadata = { title: "Image size checker", description: "Drop an image privately in your browser or enter dimensions to verify LinkedIn aspect ratio and resolution specs." };
export default function Page() { return <ImageSizeChecker />; }
