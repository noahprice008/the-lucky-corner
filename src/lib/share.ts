/** Public home URL used when the current page is private or personal. */
export const SHARE_HOME = "https://luckycorner.elevex.digital/";

const PRIVATE_PATH = /^\/(?:login|account|checkout|confirmation|history|owner|staff|cart)(?:\/|$)/i;

const STRIP_PARAMS = new Set([
  "fbclid",
  "gclid",
  "gbraid",
  "wbraid",
  "msclkid",
  "dclid",
  "mc_cid",
  "mc_eid",
  "igshid",
  "igsh",
  "si",
  "ref",
  "ref_src",
  "ref_url",
  "_ga",
  "_gl",
  "yclid",
  "twclid",
  "li_fat_id",
  "vero_id",
  "wickedid",
  "token",
  "access_token",
  "id_token",
  "refresh_token",
  "code",
  "session",
  "sid",
  "auth",
  "email",
  "phone",
  "name",
  "role",
  "otp",
  "pin",
]);

export function isPrivateSharePath(pathname: string): boolean {
  return PRIVATE_PATH.test(pathname);
}

function homeFor(origin: string): string {
  try {
    return `${new URL(origin).origin}/`;
  } catch {
    return SHARE_HOME;
  }
}

/** Clean public URL: drop tracking, tokens, and personal query values. */
export function cleanShareUrl(raw: string, origin = "https://luckycorner.elevex.digital"): string {
  let url: URL;
  try {
    url = new URL(raw, origin);
  } catch {
    return SHARE_HOME;
  }
  if (isPrivateSharePath(url.pathname)) return homeFor(url.origin);

  const keep = new URLSearchParams();
  url.searchParams.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (lower.startsWith("utm_")) return;
    if (STRIP_PARAMS.has(lower)) return;
    if (/token|secret|password|email|phone|session/i.test(lower)) return;
    keep.append(key, value);
  });

  const path = url.pathname === "" ? "/" : url.pathname;
  const query = keep.toString();
  const hash = url.hash && !/token|email|phone/i.test(url.hash) ? url.hash : "";
  return `${url.origin}${path}${query ? `?${query}` : ""}${hash}`;
}

export function sharePayload(input: { href: string; title: string; description: string }) {
  const url = cleanShareUrl(input.href);
  return {
    url,
    title: input.title,
    text: input.description,
  };
}

export function shareTargets(url: string, title: string, text: string) {
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);
  const encodedText = encodeURIComponent(`${title} ${url}`);
  return {
    whatsapp: `https://wa.me/?text=${encodedText}`,
    email: `mailto:?subject=${encodedTitle}&body=${encodeURIComponent(`${text}\n\n${url}`)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    x: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
  };
}

export function prefersNativeShare(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  if (typeof navigator.share !== "function") return false;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const phone = window.matchMedia("(max-width: 760px)").matches;
  return coarse || phone;
}
