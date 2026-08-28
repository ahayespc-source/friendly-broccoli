import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pdf-parse (pdfjs-dist) loads a worker script via a relative path at
  // runtime — bundling it breaks that lookup, so require it natively instead.
  serverExternalPackages: ["pdf-parse"],
};

export default nextConfig;
