import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone build: bundles a minimal server + only the deps actually used,
  // so the Docker runtime stage doesn't need node_modules or the source tree.
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
