import type { MetadataRoute } from "next";
import { GENERATORS } from "@/lib/generators";
import { ALL_TOOLS } from "@/lib/tools";

export const dynamic = "force-static";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://writelikedasari.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    "/",
    "/tools",
    "/studio",
    "/carousel",
    "/counter",
    "/pricing",
    "/privacy",
    "/terms",
  ];

  const generatorPaths = Object.keys(GENERATORS).map((id) => `/generate/${id}`);
  const toolPaths = ALL_TOOLS.map((tool) => tool.href);
  const all = Array.from(new Set([...staticPaths, ...generatorPaths, ...toolPaths])).filter(
    (path) => path !== "/video",
  );

  return all.map((path) => ({
    url: `${BASE_URL}${path}`,
    changeFrequency: path === "/" || path === "/tools" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path === "/tools" || path === "/studio" ? 0.9 : 0.7,
  }));
}
