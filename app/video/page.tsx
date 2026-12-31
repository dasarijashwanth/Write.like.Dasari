import type { Metadata } from "next";
import { VideoTool } from "@/components/VideoTool";

export const metadata: Metadata = {
  title: "Download LinkedIn Videos for Free",
  description: "Download public LinkedIn videos as MP4 for free when you have rights to save them, or grab PNG cover frames from your own video files locally.",
};

export default function VideoPage() {
  return <VideoTool />;
}
