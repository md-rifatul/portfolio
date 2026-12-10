"use client";

import { useEffect } from "react";
import { resolveMediaUrl } from "@/lib/api-client";
import { getHomepageConfig, type HomepageConfig } from "@/lib/homepageConfig";
import type { Profile } from "@/types/api";

export default function DynamicFavicon({ profile, initialConfig }: { profile: Profile | null; initialConfig: HomepageConfig }) {
  useEffect(() => {
    const apply = (config: HomepageConfig) => {
      const url = config.customFaviconUrl || profile?.profileImageUrl;
      const target = url ? resolveMediaUrl(url) : "";
      for (const rel of ["icon", "apple-touch-icon"]) {
        let link = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
        if (!target) { link?.remove(); continue; }
        if (!link) { link = document.createElement("link"); link.rel = rel; document.head.appendChild(link); }
        link.href = target;
        link.removeAttribute("type");
      }
    };
    apply(initialConfig);
    const update = (event: Event) => {
      if (event instanceof StorageEvent && event.key !== "portfolio_homepage_config") return;
      apply(getHomepageConfig());
    };
    window.addEventListener("portfolio_homepage_config_changed", update);
    window.addEventListener("storage", update);
    return () => { window.removeEventListener("portfolio_homepage_config_changed", update); window.removeEventListener("storage", update); };
  }, [profile, initialConfig]);
  return null;
}
