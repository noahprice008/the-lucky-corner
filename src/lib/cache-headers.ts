const WEEK = "public, max-age=604800";
const IMMUTABLE = "public, max-age=31536000, immutable";

const STATIC_FILE = /\.(?:png|jpe?g|webp|gif|svg|ico|woff2?|webmanifest)$/i;

/** HTML stays uncached so deploys show at once. Images, icons, and hashed assets cache longer. */
export function cacheControlFor(pathname: string, contentType: string): string | null {
  if (contentType.includes("text/html")) return "no-cache";
  if (pathname.startsWith("/assets/")) return IMMUTABLE;
  if (
    pathname.startsWith("/images/") ||
    pathname.startsWith("/logo") ||
    pathname === "/og-image.jpg" ||
    pathname === "/favicon.png" ||
    pathname === "/icon-192.png" ||
    pathname === "/icon-512.png" ||
    pathname === "/manifest.webmanifest" ||
    STATIC_FILE.test(pathname)
  ) {
    return WEEK;
  }
  return null;
}

export function withCacheHeaders(request: Request, response: Response): Response {
  if (request.method !== "GET" && request.method !== "HEAD") return response;
  const headers = new Headers(response.headers);
  if (headers.has("cache-control")) {
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }
  const pathname = new URL(request.url).pathname;
  const value = cacheControlFor(pathname, headers.get("content-type") ?? "");
  if (!value) return response;
  headers.set("cache-control", value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
