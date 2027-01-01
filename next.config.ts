import type { NextConfig } from "next";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The address of the game changes when any of its files changes: /g/<version>/index.html.
// So browsers may keep the files for a year, and a new release is still seen at once.
function gameVersion() {
  const hash = createHash("sha256"), dir = join(process.cwd(), "public/game");
  for (const file of readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name)).sort())
    hash.update(file.slice(dir.length)).update(readFileSync(file));
  return hash.digest("hex").slice(0, 10);
}
const release = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  // `npm run dev` only: lets a phone on the home Wi-Fi open the page
  allowedDevOrigins: ["192.168.1.*"],
  poweredByHeader: false,
  env: { NEXT_PUBLIC_GAME: release ? `/g/${gameVersion()}/index.html` : "/game/index.html" },
  async rewrites() {
    return [{ source: "/g/:version/:path*", destination: "/game/:path*" }];
  },
  async headers() {
    return [
      { source: "/g/:version/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/:path*", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "X-Frame-Options", value: "SAMEORIGIN" }, { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }] },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
