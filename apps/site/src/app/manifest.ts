import type { MetadataRoute } from "next";
import { APP } from "@app/core";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP.name,
    short_name: APP.name,
    description: APP.line,
    start_url: "/app",
    scope: "/",
    display: "standalone",
    background_color: "#0d3236",
    theme_color: "#0d3236",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
