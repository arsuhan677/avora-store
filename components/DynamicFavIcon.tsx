"use client";
import { useStoreSettings } from "@/hooks/useStoreSettings";
import { useEffect } from "react";

export function DynamicFavicon() {
  const { data: storeSettings } = useStoreSettings();

  useEffect(() => {
    const faviconUrl = storeSettings?.store_favicon?.trim() || "/favicon.ico";

    const syncFaviconLinks = () => {
      let links = Array.from(
        document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]'),
      );

      if (links.length === 0) {
        const link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
        links = [link];
      }

      for (const link of links) {
        if (link.getAttribute("href") !== faviconUrl) {
          link.href = faviconUrl;
        }
        link.removeAttribute("type");
        link.removeAttribute("sizes");
      }
    };

    syncFaviconLinks();

    const observer = new MutationObserver(syncFaviconLinks);
    observer.observe(document.head, {
      attributes: true,
      attributeFilter: ["href", "rel"],
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, [storeSettings?.store_favicon]);

  return null;
}
