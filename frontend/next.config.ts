import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // GitHub Pages can serve a static export; normal deployments keep the Node server.
  output: process.env.GITHUB_PAGES === "true" ? "export" : "standalone",
  ...(process.env.GITHUB_PAGES === "true" ? { basePath: "/akesha-real-estate-platform", trailingSlash: true } : {}),
  experimental: {
    agentUpgrade: "security",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ik.imagekit.io",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
