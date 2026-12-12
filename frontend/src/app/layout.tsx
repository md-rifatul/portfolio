import type { Metadata } from "next";
import { cache, Suspense } from "react";
import "./globals.css";
import "./redesign.css";
import "./public-pages.css";
import "./collection-pages.css";
import "./writing-page.css";
import "./article-detail.css";
import Navbar, { NavigationLoading } from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DynamicFavicon from "@/components/DynamicFavicon";
import PortfolioEffects from "@/components/PortfolioEffects";
import { getPublicHomepageConfig, getPublicHomepageVisibility, getPublicProfile } from "@/lib/public-data";
import { resolveMediaUrl } from "@/lib/api-client";

export async function generateMetadata(): Promise<Metadata> {
  const [profile, config] = await Promise.all([getPublicProfile(), getPublicHomepageConfig()]);
  const name = profile?.name?.trim() || "Portfolio";
  const title = [name, profile?.title?.trim()].filter(Boolean).join(" — ");
  const description = profile?.shortBio?.trim() || undefined;
  const image = profile?.profileImageUrl ? resolveMediaUrl(profile.profileImageUrl) : undefined;
  const icon = config.customFaviconUrl ? resolveMediaUrl(config.customFaviconUrl) : image;
  let siteUrl: URL;
  try { siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL || profile?.websiteUrl || "http://localhost:3000"); }
  catch { siteUrl = new URL("http://localhost:3000"); }
  return {
    metadataBase: siteUrl, title: { default: title, template: `%s | ${name}` }, description,
    authors: profile?.name ? [{ name }] : undefined,
    openGraph: { type: "website", siteName: name, title, description, ...(image ? { images: [{ url: image, alt: name }] } : {}) },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, ...(image ? { images: [image] } : {}) },
    ...(icon ? { icons: { icon, apple: icon } } : {}),
  };
}

const getLayoutData = cache(async () => {
  const [profile, config] = await Promise.all([getPublicProfile(), getPublicHomepageConfig()]);
  const navigationConfig = await getPublicHomepageVisibility(config, profile);
  return { profile, config, navigationConfig };
});

async function PublicNavigation() {
  const { profile, config, navigationConfig } = await getLayoutData();
  return <><DynamicFavicon profile={profile} initialConfig={config} /><Navbar profile={profile} config={navigationConfig} /></>;
}

async function PublicFooter() {
  const { profile, navigationConfig } = await getLayoutData();
  return <Footer profile={profile} config={navigationConfig} />;
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth"><body className="min-h-screen flex flex-col antialiased">
    <PortfolioEffects />
    <Suspense fallback={<NavigationLoading />}><PublicNavigation /></Suspense>
    <main id="main-content" className="flex-1 min-w-0">{children}</main>
    <Suspense fallback={null}><PublicFooter /></Suspense>
  </body></html>;
}
