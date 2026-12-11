"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Layers3, Menu, X } from "lucide-react";
import type { Profile } from "@/types/api";
import type { HomepageConfig } from "@/lib/homepageConfig";

export const publicNavItems = [
  { label: "About", href: "/about", hash: "/#about", setting: "showAbout" },
  { label: "Projects", href: "/projects", hash: "/#projects", setting: "showProjects", limit: "maxProjects" },
  { label: "Experience", href: "/experience", hash: "/#experience", setting: "showExperience", limit: "maxExperiences" },
  { label: "Skills", href: "/skills", hash: "/#skills", setting: "showSkills", limit: "maxSkillCategories" },
  { label: "Writing", href: "/blog", hash: "/#writing", setting: "showBlog", limit: "maxBlogPosts" },
] as const;

export function NavigationLoading() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return <header className="site-header" aria-busy="true" aria-label="Loading navigation">
    <div className="site-wrap site-header-inner" aria-hidden="true">
      <span className="h-8 w-40 rounded-lg bg-stone-200/60" />
      <span className="ml-auto h-9 w-24 rounded-lg bg-stone-200/60" />
    </div>
  </header>;
}

export default function Navbar({ profile, config }: { profile: Profile | null; config: HomepageConfig }) {
  const pathname = usePathname();
  const [openAtPath, setOpenAtPath] = useState<string | null>(null);
  const mobileOpen = openAtPath === pathname;
  const menuButton = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = menu.current;
    if (!mobileOpen || !dialog) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // A modal dialog keeps focus inside the drawer and makes the page behind it inert.
    dialog.showModal();
    const desktop = window.matchMedia("(min-width: 901px)");
    const closeOnDesktop = () => { if (desktop.matches) setOpenAtPath(null); };
    desktop.addEventListener("change", closeOnDesktop);
    closeOnDesktop();
    return () => {
      document.body.style.overflow = previous;
      desktop.removeEventListener("change", closeOnDesktop);
      dialog.close();
    };
  }, [mobileOpen]);
  if (pathname.startsWith("/admin")) return null;
  const name = profile?.name?.trim() || "Portfolio";
  const initial = name.charAt(0).toLowerCase();
  const navItems = pathname === "/" ? publicNavItems.filter(item => config[item.setting] && (!("limit" in item) || config[item.limit] > 0)) : publicNavItems;
  const hrefFor = (item: typeof publicNavItems[number]) => pathname === "/" ? item.hash : item.href;
  const contactHref = pathname === "/" && config.showContact ? "/#contact" : "/contact";
  const mobileItems = [
    ...navItems,
    ...[
      { label: "Education", href: "/education", hash: "/#education", visible: config.showEducation && config.maxEducations > 0 },
      { label: "Achievements", href: "/achievements", hash: "/#achievements", visible: config.showAchievements && config.maxAchievements > 0 },
    ].filter(item => pathname !== "/" || item.visible),
  ];
  const closeMenu = () => setOpenAtPath(null);
  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="site-header">
      <div className="site-wrap site-header-inner">
        <Link className="site-brand" href="/" aria-label={`${name}, home`}><span className="brand-mark" aria-hidden="true">{profile?.name ? <>{initial}.</> : <Layers3 size={18} />}</span><span>{name}<b>.</b></span></Link>
        <nav className="desktop-nav" aria-label="Main navigation">{navItems.map((item) => <Link key={item.href} href={hrefFor(item)} aria-current={pathname === item.href ? "page" : undefined}>{item.label}</Link>)}</nav>
        <div className="nav-actions"><Link className="nav-contact" href={contactHref}>Let’s talk <ArrowUpRight size={14} aria-hidden="true" /></Link><button className="menu-toggle" ref={menuButton} type="button" onClick={() => setOpenAtPath(mobileOpen ? null : pathname)} aria-expanded={mobileOpen} aria-controls="mobile-navigation" aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}>{mobileOpen ? <X size={19} /> : <Menu size={19} />}</button></div>
      </div>
    </header>
    <dialog
      id="mobile-navigation"
      className="mobile-navigation"
      ref={menu}
      aria-labelledby="mobile-menu-title"
      onCancel={closeMenu}
      onKeyDown={event => {
        if (event.key !== "Tab") return;
        const controls = event.currentTarget.querySelectorAll<HTMLElement>("a[href], button");
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeMenu();
      }}
    >
      <div className="mobile-menu-header">
        <span className="mobile-menu-eyebrow"><span aria-hidden="true" />Portfolio / Menu</span>
        <button className="mobile-menu-close" type="button" aria-label="Close navigation menu" onClick={closeMenu}><X size={20} aria-hidden="true" /></button>
      </div>
      <div className="mobile-menu-body">
        <div className="mobile-menu-intro">
          <h2 id="mobile-menu-title">Explore<span>.</span></h2>
          <p>A closer look at my work.</p>
        </div>
        <nav aria-label="Mobile navigation">
          {mobileItems.map((item, index) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return <Link
              href={pathname === "/" ? item.hash : item.href}
              key={item.href}
              aria-current={active ? "page" : undefined}
              onClick={closeMenu}
            >
              <span className="mobile-menu-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <span className="mobile-menu-label">{item.label}</span>
              <span className="mobile-menu-arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>
            </Link>;
          })}
        </nav>
      </div>
      <div className="mobile-menu-footer">
        <div className="mobile-menu-identity"><span className="brand-mark" aria-hidden="true">{profile?.name ? <>{initial}.</> : <Layers3 size={18} />}</span><div><strong>{name}</strong>{profile?.title && <span>{profile.title}</span>}</div></div>
        <Link className="mobile-menu-contact" href={contactHref} onClick={closeMenu}><span>Let’s talk about your project</span><ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
    </dialog>
  </>;
}
