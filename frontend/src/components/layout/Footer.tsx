"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Layers3 } from "lucide-react";
import type { Profile } from "@/types/api";
import type { HomepageConfig } from "@/lib/homepageConfig";

export default function Footer({ profile, config }: { profile: Profile | null; config: HomepageConfig }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  const name = profile?.name?.trim() || "Portfolio";
  const initial = name.charAt(0).toLowerCase();
  const links = [
    { label: "About", href: "/about", visible: config.showAbout },
    { label: "Projects", href: "/projects", visible: config.showProjects && config.maxProjects > 0 },
    { label: "Education", href: "/education", visible: config.showEducation && config.maxEducations > 0 },
    { label: "Achievements", href: "/achievements", visible: config.showAchievements && config.maxAchievements > 0 },
    { label: "Writing", href: "/blog", visible: config.showBlog && config.maxBlogPosts > 0 },
    { label: "Contact", href: "/contact", visible: config.showContact },
  ].filter(item => pathname !== "/" || item.visible);
  return <footer className="site-footer"><div className="site-wrap">
    <div className="footer-top"><div className="footer-intro"><Link className="site-brand" href="/"><span className="brand-mark" aria-hidden="true">{profile?.name ? <>{initial}.</> : <Layers3 size={18} />}</span><span>{name}<b>.</b></span></Link>{profile?.shortBio && <p>{profile.shortBio}</p>}{profile?.location && <p>{profile.location}</p>}</div><nav className="footer-links" aria-label="Footer navigation">{links.map((item) => <Link href={item.href} key={item.href}>{item.label}</Link>)}{profile?.githubUrl && <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer">GitHub ↗</a>}{profile?.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>}</nav></div>
    <div className="footer-bottom"><span>{profile?.name ? `© ${new Date().getFullYear()} ${name}. All rights reserved.` : ""}</span><Link href="/admin/login">Manage portfolio <ArrowUpRight size={12} aria-hidden="true" /></Link><a href="#main-content">Back to top ↑</a></div>
  </div></footer>;
}
