import type { Metadata } from "next";
import { VideoTool } from "@/components/VideoTool";

export const metadata: Metadata = {
  title: "Video tool",
  description: "Check public LinkedIn video metadata for clips you have rights to, or grab PNG cover frames from your own video files locally.",
};

export default function VideoPage() {
  return <VideoTool />;
}
