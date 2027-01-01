import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dokelav street in 3D",
    short_name: "Dokelav",
    description: "A village in Gujarat that you can walk through.",
    start_url: "/",
    display: "fullscreen",
    background_color: "#4d1713",
    theme_color: "#1d130e",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
