"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import { DashboardStats } from "@/types/api";
import {
  HomepageConfig,
  getHomepageConfig,
  saveHomepageConfig,
  defaultHomepageConfig,
} from "@/lib/homepageConfig";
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
  CheckCircle2,
  Sliders,
  RotateCcw,
  Check,
  Eye,
  EyeOff,
} from "lucide-react";

export default function AdminDashboardOverview() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Homepage Highlights Checklist config
  const [config, setConfig] = useState<HomepageConfig>(defaultHomepageConfig);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    portfolioService
      .getDashboardStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));

    setConfig(getHomepageConfig());
  }, []);

  const handleToggleSection = (key: keyof HomepageConfig) => {
    const updated = {
      ...config,
      [key]: !config[key],
    };
    setConfig(updated);
    saveHomepageConfig(updated);
    showSaveToast();
  };

  const handleChangeLimit = (key: keyof HomepageConfig, val: number) => {
    const updated = {
      ...config,
      [key]: val,
    };
    setConfig(updated);
    saveHomepageConfig(updated);
    showSaveToast();
  };

  const handleResetDefaults = () => {
    setConfig(defaultHomepageConfig);
    saveHomepageConfig(defaultHomepageConfig);
    showSaveToast();
  };

  const showSaveToast = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const cards = [
    { title: "Total Projects", count: stats?.totalProjects ?? 0, icon: FolderGit2, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", href: "/admin/projects" },
    { title: "Skill Categories", count: stats?.totalSkills ?? 0, icon: Code2, color: "text-teal-400", bg: "bg-teal-500/10", border: "border-teal-500/20", href: "/admin/skills" },
    { title: "Experience Records", count: stats?.totalExperiences ?? 0, icon: Briefcase, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20", href: "/admin/experience" },
    { title: "Education History", count: stats?.totalEducations ?? 0, icon: GraduationCap, color: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/20", href: "/admin/education" },
    { title: "Honors & Awards", count: stats?.totalAchievements ?? 0, icon: Award, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", href: "/admin/achievements" },
    { title: "Published Articles", count: stats?.totalBlogPosts ?? 0, icon: BookOpen, color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20", href: "/admin/blog" },
    { title: "Unread Messages", count: stats?.unreadMessages ?? 0, icon: MessageSquare, color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20", href: "/admin/messages", highlight: (stats?.unreadMessages ?? 0) > 0 },
  ];

  const checklistSections = [
    {
      id: "showAbout" as const,
      label: "About & Spec Matrix",
      desc: "Bio narrative, core engineering pillars, and specifications table",
      icon: User,
      color: "text-emerald-400",
    },
    {
      id: "showExperience" as const,
      label: "Work Experience Highlights",
      desc: "Recent company roles, tech stack, and duration badges",
      icon: Briefcase,
      color: "text-blue-400",
      limitKey: "maxExperiences" as const,
      options: [1, 2, 3, 5, 10],
    },
    {
      id: "showEducation" as const,
      label: "Education & Qualifications",
      desc: "University degrees, institutions, and study fields",
      icon: GraduationCap,
      color: "text-indigo-400",
      limitKey: "maxEducations" as const,
      options: [1, 2, 3, 5],
    },
    {
      id: "showProjects" as const,
      label: "Featured Projects Showcase",
      desc: "Interactive screenshot slider, code links, and demo URLs",
      icon: FolderGit2,
      color: "text-emerald-400",
      limitKey: "maxProjects" as const,
      options: [2, 4, 6, 8, 12],
    },
    {
      id: "showSkills" as const,
      label: "Technical Skills Matrix",
      desc: "Categorized domain skills with proficiency meters",
      icon: Code2,
      color: "text-teal-400",
    },
    {
      id: "showAchievements" as const,
      label: "Achievements & Certificates",
      desc: "Awards, certificate image previews, and full lightbox modal",
      icon: Award,
      color: "text-amber-400",
      limitKey: "maxAchievements" as const,
      options: [2, 3, 6, 9],
    },
    {
      id: "showBlog" as const,
      label: "Engineering Blog & Notes",
      desc: "Latest published engineering notes and article summaries",
      icon: BookOpen,
      color: "text-purple-400",
      limitKey: "maxBlogPosts" as const,
      options: [2, 3, 5, 8],
    },
    {
      id: "showContact" as const,
      label: "Contact & Inquiries Form",
      desc: "Direct mailto copy button and interactive message submission form",
      icon: MessageSquare,
      color: "text-rose-400",
    },
  ];

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-1.5 font-mono">
            <Sparkles className="h-3.5 w-3.5" /> CMS Control Center
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Admin Dashboard</h1>
          <p className="text-xs text-slate-400 mt-1">
            Live metrics, content management, and homepage section highlights checklist.
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 px-4 py-2 text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
            <span>Preview Live</span>
          </Link>
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition shadow-md shadow-emerald-500/20"
          >
            <Plus className="h-4 w-4" /> Add Project
          </Link>
        </div>
      </div>

      {/* Metrics Cards Grid */}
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
                <div className="mt-4 flex items-baseline justify-between font-mono">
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

      {/* ─────────────────────────────────────────────────────────────
          HOMEPAGE HIGHLIGHTS & SECTION VISIBILITY CHECKLIST
      ───────────────────────────────────────────────────────────── */}
      <div className="rounded-3xl border border-slate-800/80 bg-[#070b14] p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sliders className="h-5 w-5 text-emerald-400" />
              <h2 className="text-lg font-bold text-white tracking-tight">
                Homepage Highlights & Section Visibility Checklist
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Select which sections and how many highlight items should appear on the main page. Changes take effect instantly!
            </p>
          </div>

          <div className="flex items-center gap-3">
            {savedSuccess && (
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 animate-in fade-in">
                <Check className="h-3.5 w-3.5" />
                <span>Saved Live!</span>
              </span>
            )}

            <button
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-1.5 text-xs font-mono text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              title="Reset all to default settings"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Interactive Checklist Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {checklistSections.map((sec) => {
            const Icon = sec.icon;
            const isEnabled = !!config[sec.id];
            const limitKey = sec.limitKey;

            return (
              <div
                key={sec.id}
                className={`flex flex-col justify-between p-4 sm:p-5 rounded-2xl border transition-all duration-200 ${
                  isEnabled
                    ? "bg-slate-900/50 border-emerald-500/30 shadow-md shadow-emerald-500/5"
                    : "bg-slate-950/40 border-slate-800/60 opacity-65"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2.5 rounded-xl border mt-0.5 ${
                        isEnabled
                          ? "bg-emerald-500/10 border-emerald-500/20 " + sec.color
                          : "bg-slate-900 border-slate-800 text-slate-600"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{sec.label}</span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.2 rounded-full border font-semibold ${
                            isEnabled
                              ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                              : "bg-slate-900 text-slate-500 border-slate-800"
                          }`}
                        >
                          {isEnabled ? "VISIBLE ON MAIN" : "HIDDEN"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-normal">{sec.desc}</p>
                    </div>
                  </div>

                  {/* Toggle Checkbox Switch */}
                  <label className="relative inline-flex items-center cursor-pointer flex-shrink-0 mt-1">
                    <input
                      type="checkbox"
                      checked={isEnabled}
                      onChange={() => handleToggleSection(sec.id)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500" />
                  </label>
                </div>

                {/* Optional Item Count Limit Selector */}
                {limitKey && sec.options && (
                  <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Items to highlight:</span>
                    <div className="flex items-center gap-1.5">
                      {sec.options.map((num) => {
                        const isCurrent = config[limitKey] === num;
                        return (
                          <button
                            key={num}
                            onClick={() => handleChangeLimit(limitKey, num)}
                            disabled={!isEnabled}
                            className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition cursor-pointer disabled:opacity-40 ${
                              isCurrent
                                ? "bg-emerald-500 text-slate-950 border-emerald-400 font-bold shadow-sm"
                                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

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
