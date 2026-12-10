"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Award, BookOpen, Briefcase, Code2, FolderGit2, GraduationCap, MessageSquare, PanelTop, Plus, RefreshCw, User } from "lucide-react";
import { portfolioService } from "@/services/portfolioService";
import type { DashboardStats, Profile, Project } from "@/types/api";

export default function AdminDashboardOverview() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = async () => {
    setError("");
    const [dashboard, projectResult, profileResult] = await Promise.allSettled([portfolioService.getDashboardStats(), portfolioService.getAdminProjects(), portfolioService.getProfile()]);
    if (dashboard.status === "fulfilled") setStats(dashboard.value);
    else setError("We couldn’t load your content overview. Check your connection and try again.");
    if (projectResult.status === "fulfilled") setProjects(projectResult.value);
    if (profileResult.status === "fulfilled") setProfile(profileResult.value);
    setLoading(false);
  };
  useEffect(() => { void Promise.resolve().then(load); }, []);

  const metrics = [
    { label: "Projects", value: stats?.totalProjects, icon: FolderGit2, href: "/admin/projects", note: "Ideas brought to life", color: "peach" },
    { label: "Journal entries", value: stats?.totalBlogPosts, icon: BookOpen, href: "/admin/blog", note: "Knowledge worth sharing", color: "violet" },
    { label: "Skills", value: stats?.totalSkills, icon: Code2, href: "/admin/skills", note: "Tools of your trade", color: "sage" },
    { label: "Unread messages", value: stats?.unreadMessages, icon: MessageSquare, href: "/admin/messages", note: "Your next conversation", color: "blue" },
  ];
  const collections = [
    { label: "Projects", detail: "Showcase your best work", count: stats?.totalProjects, href: "/admin/projects", icon: FolderGit2 },
    { label: "Experience", detail: "Your professional journey", count: stats?.totalExperiences, href: "/admin/experience", icon: Briefcase },
    { label: "Education", detail: "Where it all started", count: stats?.totalEducations, href: "/admin/education", icon: GraduationCap },
    { label: "Achievements", detail: "Milestones that matter", count: stats?.totalAchievements, href: "/admin/achievements", icon: Award },
    { label: "Journal", detail: "Stories, insights & ideas", count: stats?.totalBlogPosts, href: "/admin/blog", icon: BookOpen },
  ];
  const recent = [...projects].sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime()).slice(0, 4);

  return <div className="admin-overview">
    <div className="admin-page-heading"><div><p className="admin-eyebrow">MAKE IT YOURS</p><h1>A good place to create<span className="admin-orange">.</span></h1><p>Welcome back. Here’s what’s happening with your portfolio.</p></div><Link href="/admin/projects" className="admin-button admin-button-dark"><Plus size={17} /> Add a project</Link></div>
    {error && <div role="alert" className="admin-alert admin-alert-error"><span>{error}</span><button onClick={() => void load()}><RefreshCw size={15} /> Retry</button></div>}
    {!loading && profile && (!profile.name?.trim() || !profile.shortBio?.trim()) && <section className="admin-panel" style={{ padding: 28, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, flexWrap: "wrap" }}><div><p className="admin-eyebrow">START WITH YOUR DETAILS</p><h2 style={{ fontSize: 22, marginBottom: 8 }}>Set up your portfolio.</h2><p style={{ color: "#747772", fontSize: 13, lineHeight: 1.7 }}>Add your name, biography and real photos. Empty fields and collections stay off your homepage.</p></div><Link href="/admin/profile" className="admin-button admin-button-dark"><User size={16} />Complete your profile <ArrowUpRight size={15} /></Link></section>}
    <div className="admin-metrics">{metrics.map(({ label, value, icon: Icon, href, note, color }) => <Link href={href} className="admin-metric" key={href}><div className="admin-metric-top"><span className={`admin-metric-icon ${color}`}><Icon size={20} strokeWidth={1.7} /></span><ArrowUpRight size={16} /></div><strong className={loading ? "admin-metric-loading" : ""}>{loading ? "—" : value ?? "—"}</strong><h2>{label}</h2><p>{note}</p></Link>)}</div>
    <section className="admin-homepage-banner"><div className="admin-banner-copy"><p className="admin-eyebrow">YOUR FIRST IMPRESSION, REIMAGINED</p><h2>Your story. Your homepage.</h2><p>Choose what visitors see. Pick your featured work, fine-tune each section, and make every detail feel like you.</p><Link href="/admin/homepage" className="admin-button admin-button-dark">Customize homepage <ArrowRight size={16} /></Link></div><div className="admin-banner-art" aria-hidden="true"><div className="admin-mini-window"><div className="admin-mini-toolbar"><i /><i /><i /><span>your portfolio</span></div><div className="admin-mini-body"><div className="admin-mini-lines"><b /><b /><b /><em /></div><div className="admin-mini-avatar"><User size={36} strokeWidth={1.3} /></div></div><div className="admin-mini-cards"><i /><i /><i /></div></div><span className="admin-mini-badge"><PanelTop size={15} /> Designed by you</span></div></section>
    <div className="admin-overview-columns"><section className="admin-panel"><div className="admin-panel-heading"><div><h2>Your content</h2><p>The building blocks of your portfolio.</p></div><span className="admin-panel-kicker">COLLECTIONS</span></div><div className="admin-collection-list">{collections.map(({ label, detail, count, href, icon: Icon }) => <Link href={href} key={href} className="admin-collection"><span className="admin-collection-icon"><Icon size={18} strokeWidth={1.7} /></span><div><h3>{label}</h3><p>{detail}</p></div><span className="admin-collection-count">{loading ? "—" : count ?? "—"}</span><ArrowUpRight size={16} /></Link>)}</div></section><section className="admin-panel"><div className="admin-panel-heading"><div><h2>Make it personal</h2><p>A few thoughtful details go a long way.</p></div><User size={19} /></div><div className="admin-action-list"><Link href="/admin/profile"><span className="admin-action-number">01</span><div><h3>Put a face to your work</h3><p>Update your photo, bio, social links and résumé.</p></div><ArrowUpRight size={17} /></Link><Link href="/admin/homepage"><span className="admin-action-number">02</span><div><h3>Curate your best moments</h3><p>Select featured items and control how many appear.</p></div><ArrowUpRight size={17} /></Link><Link href="/admin/messages"><span className="admin-action-number">03</span><div><h3>Start the next conversation</h3><p>Read inquiries and connect with new opportunities.</p></div><ArrowUpRight size={17} /></Link></div><div className="admin-note"><span className="admin-note-symbol">✳</span><p>Great portfolios evolve.<br /><strong>Keep yours a little more you.</strong></p></div></section></div>
    <section className="admin-panel"><div className="admin-panel-heading"><div><h2>Recently updated projects</h2><p>Your latest work, ready for the spotlight.</p></div><Link href="/admin/projects" className="admin-text-link">Manage projects <ArrowRight size={15} /></Link></div><div className="admin-table-scroll"><table className="admin-recent-table"><thead><tr><th>PROJECT</th><th>TECHNOLOGIES</th><th>STATUS</th><th>UPDATED</th><th aria-label="Manage project" /></tr></thead><tbody>{recent.map(project => <tr key={project.id}><td><Link href="/admin/projects"><span className="admin-project-initial">{project.title.charAt(0)}</span>{project.title}</Link></td><td><div className="admin-tech-pills">{project.technologies.slice(0, 2).map(tech => <span key={tech}>{tech}</span>)}{project.technologies.length > 2 && <span>+{project.technologies.length - 2}</span>}</div></td><td><span className={`admin-status-pill ${project.isPublished ? "published" : "draft"}`}><i />{project.isPublished ? "Published" : "Draft"}</span></td><td>{new Date(project.updatedAt || project.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td><td><Link href="/admin/projects" aria-label={`Manage ${project.title}`}><ArrowUpRight size={17} /></Link></td></tr>)}</tbody></table>{!recent.length && <div className="admin-empty-small">{loading ? "Loading your projects…" : "Your next great project starts here. Add a project to get started."}</div>}</div></section>
  </div>;
}
