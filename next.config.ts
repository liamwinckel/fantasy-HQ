import type { NextConfig } from "next";
import fs from "node:fs";

// Build id: open copies of the app compare it with public/version.json and reload when a newer build is live.
const build = process.env.GITHUB_SHA?.slice(0, 12) ?? String(Date.now());
fs.writeFileSync("public/version.json", JSON.stringify({ build }));

// Static web app: built to plain files and hosted on GitHub Pages under /fantasy-hq.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BUILD: build },
};

export default nextConfig;
