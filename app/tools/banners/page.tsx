import type { Metadata } from "next";
import { BannerLibrary } from "@/components/tools/BannerLibrary";
export const metadata: Metadata = { title: "Background banner library" };
export default function Page() { return <BannerLibrary />; }
