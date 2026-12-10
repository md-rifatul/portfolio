"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Layers3, Menu, X } from "lucide-react";
import type { Profile } from "@/types/api";
import type { HomepageConfig } from "@/lib/homepageConfig";

export const publicNavItems = [
  { label: "About", href: "/about", hash: "/#about", setting: "showAbout" },
  { label: "Projects", href: "/projects", hash: "/#projects", setting: "showProjects", limit: "maxProjects" },
  { label: "Experience", href: "/experience", hash: "/#experience", setting: "showExperience", limit: "maxExperiences" },
  { label: "Skills", href: "/skills", hash: "/#skills", setting: "showSkills", limit: "maxSkillCategories" },
  { label: "Writing", href: "/blog", hash: "/#writing", setting: "showBlog", limit: "maxBlogPosts" },
] as const;

export default function Navbar({ profile, config }: { profile: Profile | null; config: HomepageConfig }) {
  const pathname = usePathname();
  const [openAtPath, setOpenAtPath] = useState<string | null>(null);
  const mobileOpen = openAtPath === pathname;
  const menuButton = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menu.current?.querySelector<HTMLElement>("a")?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpenAtPath(null); menuButton.current?.focus(); }
      if (event.key === "Tab") {
        const links = menu.current?.querySelectorAll<HTMLElement>("a, button");
        if (!links?.length) return;
        const first = links[0]; const last = links[links.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); menuButton.current?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); menuButton.current?.focus(); }
        else if (document.activeElement === menuButton.current) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => { document.body.style.overflow = previous; document.removeEventListener("keydown", handleKey); };
  }, [mobileOpen]);
  if (pathname.startsWith("/admin")) return null;
  const name = profile?.name?.trim() || "Portfolio";
  const initial = name.charAt(0).toLowerCase();
  const navItems = pathname === "/" ? publicNavItems.filter(item => config[item.setting] && (!("limit" in item) || config[item.limit] > 0)) : publicNavItems;
  const hrefFor = (item: typeof publicNavItems[number]) => pathname === "/" ? item.hash : item.href;
  const contactHref = pathname === "/" && config.showContact ? "/#contact" : "/contact";
  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="site-header">
      <div className="site-wrap site-header-inner">
        <Link className="site-brand" href="/" aria-label={`${name}, home`}><span className="brand-mark" aria-hidden="true">{profile?.name ? <>{initial}.</> : <Layers3 size={18} />}</span><span>{name}<b>.</b></span></Link>
        <nav className="desktop-nav" aria-label="Main navigation">{navItems.map((item) => <Link key={item.href} href={hrefFor(item)} aria-current={pathname === item.href ? "page" : undefined}>{item.label}</Link>)}</nav>
        <div className="nav-actions"><Link className="nav-contact" href={contactHref}>Let’s talk <ArrowUpRight size={14} aria-hidden="true" /></Link><button className="menu-toggle" ref={menuButton} type="button" onClick={() => setOpenAtPath(mobileOpen ? null : pathname)} aria-expanded={mobileOpen} aria-controls="mobile-navigation" aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}>{mobileOpen ? <X size={19} /> : <Menu size={19} />}</button></div>
      </div>
    </header>
    {mobileOpen && <div id="mobile-navigation" className="mobile-navigation" ref={menu} role="dialog" aria-modal="true" aria-label="Navigation menu"><nav>{navItems.map((item) => <Link href={hrefFor(item)} key={item.href} onClick={() => { setOpenAtPath(null); menuButton.current?.focus(); }}>{item.label}<ArrowUpRight size={17} /></Link>)}{[{ label: "Education", href: "/education", hash: "/#education", visible: config.showEducation && config.maxEducations > 0 }, { label: "Achievements", href: "/achievements", hash: "/#achievements", visible: config.showAchievements && config.maxAchievements > 0 }].filter(item => pathname !== "/" || item.visible).map(item => <Link href={pathname === "/" ? item.hash : item.href} key={item.href} onClick={() => { setOpenAtPath(null); menuButton.current?.focus(); }}>{item.label}<ArrowUpRight size={17} /></Link>)}<Link className="nav-contact" href={contactHref} onClick={() => setOpenAtPath(null)}>Have a project in mind? <ArrowUpRight size={17} /></Link></nav></div>}
  </>;
}
