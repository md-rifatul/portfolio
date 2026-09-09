"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import { DashboardStats } from "@/types/api";
import {
  FolderGit2,
  Award,
  Briefcase,
  GraduationCap,
  Code2,
  BookOpen,
  MessageSquare,
  Sparkles,
  ArrowRight,
  User,
  ExternalLink,
  Plus,
} from "lucide-react";

export default function AdminDashboardOverview() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    portfolioService
      .getDashboardStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const cards = [
    { title: "Total Projects", count: stats?.totalProjects ?? 0, icon: FolderGit2, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", href: "/admin/projects" },
    { title: "Skill Categories", count: stats?.totalSkills ?? 0, icon: Code2, color: "text-teal-400", bg: "bg-teal-500/10", border: "border-teal-500/20", href: "/admin/skills" },
    { title: "Experience Records", count: stats?.totalExperiences ?? 0, icon: Briefcase, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20", href: "/admin/experience" },
    { title: "Education History", count: stats?.totalEducations ?? 0, icon: GraduationCap, color: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/20", href: "/admin/education" },
    { title: "Honors & Awards", count: stats?.totalAchievements ?? 0, icon: Award, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", href: "/admin/achievements" },
    { title: "Published Articles", count: stats?.totalBlogPosts ?? 0, icon: BookOpen, color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20", href: "/admin/blog" },
    { title: "Unread Messages", count: stats?.unreadMessages ?? 0, icon: MessageSquare, color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20", href: "/admin/messages", highlight: (stats?.unreadMessages ?? 0) > 0 },
  ];

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1.5">
            <Sparkles className="h-3.5 w-3.5" /> CMS Overview
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Admin Dashboard</h1>
          <p className="text-xs text-slate-400 mt-1">Live metrics and content overview across the portfolio application.</p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition shadow-md shadow-emerald-500/20"
          >
            <Plus className="h-4 w-4" /> Add Project
          </Link>
          <Link
            href="/admin/profile"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            <User className="h-3.5 w-3.5 text-emerald-400" /> Edit Profile
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-6 space-y-3">
              <div className="h-4 w-28 rounded bg-slate-800 skeleton-shimmer" />
              <div className="h-8 w-16 rounded bg-slate-800 skeleton-shimmer" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                href={card.href}
                className={`group rounded-3xl border ${
                  card.highlight ? "border-rose-500/40 bg-rose-500/5 shadow-rose-500/5" : "border-slate-800/80 bg-slate-900/40"
                } p-6 shadow-xl hover:border-slate-700 hover:bg-slate-900/70 transition-all duration-200 hover:-translate-y-0.5`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{card.title}</span>
                  <div className={`rounded-2xl ${card.bg} p-2.5 ${card.color} border ${card.border} shadow-sm group-hover:scale-110 transition-transform`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 flex items-baseline justify-between">
                  <span className="text-3xl font-black text-white tracking-tight">{card.count}</span>
                  <span className="text-xs font-semibold text-slate-500 group-hover:text-emerald-400 flex items-center gap-1 transition-colors">
                    <span>Manage</span>
                    <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Quick Launchpad Grid */}
      <div className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-6 sm:p-8 space-y-4">
        <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-emerald-400" /> Quick CMS Shortcuts
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 pt-2">
          <Link
            href="/admin/profile"
            className="flex items-center gap-3 rounded-2xl border border-slate-800/80 bg-slate-950/60 p-4 hover:border-emerald-500/30 hover:bg-slate-900/60 transition"
          >
            <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-400 border border-emerald-500/20">
              <User className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Update Bio & PDF Resume</p>
              <p className="text-[11px] text-slate-400">Change hero tagline, avatar, CV file</p>
            </div>
          </Link>

          <Link
            href="/admin/projects"
            className="flex items-center gap-3 rounded-2xl border border-slate-800/80 bg-slate-950/60 p-4 hover:border-emerald-500/30 hover:bg-slate-900/60 transition"
          >
            <div className="rounded-xl bg-teal-500/10 p-2 text-teal-400 border border-teal-500/20">
              <FolderGit2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Manage Projects & Screenshots</p>
              <p className="text-[11px] text-slate-400">Upload multiple preview images</p>
            </div>
          </Link>

          <Link
            href="/admin/blog"
            className="flex items-center gap-3 rounded-2xl border border-slate-800/80 bg-slate-950/60 p-4 hover:border-emerald-500/30 hover:bg-slate-900/60 transition"
          >
            <div className="rounded-xl bg-purple-500/10 p-2 text-purple-400 border border-purple-500/20">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Write Engineering Article</p>
              <p className="text-[11px] text-slate-400">Publish Markdown formatted tutorials</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
