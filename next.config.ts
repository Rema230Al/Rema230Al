import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Fully static site, exported into ./out
  output: "export",
  // static export has no image server: images are pre-compressed WebP, next/image adds sizing + lazy loading
  images: { unoptimized: true },
  // hide the Next.js dev-mode badge (only ever shown by `next dev`)
  devIndicators: false,
  experimental: { inlineCss: true },
};

export default nextConfig;
