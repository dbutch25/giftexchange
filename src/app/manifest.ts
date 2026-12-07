import type { MetadataRoute } from "next";

/** Makes the app installable ("Add to Home Screen") on phones. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Gift Exchange",
    short_name: "Gift Exchange",
    description: "Draw names for your Secret Santa gift exchange.",
    start_url: "/exchanges",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0E2419",
    theme_color: "#0E2419",
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
