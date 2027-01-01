import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // Only needed when the site lives in a sub-folder, e.g. "/portfolio" on GitHub Pages.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
};

export default nextConfig;
