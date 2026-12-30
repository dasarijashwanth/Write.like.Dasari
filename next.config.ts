import type { NextConfig } from "next";

const isPages = process.env.GITHUB_PAGES === "true";
const repoName = "Write.like.Dasari";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  ...(isPages
    ? {
        output: "export",
        basePath: `/${repoName}`,
        trailingSlash: true,
      }
    : {}),
};

export default nextConfig;
