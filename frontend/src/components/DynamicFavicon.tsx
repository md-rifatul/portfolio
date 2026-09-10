"use client";

import { useEffect } from "react";
import { resolveMediaUrl } from "@/lib/api-client";
import { portfolioService } from "@/services/portfolioService";
import { getHomepageConfig } from "@/lib/homepageConfig";

export default function DynamicFavicon() {
  useEffect(() => {
    const updateFavicon = async () => {
      try {
        const config = getHomepageConfig();
        let targetUrl = config.customFaviconUrl;

        // If no custom dedicated favicon is set, fallback to profile picture
        if (!targetUrl) {
          const profile = await portfolioService.getProfile().catch(() => null);
          if (profile?.profileImageUrl) {
            targetUrl = profile.profileImageUrl;
          }
        }

        if (targetUrl) {
          const resolved = resolveMediaUrl(targetUrl);

          // Update standard icon
          let link: HTMLLinkElement | null = document.querySelector("link[rel*='icon']");
          if (!link) {
            link = document.createElement("link");
            link.rel = "shortcut icon";
            document.head.appendChild(link);
          }
          link.href = resolved;
          link.type = resolved.endsWith(".svg") ? "image/svg+xml" : "image/x-icon";

          // Update Apple Touch Icon
          let appleLink: HTMLLinkElement | null = document.querySelector("link[rel='apple-touch-icon']");
          if (!appleLink) {
            appleLink = document.createElement("link");
            appleLink.rel = "apple-touch-icon";
            document.head.appendChild(appleLink);
          }
          appleLink.href = resolved;
        }
      } catch (err) {
        console.error("Failed to dynamically update browser favicon", err);
      }
    };

    updateFavicon();

    window.addEventListener("portfolio_homepage_config_changed", updateFavicon);
    window.addEventListener("storage", updateFavicon);

    return () => {
      window.removeEventListener("portfolio_homepage_config_changed", updateFavicon);
      window.removeEventListener("storage", updateFavicon);
    };
  }, []);

  return null;
}
