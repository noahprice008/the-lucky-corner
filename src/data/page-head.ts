import { copy, type CopyKey } from "./translations";
import { OG_IMAGE_URL, SITE_URL } from "@/lib/brand";

const PATHS: Partial<Record<CopyKey, string>> = {
  home: "/",
  shop: "/shop",
  notices: "/notices",
  account: "/account",
  cart: "/cart",
  promotions: "/promotions",
  info: "/info",
  support: "/support",
  history: "/history",
  login: "/login",
  entry: "/entry",
  cellar: "/cellar",
  owner: "/owner",
  staff: "/staff",
  checkout: "/checkout",
  confirmation: "/confirmation",
  product: "/product",
};

export function pageHead(key: CopyKey) {
  const title = key === "home" ? "פינת המזל" : `${copy[key][0]} · פינת המזל`;
  const description = `${copy[key][1]} at The Lucky Corner, Or Akiva. Bilingual neighborhood store demo, self-pickup only.`;
  const path = PATHS[key] ?? "/";
  const url = `${SITE_URL}${path === "/" ? "/" : path}`;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { property: "og:image", content: OG_IMAGE_URL },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: title },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: OG_IMAGE_URL },
      { name: "twitter:image:alt", content: title },
    ],
  };
}
