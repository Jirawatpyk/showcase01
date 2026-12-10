import type { NextConfig } from "next";

// Static export: the whole site is plain HTML/CSS/JS, so it can be hosted anywhere
// (Vercel, Netlify, Cloudflare Pages, S3, shared hosting) with no server to maintain.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    // next/image optimisation needs a server; images in /public are pre-sized instead.
    unoptimized: true,
  },
  // Pin the workspace root to this folder (ignore any stray lockfile higher up the disk).
  turbopack: { root: __dirname },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
