import type { MetadataRoute } from "next";
import { GENERATORS } from "@/lib/generators";
import { ALL_TOOLS } from "@/lib/tools";

export const dynamic = "force-static";

const BASE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://write-like-dasari.vercel.app").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    "/",
    "/tools",
    "/studio",
    "/carousel",
    "/counter",
    "/video",
    "/pricing",
    "/legal",
  ];

  const generatorPaths = Object.keys(GENERATORS).map((id) => `/generate/${id}`);
  const toolPaths = ALL_TOOLS.map((tool) => tool.href);
  const all = Array.from(new Set([...staticPaths, ...generatorPaths, ...toolPaths]));
  const lastModified = new Date();

  return all.map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified,
    changeFrequency: path === "/" || path === "/tools" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path === "/tools" || path === "/studio" || path === "/carousel" ? 0.9 : 0.75,
  }));
}
