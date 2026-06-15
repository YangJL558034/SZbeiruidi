import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.0.208"],
  experimental: {
    serverActions: {
      bodySizeLimit: "120mb",
    },
  },
  reactStrictMode: true,
};

export default nextConfig;
