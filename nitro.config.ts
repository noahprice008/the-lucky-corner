import { defineNitroConfig } from "nitro/config";

const WEEK = { headers: { "cache-control": "public, max-age=604800" } };

// Public files in /public are served by Nitro before the SSR wrapper, so cache
// headers for logos, photos, icons, and the share picture live here.
// Do not enable compressPublicAssets: Caddy already compresses at the edge.
export default defineNitroConfig({
  routeRules: {
    "/images/**": WEEK,
    "/logo.png": WEEK,
    "/logo.webp": WEEK,
    "/logo-160.webp": WEEK,
    "/logo-320.webp": WEEK,
    "/og-image.jpg": WEEK,
    "/favicon.png": WEEK,
    "/icon-192.png": WEEK,
    "/icon-512.png": WEEK,
    "/manifest.webmanifest": WEEK,
  },
});
