import type { MetadataRoute } from "next";
import { BASE_PATH, withBasePath } from "@/config/base-path";
import { siteConfig } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  const scope = `${BASE_PATH}/`;
  return {
    id: scope,
    name: siteConfig.title.lo,
    short_name: siteConfig.name.lo,
    description: siteConfig.title.en,
    start_url: withBasePath("/"),
    scope,
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: siteConfig.brandColor,
    icons: [
      {
        src: withBasePath("/icon.svg"),
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: withBasePath("/icon-192.png"),
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: withBasePath("/icon-512.png"),
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
