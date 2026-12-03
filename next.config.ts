import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // The project root is this folder. Pointing these at the parent (d:\WORK) made the dev
  // server resolve CSS imports from there, where `tailwindcss` can't be found, so CSS
  // changes stopped compiling and stale styles were served.
  outputFileTracingRoot: path.join(__dirname),
  turbopack: { root: path.join(__dirname) },
  images: {
    unoptimized: false, // Enable optimization
    formats: ['image/avif', 'image/webp'], // Modern formats
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
    ],
  },
};

export default nextConfig;
