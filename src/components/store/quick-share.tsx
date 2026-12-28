import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { Check, Copy, Link2, Mail, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { prefersNativeShare, sharePayload, shareTargets } from "@/lib/share";
import { useStore } from "./context";

function pageShare() {
  const title = document.title || "פינת המזל";
  const description =
    document.querySelector('meta[name="description"]')?.getAttribute("content") ||
    document.querySelector('meta[property="og:description"]')?.getAttribute("content") ||
    title;
  return sharePayload({ href: window.location.href, title, description });
}

async function copyLink(url: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    try {
      const field = document.createElement("textarea");
      field.value = url;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.left = "-9999px";
      document.body.appendChild(field);
      field.select();
      const ok = document.execCommand("copy");
      field.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function QuickShare() {
  const { t } = useStore();
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const copiedTimer = useRef<number>(0);
  const menuId = useId();

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const markCopied = () => {
    setCopied(true);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(false), 1800);
  };

  const nativeShare = async () => {
    const payload = pageShare();
    if (navigator.share) {
      try {
        await navigator.share({ title: payload.title, text: payload.text, url: payload.url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    if (await copyLink(payload.url)) markCopied();
  };

  const onTriggerClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (prefersNativeShare()) {
      event.preventDefault();
      void nativeShare();
    }
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (prefersNativeShare()) return;
        setOpen(next);
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="header-share"
          data-quick-share=""
          aria-label={copied ? t("linkCopied") : t("share")}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={onTriggerClick}
        >
          {copied ? <Check /> : <Share2 />}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        id={menuId}
        align="end"
        sideOffset={8}
        className="share-menu w-52 p-1"
        role="menu"
        aria-label={t("shareMenu")}
        onOpenAutoFocus={(event) => {
          const first = (event.currentTarget as HTMLElement).querySelector<HTMLElement>(
            "[role='menuitem']",
          );
          if (first) {
            event.preventDefault();
            first.focus();
          }
        }}
      >
        <button
          type="button"
          role="menuitem"
          className="share-item"
          onClick={async () => {
            const payload = pageShare();
            if (await copyLink(payload.url)) markCopied();
          }}
        >
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? t("linkCopied") : t("copyLink")}
        </button>
        <ShareAnchor hrefKey="whatsapp" label={t("shareWhatsApp")} />
        <ShareAnchor hrefKey="email" label={t("shareEmail")} />
        <ShareAnchor hrefKey="facebook" label={t("shareFacebook")} />
        <ShareAnchor hrefKey="x" label={t("shareX")} />
        <ShareAnchor hrefKey="linkedin" label={t("shareLinkedIn")} />
      </PopoverContent>
    </Popover>
  );
}

function ShareAnchor({
  hrefKey,
  label,
}: {
  hrefKey: keyof ReturnType<typeof shareTargets>;
  label: string;
}) {
  const [href, setHref] = useState("#");
  useEffect(() => {
    const payload = pageShare();
    setHref(shareTargets(payload.url, payload.title, payload.text)[hrefKey]);
  }, [hrefKey]);
  const external = hrefKey !== "email";
  return (
    <a
      role="menuitem"
      className="share-item"
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {hrefKey === "email" ? <Mail aria-hidden="true" /> : <Link2 aria-hidden="true" />}
      {label}
    </a>
  );
}
