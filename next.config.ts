import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // The project root is this folder. Pointing these at the parent (d:\WORK) made the dev
  // server resolve CSS imports from there, where `tailwindcss` can't be found, so CSS
  // changes stopped compiling and stale styles were served.
  outputFileTracingRoot: path.join(__dirname),
  turbopack: { root: path.join(__dirname) },
  // Optional: build into another folder (e.g. NEXT_DIST_DIR=.next-check) so a local production
  // build doesn't clash with a running `npm run dev`. Unset (as on Netlify) = the default .next.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Keep the server bundle small. The admin routes read and write data/ and public/ by path,
  // so Next traced the whole public folder (app installers, images: 300+ MB) into the server
  // function, past Netlify's 250 MB limit. Nothing here is needed at runtime: public/ is served
  // by the CDN, and the admin routes are disabled in production.
  outputFileTracingExcludes: {
    '*': ['public/**/*', 'data/**/*', '.git/**/*', '.next*/cache/**/*', 'package-lock.json', 'README.md'],
  },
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
