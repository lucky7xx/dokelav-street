import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `npm run dev` only: lets a phone on the home Wi-Fi open the page
  allowedDevOrigins: ["192.168.1.*"],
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
