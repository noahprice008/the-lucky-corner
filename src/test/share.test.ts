import { describe, expect, it } from "vitest";
import {
  SHARE_HOME,
  cleanShareUrl,
  isPrivateSharePath,
  sharePayload,
  shareTargets,
} from "@/lib/share";
import { cacheControlFor } from "@/lib/cache-headers";
import { OG_IMAGE_URL, SITE_URL } from "@/lib/brand";
import { pageHead } from "@/data/page-head";

describe("quick share URLs", () => {
  it("strips tracking parameters and keeps the public page", () => {
    expect(
      cleanShareUrl(
        "https://luckycorner.elevex.digital/?utm_source=whatsapp&utm_medium=share&fbclid=abc&gclid=xyz",
      ),
    ).toBe("https://luckycorner.elevex.digital/");
    expect(
      cleanShareUrl(
        "https://luckycorner.elevex.digital/shop?category=1&utm_campaign=header&fbclid=abc",
      ),
    ).toBe("https://luckycorner.elevex.digital/shop?category=1");
  });

  it("shares the home page from login, account, cart, and checkout routes", () => {
    expect(isPrivateSharePath("/login")).toBe(true);
    expect(isPrivateSharePath("/account")).toBe(true);
    expect(cleanShareUrl("https://luckycorner.elevex.digital/login?role=owner")).toBe(
      "https://luckycorner.elevex.digital/",
    );
    expect(cleanShareUrl("https://luckycorner.elevex.digital/account?token=secret")).toBe(
      "https://luckycorner.elevex.digital/",
    );
    expect(cleanShareUrl("https://luckycorner.elevex.digital/checkout?email=a@b.c")).toBe(
      "https://luckycorner.elevex.digital/",
    );
    expect(cleanShareUrl("https://luckycorner.elevex.digital/staff")).toBe(
      "https://luckycorner.elevex.digital/",
    );
    expect(SHARE_HOME).toBe("https://luckycorner.elevex.digital/");
  });

  it("uses the existing page title and description", () => {
    const payload = sharePayload({
      href: "https://luckycorner.elevex.digital/?utm_campaign=header",
      title: "פינת המזל",
      description: "קיוסק שכונתי באור עקיבא",
    });
    expect(payload.url).toBe("https://luckycorner.elevex.digital/");
    expect(payload.title).toBe("פינת המזל");
    const targets = shareTargets(payload.url, payload.title, payload.text);
    expect(targets.whatsapp).toMatch(/wa\.me/);
    expect(targets.facebook).toContain(encodeURIComponent(payload.url));
    expect(targets.x).toMatch(/twitter\.com\/intent\/tweet/);
    expect(targets.linkedin).toMatch(/linkedin\.com/);
    expect(targets.email.startsWith("mailto:")).toBe(true);
  });
});

describe("share preview metadata", () => {
  it("exposes a sharp Open Graph image and title", () => {
    const head = pageHead("home");
    const image = head.meta.find((m) => "property" in m && m.property === "og:image");
    const title = head.meta.find((m) => "property" in m && m.property === "og:title");
    expect(title).toMatchObject({ content: "פינת המזל" });
    expect(image).toMatchObject({ content: OG_IMAGE_URL });
    expect(OG_IMAGE_URL).toBe(`${SITE_URL}/og-image.jpg`);
  });
});

describe("cache headers", () => {
  it("keeps HTML fresh and caches images for a week", () => {
    expect(cacheControlFor("/", "text/html; charset=utf-8")).toBe("no-cache");
    expect(cacheControlFor("/logo.webp", "image/webp")).toBe("public, max-age=604800");
    expect(cacheControlFor("/images/store-bg-480.webp", "image/webp")).toBe(
      "public, max-age=604800",
    );
    expect(cacheControlFor("/assets/styles.css", "text/css")).toBe(
      "public, max-age=31536000, immutable",
    );
  });
});
