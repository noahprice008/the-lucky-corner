# Asset sources

Phase 2 visual upgrade did not add third-party stock, fonts, or paid assets.

| Asset | Origin | Licence |
| --- | --- | --- |
| Existing logo, store photo, store background, grocery and cellar illustrations | Already in this repository | The Lucky Corner brand artwork |
| Phone-size pictures (`logo-160.webp`, `logo-320.webp`, `*-480.webp`, `*-780.webp`) | Resized from the existing logo and store images | Same as the source artwork |
| Compressed `logo.webp` / `logo.png` | Re-encoded from the existing logo | Same as the source artwork |
| Share preview picture (`og-image.jpg`) | Cropped from the existing approved store photo | Same as the source artwork |
| Product photos in `public/images/products/` | Downloaded at build from Open Food Facts | CC BY-SA 4.0 |
| Share UI icons | Lucide icons already used by the site | ISC |

No new paid services were added. The crystal X splash was not added to this site.

## Hosting notes

Hashed `/assets/` files already leave the Node server with `cache-control: public, max-age=31536000, immutable`. This branch also sets week-long cache headers for logos, store images, icons, the manifest, and the share picture, and `no-cache` for HTML. HTML compression stays with the host: Caddy already sits in front of the app, and a second gzip in Node would break the page.

After deploy, Caddy in `/docker/n8n-with-ai-assistant-h6yk` should:

- Pass through the app `Cache-Control` headers
- Keep `encode gzip zstd` (or gzip) on for HTML, CSS, JS, SVG, JSON, and the web manifest
- Optionally add long cache for `/images/*`, `/logo*`, `/og-image.jpg`, `/icon-*.png`, and `/favicon.png` if a later proxy layer strips the app headers
