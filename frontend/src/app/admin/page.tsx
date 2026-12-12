"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Award, BookOpen, Briefcase, Code2, Eye, FolderGit2, GraduationCap, MessageSquare, Plus, RefreshCw, UserRound, PanelTop } from "lucide-react";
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
    const [dashboard, projectResult, profileResult] = await Promise.allSettled([
      portfolioService.getDashboardStats(),
      portfolioService.getAdminProjects(),
      portfolioService.getProfile(),
    ]);
    if (dashboard.status === "fulfilled") setStats(dashboard.value);
    else setError("Couldn’t load the overview. Check your connection and try again.");
    if (projectResult.status === "fulfilled") setProjects(projectResult.value);
    if (profileResult.status === "fulfilled") setProfile(profileResult.value);
    setLoading(false);
  };

  useEffect(() => { void Promise.resolve().then(load); }, []);

  const metrics = [
    { label: "Projects", value: stats?.totalProjects, icon: FolderGit2, href: "/admin/projects", color: "peach" },
    { label: "Articles", value: stats?.totalBlogPosts, icon: BookOpen, href: "/admin/blog", color: "violet" },
    { label: "Skills", value: stats?.totalSkills, icon: Code2, href: "/admin/skills", color: "sage" },
    { label: "Unread messages", value: stats?.unreadMessages, icon: MessageSquare, href: "/admin/messages", color: "blue" },
  ];
  const collections = [
    { label: "Projects", count: stats?.totalProjects, href: "/admin/projects", icon: FolderGit2 },
    { label: "Articles", count: stats?.totalBlogPosts, href: "/admin/blog", icon: BookOpen },
    { label: "Experience", count: stats?.totalExperiences, href: "/admin/experience", icon: Briefcase },
    { label: "Education", count: stats?.totalEducations, href: "/admin/education", icon: GraduationCap },
    { label: "Achievements", count: stats?.totalAchievements, href: "/admin/achievements", icon: Award },
  ];
  const recent = [...projects]
    .sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime())
    .slice(0, 5);
  const profileNeedsSetup = !loading && profile && (!profile.name?.trim() || !profile.shortBio?.trim());

  return (
    <div className="admin-overview">
      <header className="admin-overview-heading">
        <div>
          <p className="admin-eyebrow">PORTFOLIO</p>
          <h1>Overview</h1>
          <p>Content and recent activity at a glance.</p>
        </div>
        <div className="admin-overview-actions">
          <Link href="/" target="_blank" rel="noopener noreferrer" className="admin-button admin-button-light"><Eye size={15} /> Preview site <ArrowUpRight size={14} /></Link>
          <Link href="/admin/projects" className="admin-button admin-button-dark"><Plus size={16} /> Add project</Link>
        </div>
      </header>

      {error && <div role="alert" className="admin-alert admin-alert-error"><span>{error}</span><button type="button" onClick={() => void load()}><RefreshCw size={15} /> Retry</button></div>}

      {profileNeedsSetup && <section className="admin-profile-notice"><span><UserRound size={19} /></span><div><strong>Complete your profile</strong><p>Add your name and short bio before sharing your portfolio.</p></div><Link href="/admin/profile" className="admin-text-link">Edit profile <ArrowRight size={15} /></Link></section>}

      <section className="admin-overview-metrics" aria-label="Portfolio totals">
        {metrics.map(({ label, value, icon: Icon, href, color }) => (
          <Link href={href} className="admin-overview-metric" key={href}>
            <span className={"admin-overview-metric-icon " + color}><Icon size={19} strokeWidth={1.8} /></span>
            <span className="admin-overview-metric-value">{loading ? "—" : value ?? "—"}</span>
            <span className="admin-overview-metric-label">{label}</span>
            <ArrowUpRight className="admin-overview-metric-arrow" size={16} />
          </Link>
        ))}
      </section>

      <div className="admin-overview-grid">
        <section className="admin-panel admin-overview-panel">
          <div className="admin-panel-heading"><div><h2>Content</h2><p>Manage the sections in your portfolio.</p></div><span className="admin-panel-kicker">{collections.length} SECTIONS</span></div>
          <div className="admin-overview-collections">
            {collections.map(({ label, count, href, icon: Icon }) => (
              <Link href={href} key={href} className="admin-overview-collection"><span className="admin-overview-collection-icon"><Icon size={17} /></span><span>{label}</span><strong>{loading ? "—" : count ?? "—"}</strong><ArrowUpRight size={15} /></Link>
            ))}
          </div>
        </section>

        <section className="admin-panel admin-overview-panel">
          <div className="admin-panel-heading"><div><h2>Shortcuts</h2><p>Go directly to common tasks.</p></div></div>
          <div className="admin-overview-shortcuts">
            <Link href="/admin/homepage"><span><PanelTop size={17} /></span><div><strong>Edit homepage</strong><small>Choose what visitors see</small></div><ArrowUpRight size={15} /></Link>
            <Link href="/admin/profile"><span><UserRound size={17} /></span><div><strong>Update profile</strong><small>Contact details and biography</small></div><ArrowUpRight size={15} /></Link>
            <Link href="/admin/messages"><span><MessageSquare size={17} /></span><div><strong>Open inbox</strong><small>{loading ? "—" : stats?.unreadMessages ?? 0} unread messages</small></div><ArrowUpRight size={15} /></Link>
          </div>
        </section>
      </div>

      <section className="admin-panel admin-overview-recent">
        <div className="admin-panel-heading"><div><h2>Recently updated</h2><p>Your latest project changes.</p></div><Link href="/admin/projects" className="admin-text-link">All projects <ArrowRight size={15} /></Link></div>
        <div className="admin-table-scroll">
          <table className="admin-recent-table"><thead><tr><th>PROJECT</th><th>TECHNOLOGIES</th><th>STATUS</th><th>UPDATED</th><th aria-label="Open project" /></tr></thead>
            <tbody>{recent.map(project => <tr key={project.id}>
              <td><Link href="/admin/projects"><span className="admin-project-initial">{project.title.charAt(0)}</span>{project.title}</Link></td>
              <td><div className="admin-tech-pills">{project.technologies.slice(0, 2).map(tech => <span key={tech}>{tech}</span>)}{project.technologies.length > 2 && <span>+{project.technologies.length - 2}</span>}</div></td>
              <td><span className={"admin-status-pill " + (project.isPublished ? "published" : "draft")}><i />{project.isPublished ? "Published" : "Draft"}</span></td>
              <td>{new Date(project.updatedAt || project.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>
              <td><Link href="/admin/projects" aria-label={"Manage " + project.title}><ArrowUpRight size={16} /></Link></td>
            </tr>)}</tbody>
          </table>
          {!recent.length && <div className="admin-empty-small">{loading ? "Loading projects…" : "No projects yet."}</div>}
        </div>
      </section>
    </div>
  );
}
