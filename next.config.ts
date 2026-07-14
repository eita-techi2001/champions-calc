import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tree-shake heavy packages more aggressively in client bundles
  experimental: {
    optimizePackageImports: ['@smogon/calc'],
  },
};

export default nextConfig;
