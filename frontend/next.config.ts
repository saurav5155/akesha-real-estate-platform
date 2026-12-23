import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // GitHub Pages only serves files, so the whole site is built to `out/`.
  output: "export",
  // Set when the site lives under a folder, such as /akesha-real-estate-platform on github.io.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  // Writes property/index.html rather than property.html, which GitHub Pages serves without ambiguity.
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: {
    agentUpgrade: "security",
  },
};

export default nextConfig;
