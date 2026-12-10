"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowUpRight, Award, BookOpen, Briefcase, Code2, FolderGit2, GraduationCap, Layers3, LayoutDashboard, LogOut, Menu, MessageSquare, PanelTop, User, X } from "lucide-react";
import { portfolioService } from "@/services/portfolioService";
import { ApiError } from "@/lib/api-client";
import "./admin.css";

const adminNav = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Homepage editor", href: "/admin/homepage", icon: PanelTop },
  { label: "Profile & identity", href: "/admin/profile", icon: User },
  { label: "Projects", href: "/admin/projects", icon: FolderGit2 },
  { label: "Skills", href: "/admin/skills", icon: Code2 },
  { label: "Experience", href: "/admin/experience", icon: Briefcase },
  { label: "Education", href: "/admin/education", icon: GraduationCap },
  { label: "Achievements", href: "/admin/achievements", icon: Award },
  { label: "Journal", href: "/admin/blog", icon: BookOpen },
  { label: "Inbox", href: "/admin/messages", icon: MessageSquare },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);
  const [accountName, setAccountName] = useState("");
  const [sessionError, setSessionError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  const currentPage = adminNav.find((item) => item.href === pathname)?.label || "Content";

  useEffect(() => {
    if (pathname === "/admin/login") return;
    if (!localStorage.getItem("admin_token")) router.replace("/admin/login");
    else {
      let active = true;
      portfolioService.getCurrentUser().then((account) => { if (active) { setAuthenticated(true); setAccountName(account.fullName?.trim() || ""); } }).catch((error: unknown) => {
        if (!active) return;
        if (error instanceof ApiError && [401, 403, 404].includes(error.status)) {
          localStorage.removeItem("admin_token");
          router.replace("/admin/login");
        } else setSessionError("Your workspace couldn’t connect. Please try again.");
      });
      return () => { active = false; };
    }
  }, [pathname, router]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const previousOverflow = document.body.style.overflow;
    const menuButton = menuRef.current;
    document.body.style.overflow = "hidden";
    const focusable = () => sidebarRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
    focusable()?.[0]?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidebarOpen(false);
      if (event.key !== "Tab") return;
      const elements = focusable();
      if (!elements?.length) return;
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
      menuButton?.focus();
    };
  }, [sidebarOpen]);

  const logout = () => {
    localStorage.removeItem("admin_token");
    setAuthenticated(false);
    setSidebarOpen(false);
    router.replace("/admin/login");
  };

  if (pathname === "/admin/login") return <div className="admin-root">{children}</div>;
  if (!authenticated) return <div className="admin-root admin-session">{sessionError ? <><p role="alert">{sessionError}</p><button className="admin-button admin-button-dark" onClick={() => window.location.reload()}>Try again</button><Link href="/admin/login" className="admin-text-link">Back to sign in</Link></> : <><span className="admin-spinner" /><p>Opening your workspace…</p></>}</div>;

  return (
    <div className="admin-root admin-shell">
      {sidebarOpen && <button className="admin-backdrop" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <aside ref={sidebarRef} id="admin-navigation" className={`admin-sidebar ${sidebarOpen ? "is-open" : ""}`} role={sidebarOpen ? "dialog" : undefined} aria-modal={sidebarOpen || undefined} aria-label="Portfolio management">
        <div className="admin-brand"><Link href="/admin" onClick={() => setSidebarOpen(false)}><span className="admin-brand-mark"><Layers3 size={28} strokeWidth={1.5} /></span><span>Portfolio<span className="admin-brand-sub">YOUR CREATIVE WORKSPACE</span></span></Link><button className="admin-close-menu" onClick={() => setSidebarOpen(false)} aria-label="Close navigation"><X size={20} /></button></div>
        <p className="admin-nav-label">WORKSPACE</p>
        <nav aria-label="Admin navigation">{adminNav.map(({ label, href, icon: Icon }, index) => <div key={href}>{index === 3 && <p className="admin-nav-label admin-nav-label-content">YOUR CONTENT</p>}<Link href={href} onClick={() => setSidebarOpen(false)} aria-current={pathname === href ? "page" : undefined} className={`admin-nav-link ${pathname === href ? "is-active" : ""}`}><Icon size={18} strokeWidth={1.7} /><span>{label}</span>{pathname === href && <span className="admin-active-dot" />}</Link></div>)}</nav>
        <div className="admin-sidebar-bottom"><div className="admin-tip"><span className="admin-tip-dot" /><p>A little update goes a long way.<br /><strong>Keep your portfolio growing.</strong></p></div><Link className="admin-nav-link" href="/" target="_blank" rel="noopener noreferrer"><ArrowUpRight size={18} /><span>View portfolio</span><span className="admin-small-label">↗</span></Link><button onClick={logout} className="admin-nav-link admin-signout"><LogOut size={17} /><span>Sign out</span></button></div>
      </aside>
      <div className="admin-workspace">
        <header className="admin-topbar"><div className="admin-breadcrumb"><button ref={menuRef} className="admin-menu-button" onClick={() => setSidebarOpen(true)} aria-label="Open navigation" aria-expanded={sidebarOpen} aria-controls="admin-navigation"><Menu size={21} /></button><span>Workspace</span><span className="admin-breadcrumb-divider">/</span><strong>{currentPage}</strong></div><div className="admin-topbar-actions"><span className="admin-private"><span />Private workspace</span><Link href="/" target="_blank" rel="noopener noreferrer" className="admin-preview-link">Preview site <ArrowUpRight size={15} /></Link><span className="admin-avatar" aria-label={accountName || "Administrator"}>{accountName ? accountName.split(/\s+/).map(part => part.charAt(0)).slice(0, 2).join("").toUpperCase() : <User size={16} />}</span></div></header>
        <section className="admin-content" aria-label={currentPage}>{children}</section>
        <footer className="admin-workspace-footer"><span>Built with purpose. Managed by you.</span><span>Portfolio CMS <span className="admin-footer-dot">•</span> Your space, your story</span></footer>
      </div>
    </div>
  );
}
