import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(isGithubPages
    ? {
        output: "export",
        trailingSlash: true,
        basePath: "/CivicPulse",
        images: {
          unoptimized: true,
        },
      }
    : {}),
};

export default nextConfig;
