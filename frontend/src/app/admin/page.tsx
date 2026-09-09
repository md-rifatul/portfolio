"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import {
  DashboardStats,
  Project,
  Experience,
  Education,
  Achievement,
  BlogPost,
  SkillCategory,
} from "@/types/api";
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
  Search,
  CheckSquare,
  Square,
  ListFilter,
  Layers,
  HelpCircle,
} from "lucide-react";

type HighlightTab = "projects" | "experience" | "education" | "achievements" | "blog" | "skills";

export default function AdminDashboardOverview() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Entities for granular highlight selection
  const [projects, setProjects] = useState<Project[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [educations, setEducations] = useState<Education[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [skillCategories, setSkillCategories] = useState<SkillCategory[]>([]);

  // Active Highlight Picker Tab & Search Query
  const [activeTab, setActiveTab] = useState<HighlightTab>("projects");
  const [searchQuery, setSearchQuery] = useState("");

  // Homepage Highlights Checklist config
  const [config, setConfig] = useState<HomepageConfig>(defaultHomepageConfig);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    async function loadAll() {
      try {
        const [dashStats, projs, exps, edus, achs, blogs, skills] = await Promise.all([
          portfolioService.getDashboardStats().catch(() => null),
          portfolioService.getProjects().catch(() => []),
          portfolioService.getExperiences().catch(() => []),
          portfolioService.getEducation().catch(() => []),
          portfolioService.getAchievements().catch(() => []),
          portfolioService.getBlogPosts().catch(() => []),
          portfolioService.getSkills().catch(() => []),
        ]);

        if (dashStats) setStats(dashStats);
        setProjects(projs);
        setExperiences(exps);
        setEducations(edus);
        setAchievements(achs);
        setBlogPosts(blogs);
        setSkillCategories(skills);
      } catch (err) {
        console.error("Failed to load admin overview data:", err);
      } finally {
        setLoading(false);
      }
    }

    loadAll();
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

  // Toggle individual item highlight
  const handleToggleItemHighlight = (
    arrayKey:
      | "highlightedProjectIds"
      | "highlightedExperienceIds"
      | "highlightedEducationIds"
      | "highlightedAchievementIds"
      | "highlightedBlogIds"
      | "highlightedSkillCategoryIds",
    id: string
  ) => {
    const currentList = config[arrayKey] || [];
    const exists = currentList.includes(id);
    const updatedList = exists
      ? currentList.filter((itemId) => itemId !== id)
      : [...currentList, id];

    const updatedConfig = {
      ...config,
      [arrayKey]: updatedList,
    };

    setConfig(updatedConfig);
    saveHomepageConfig(updatedConfig);
    showSaveToast();
  };

  // Select all or Clear all for a section
  const handleSelectAll = (
    arrayKey:
      | "highlightedProjectIds"
      | "highlightedExperienceIds"
      | "highlightedEducationIds"
      | "highlightedAchievementIds"
      | "highlightedBlogIds"
      | "highlightedSkillCategoryIds",
    allIds: string[]
  ) => {
    const updatedConfig = {
      ...config,
      [arrayKey]: allIds,
    };
    setConfig(updatedConfig);
    saveHomepageConfig(updatedConfig);
    showSaveToast();
  };

  const handleClearAll = (
    arrayKey:
      | "highlightedProjectIds"
      | "highlightedExperienceIds"
      | "highlightedEducationIds"
      | "highlightedAchievementIds"
      | "highlightedBlogIds"
      | "highlightedSkillCategoryIds"
  ) => {
    const updatedConfig = {
      ...config,
      [arrayKey]: [],
    };
    setConfig(updatedConfig);
    saveHomepageConfig(updatedConfig);
    showSaveToast();
  };

  const handleResetDefaults = () => {
    setConfig(defaultHomepageConfig);
    saveHomepageConfig(defaultHomepageConfig);
    showSaveToast();
  };

  const showSaveToast = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2200);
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
      id: "showProjects" as const,
      label: "Projects Showcase",
      desc: "Interactive screenshot slider, code links, and demo URLs",
      icon: FolderGit2,
      color: "text-emerald-400",
      tabKey: "projects" as const,
      selectedCount: config.highlightedProjectIds?.length || 0,
      totalCount: projects.length,
      limitKey: "maxProjects" as const,
      options: [2, 4, 6, 8, 12],
    },
    {
      id: "showExperience" as const,
      label: "Work Experience",
      desc: "Recent company roles, tech stack, and duration badges",
      icon: Briefcase,
      color: "text-blue-400",
      tabKey: "experience" as const,
      selectedCount: config.highlightedExperienceIds?.length || 0,
      totalCount: experiences.length,
      limitKey: "maxExperiences" as const,
      options: [1, 2, 3, 5, 10],
    },
    {
      id: "showEducation" as const,
      label: "Education & Qualifications",
      desc: "University degrees, institutions, and study fields",
      icon: GraduationCap,
      color: "text-indigo-400",
      tabKey: "education" as const,
      selectedCount: config.highlightedEducationIds?.length || 0,
      totalCount: educations.length,
      limitKey: "maxEducations" as const,
      options: [1, 2, 3, 5],
    },
    {
      id: "showAchievements" as const,
      label: "Achievements & Certificates",
      desc: "Milestones, certificates previews, and full lightbox modal",
      icon: Award,
      color: "text-amber-400",
      tabKey: "achievements" as const,
      selectedCount: config.highlightedAchievementIds?.length || 0,
      totalCount: achievements.length,
      limitKey: "maxAchievements" as const,
      options: [2, 3, 6, 9],
    },
    {
      id: "showBlog" as const,
      label: "Engineering Blog & Notes",
      desc: "Latest published engineering notes and article summaries",
      icon: BookOpen,
      color: "text-purple-400",
      tabKey: "blog" as const,
      selectedCount: config.highlightedBlogIds?.length || 0,
      totalCount: blogPosts.length,
      limitKey: "maxBlogPosts" as const,
      options: [2, 3, 5, 8],
    },
    {
      id: "showSkills" as const,
      label: "Technical Skills Matrix",
      desc: "Categorized domain skills with proficiency meters",
      icon: Code2,
      color: "text-teal-400",
      tabKey: "skills" as const,
      selectedCount: config.highlightedSkillCategoryIds?.length || 0,
      totalCount: skillCategories.length,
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
            Choose exactly which projects, experiences, and items are highlighted on your main homepage.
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
          SECTION 1: OVERVIEW CHECKLIST & SECTION VISIBILITY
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
              Turn entire sections on/off, or pick individual items to feature in the interactive selector below.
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
              <span>Reset Defaults</span>
            </button>
          </div>
        </div>

        {/* Interactive Checklist Grid */}
        <div className="grid gap-4 md:grid-cols-2">
          {checklistSections.map((sec) => {
            const Icon = sec.icon;
            const isEnabled = !!config[sec.id];
            const limitKey = sec.limitKey;
            const tabKey = sec.tabKey;
            const selectedCount = sec.selectedCount ?? 0;

            return (
              <div
                key={sec.id}
                className={`flex flex-col justify-between p-4 sm:p-5 rounded-2xl border transition-all duration-200 ${
                  isEnabled
                    ? "bg-slate-900/50 border-emerald-500/30 shadow-md shadow-emerald-500/5"
                    : "bg-slate-950/40 border-slate-800/60 opacity-65"
                }`}
              >
                <div>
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
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-white">{sec.label}</span>
                          <span
                            className={`text-[10px] font-mono px-2 py-0.2 rounded-full border font-semibold ${
                              isEnabled
                                ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                : "bg-slate-900 text-slate-500 border-slate-800"
                            }`}
                          >
                            {isEnabled ? "VISIBLE" : "HIDDEN"}
                          </span>

                          {tabKey && (
                            <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-slate-950 text-slate-400 border border-slate-800">
                              {selectedCount > 0 ? (
                                <span className="text-emerald-400 font-semibold">{selectedCount} Custom Chosen</span>
                              ) : (
                                "Auto (All / Top)"
                              )}
                            </span>
                          )}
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
                </div>

                {/* Footer Controls: Jump to Picker & Limits */}
                <div className="mt-4 pt-3 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  {tabKey ? (
                    <button
                      onClick={() => {
                        setActiveTab(tabKey);
                        const el = document.getElementById("granular-highlight-picker");
                        if (el) el.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1 font-semibold text-[11px] cursor-pointer"
                    >
                      <span>Choose specific items ({sec.totalCount})</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-500">Core section</span>
                  )}

                  {limitKey && sec.options && (
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-500 mr-1">Limit:</span>
                      {sec.options.map((num) => {
                        const isCurrent = config[limitKey] === num;
                        return (
                          <button
                            key={num}
                            onClick={() => handleChangeLimit(limitKey, num)}
                            disabled={!isEnabled}
                            className={`px-2 py-0.5 rounded border text-[11px] font-semibold transition cursor-pointer disabled:opacity-40 ${
                              isCurrent
                                ? "bg-emerald-500 text-slate-950 border-emerald-400 font-bold"
                                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 2: GRANULAR ITEM HIGHLIGHT PICKER
      ───────────────────────────────────────────────────────────── */}
      <div
        id="granular-highlight-picker"
        className="rounded-3xl border border-slate-800/80 bg-[#070b14] p-6 sm:p-8 shadow-2xl space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-emerald-400" />
              <h2 className="text-lg font-bold text-white tracking-tight">
                Choose Specific Highlight Items for Main Page
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Check the exact items you want visitors to see on the home page. If none are checked, it automatically shows the top recent items.
            </p>
          </div>

          {/* Quick Search */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Filter items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 pl-9 pr-3.5 py-2 text-xs text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800/80 pb-4">
          <button
            onClick={() => setActiveTab("projects")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition cursor-pointer ${
              activeTab === "projects"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <FolderGit2 className="h-3.5 w-3.5" />
            <span>Projects ({projects.length})</span>
            {config.highlightedProjectIds?.length > 0 && (
              <span className="rounded-full bg-slate-950 text-emerald-400 px-1.5 py-0.2 text-[10px]">
                {config.highlightedProjectIds.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("experience")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition cursor-pointer ${
              activeTab === "experience"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            <span>Experience ({experiences.length})</span>
            {config.highlightedExperienceIds?.length > 0 && (
              <span className="rounded-full bg-slate-950 text-emerald-400 px-1.5 py-0.2 text-[10px]">
                {config.highlightedExperienceIds.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("education")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition cursor-pointer ${
              activeTab === "education"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Education ({educations.length})</span>
            {config.highlightedEducationIds?.length > 0 && (
              <span className="rounded-full bg-slate-950 text-emerald-400 px-1.5 py-0.2 text-[10px]">
                {config.highlightedEducationIds.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("achievements")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition cursor-pointer ${
              activeTab === "achievements"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Award className="h-3.5 w-3.5" />
            <span>Achievements ({achievements.length})</span>
            {config.highlightedAchievementIds?.length > 0 && (
              <span className="rounded-full bg-slate-950 text-emerald-400 px-1.5 py-0.2 text-[10px]">
                {config.highlightedAchievementIds.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("blog")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition cursor-pointer ${
              activeTab === "blog"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Articles ({blogPosts.length})</span>
            {config.highlightedBlogIds?.length > 0 && (
              <span className="rounded-full bg-slate-950 text-emerald-400 px-1.5 py-0.2 text-[10px]">
                {config.highlightedBlogIds.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("skills")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition cursor-pointer ${
              activeTab === "skills"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : "bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Skills ({skillCategories.length})</span>
            {config.highlightedSkillCategoryIds?.length > 0 && (
              <span className="rounded-full bg-slate-950 text-emerald-400 px-1.5 py-0.2 text-[10px]">
                {config.highlightedSkillCategoryIds.length}
              </span>
            )}
          </button>
        </div>

        {/* ─── TAB CONTENT ─── */}

        {/* 1. PROJECTS TAB */}
        {activeTab === "projects" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="text-slate-400">
                  {config.highlightedProjectIds?.length > 0
                    ? `${config.highlightedProjectIds.length} projects specifically selected`
                    : "No specific projects picked (Showing top recent projects)"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    handleSelectAll(
                      "highlightedProjectIds",
                      projects.map((p) => p.id)
                    )
                  }
                  className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white text-[11px] cursor-pointer"
                >
                  Select All
                </button>
                <button
                  onClick={() => handleClearAll("highlightedProjectIds")}
                  className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white text-[11px] cursor-pointer"
                >
                  Clear (Auto Mode)
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {projects
                .filter((p) =>
                  p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  p.technologies?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
                )
                .map((project) => {
                  const isChecked = config.highlightedProjectIds?.includes(project.id);
                  return (
                    <div
                      key={project.id}
                      onClick={() => handleToggleItemHighlight("highlightedProjectIds", project.id)}
                      className={`group p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                        isChecked
                          ? "bg-emerald-500/10 border-emerald-500/40 shadow-md shadow-emerald-500/5"
                          : "bg-slate-900/30 border-slate-800/80 hover:border-slate-700"
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                            {project.title}
                          </h4>
                          <div
                            className={`flex h-5 w-5 items-center justify-center rounded-md border flex-shrink-0 ${
                              isChecked
                                ? "bg-emerald-500 text-slate-950 border-emerald-400"
                                : "border-slate-700 bg-slate-950"
                            }`}
                          >
                            {isChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                          </div>
                        </div>

                        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                          {project.shortDescription || project.fullDescription}
                        </p>
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between font-mono text-[10px]">
                        <span className="text-slate-500">
                          {project.technologies?.slice(0, 2).join(", ")}
                        </span>
                        <span
                          className={`font-semibold ${
                            isChecked ? "text-emerald-400" : "text-slate-500"
                          }`}
                        >
                          {isChecked ? "✓ Pinned to Main" : "Not Selected"}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* 2. EXPERIENCE TAB */}
        {activeTab === "experience" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">
                {config.highlightedExperienceIds?.length > 0
                  ? `${config.highlightedExperienceIds.length} roles specifically selected`
                  : "No specific roles picked (Showing top recent roles)"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    handleSelectAll(
                      "highlightedExperienceIds",
                      experiences.map((e) => e.id)
                    )
                  }
                  className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white text-[11px] cursor-pointer"
                >
                  Select All
                </button>
                <button
                  onClick={() => handleClearAll("highlightedExperienceIds")}
                  className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white text-[11px] cursor-pointer"
                >
                  Clear (Auto Mode)
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {experiences
                .filter(
                  (e) =>
                    e.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    e.position.toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map((exp) => {
                  const isChecked = config.highlightedExperienceIds?.includes(exp.id);
                  return (
                    <div
                      key={exp.id}
                      onClick={() => handleToggleItemHighlight("highlightedExperienceIds", exp.id)}
                      className={`group p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                        isChecked
                          ? "bg-emerald-500/10 border-emerald-500/40 shadow-md shadow-emerald-500/5"
                          : "bg-slate-900/30 border-slate-800/80 hover:border-slate-700"
                      }`}
                    >
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                          {exp.position}
                        </h4>
                        <p className="font-mono text-xs text-emerald-400">{exp.company}</p>
                        <p className="text-[11px] text-slate-400 line-clamp-2">{exp.description}</p>
                      </div>

                      <div
                        className={`flex h-5 w-5 items-center justify-center rounded-md border flex-shrink-0 mt-1 ${
                          isChecked
                            ? "bg-emerald-500 text-slate-950 border-emerald-400"
                            : "border-slate-700 bg-slate-950"
                        }`}
                      >
                        {isChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* 3. EDUCATION TAB */}
        {activeTab === "education" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">
                {config.highlightedEducationIds?.length > 0
                  ? `${config.highlightedEducationIds.length} qualifications specifically selected`
                  : "No specific degrees picked (Showing top recent degrees)"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    handleSelectAll(
                      "highlightedEducationIds",
                      educations.map((e) => e.id)
                    )
                  }
                  className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white text-[11px] cursor-pointer"
                >
                  Select All
                </button>
                <button
                  onClick={() => handleClearAll("highlightedEducationIds")}
                  className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white text-[11px] cursor-pointer"
                >
                  Clear (Auto Mode)
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {educations
                .filter(
                  (e) =>
                    e.degree.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    e.institution.toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map((edu) => {
                  const isChecked = config.highlightedEducationIds?.includes(edu.id);
                  return (
                    <div
                      key={edu.id}
                      onClick={() => handleToggleItemHighlight("highlightedEducationIds", edu.id)}
                      className={`group p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                        isChecked
                          ? "bg-emerald-500/10 border-emerald-500/40 shadow-md shadow-emerald-500/5"
                          : "bg-slate-900/30 border-slate-800/80 hover:border-slate-700"
                      }`}
                    >
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                          {edu.degree}
                        </h4>
                        <p className="font-mono text-xs text-emerald-400">{edu.institution}</p>
                        <p className="text-[11px] text-slate-400">{edu.fieldOfStudy}</p>
                      </div>

                      <div
                        className={`flex h-5 w-5 items-center justify-center rounded-md border flex-shrink-0 mt-1 ${
                          isChecked
                            ? "bg-emerald-500 text-slate-950 border-emerald-400"
                            : "border-slate-700 bg-slate-950"
                        }`}
                      >
                        {isChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* 4. ACHIEVEMENTS TAB */}
        {activeTab === "achievements" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">
                {config.highlightedAchievementIds?.length > 0
                  ? `${config.highlightedAchievementIds.length} achievements specifically selected`
                  : "No specific achievements picked (Showing top recent achievements)"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    handleSelectAll(
                      "highlightedAchievementIds",
                      achievements.map((a) => a.id)
                    )
                  }
                  className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white text-[11px] cursor-pointer"
                >
                  Select All
                </button>
                <button
                  onClick={() => handleClearAll("highlightedAchievementIds")}
                  className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white text-[11px] cursor-pointer"
                >
                  Clear (Auto Mode)
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {achievements
                .filter(
                  (a) =>
                    a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    a.organization.toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map((ach) => {
                  const isChecked = config.highlightedAchievementIds?.includes(ach.id);
                  return (
                    <div
                      key={ach.id}
                      onClick={() => handleToggleItemHighlight("highlightedAchievementIds", ach.id)}
                      className={`group p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                        isChecked
                          ? "bg-emerald-500/10 border-emerald-500/40 shadow-md shadow-emerald-500/5"
                          : "bg-slate-900/30 border-slate-800/80 hover:border-slate-700"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                            {ach.title}
                          </h4>
                          <div
                            className={`flex h-5 w-5 items-center justify-center rounded-md border flex-shrink-0 ${
                              isChecked
                                ? "bg-emerald-500 text-slate-950 border-emerald-400"
                                : "border-slate-700 bg-slate-950"
                            }`}
                          >
                            {isChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                          </div>
                        </div>
                        <p className="font-mono text-xs text-amber-400">{ach.organization}</p>
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between font-mono text-[10px]">
                        <span className="text-slate-500">
                          {ach.date ? new Date(ach.date).getFullYear() : ""}
                        </span>
                        <span
                          className={`font-semibold ${
                            isChecked ? "text-emerald-400" : "text-slate-500"
                          }`}
                        >
                          {isChecked ? "✓ Pinned" : "Not Selected"}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* 5. BLOG TAB */}
        {activeTab === "blog" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">
                {config.highlightedBlogIds?.length > 0
                  ? `${config.highlightedBlogIds.length} articles specifically selected`
                  : "No specific articles picked (Showing top recent articles)"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    handleSelectAll(
                      "highlightedBlogIds",
                      blogPosts.map((b) => b.id)
                    )
                  }
                  className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white text-[11px] cursor-pointer"
                >
                  Select All
                </button>
                <button
                  onClick={() => handleClearAll("highlightedBlogIds")}
                  className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white text-[11px] cursor-pointer"
                >
                  Clear (Auto Mode)
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {blogPosts
                .filter((b) => b.title.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((post) => {
                  const isChecked = config.highlightedBlogIds?.includes(post.id);
                  return (
                    <div
                      key={post.id}
                      onClick={() => handleToggleItemHighlight("highlightedBlogIds", post.id)}
                      className={`group p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                        isChecked
                          ? "bg-emerald-500/10 border-emerald-500/40 shadow-md shadow-emerald-500/5"
                          : "bg-slate-900/30 border-slate-800/80 hover:border-slate-700"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          {post.categoryName && (
                            <span className="font-mono text-[10px] text-purple-400 bg-purple-500/10 px-2 py-0.2 rounded border border-purple-500/20">
                              {post.categoryName}
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                          {post.title}
                        </h4>
                        {post.excerpt && (
                          <p className="text-[11px] text-slate-400 line-clamp-1">{post.excerpt}</p>
                        )}
                      </div>

                      <div
                        className={`flex h-5 w-5 items-center justify-center rounded-md border flex-shrink-0 mt-1 ${
                          isChecked
                            ? "bg-emerald-500 text-slate-950 border-emerald-400"
                            : "border-slate-700 bg-slate-950"
                        }`}
                      >
                        {isChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* 6. SKILLS TAB */}
        {activeTab === "skills" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">
                {config.highlightedSkillCategoryIds?.length > 0
                  ? `${config.highlightedSkillCategoryIds.length} skill groups specifically selected`
                  : "No specific skill groups picked (Showing top 4 groups)"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    handleSelectAll(
                      "highlightedSkillCategoryIds",
                      skillCategories.map((s) => s.id)
                    )
                  }
                  className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white text-[11px] cursor-pointer"
                >
                  Select All
                </button>
                <button
                  onClick={() => handleClearAll("highlightedSkillCategoryIds")}
                  className="px-2.5 py-1 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white text-[11px] cursor-pointer"
                >
                  Clear (Auto Mode)
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {skillCategories
                .filter((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()))
                .map((cat) => {
                  const isChecked = config.highlightedSkillCategoryIds?.includes(cat.id);
                  return (
                    <div
                      key={cat.id}
                      onClick={() => handleToggleItemHighlight("highlightedSkillCategoryIds", cat.id)}
                      className={`group p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                        isChecked
                          ? "bg-emerald-500/10 border-emerald-500/40 shadow-md shadow-emerald-500/5"
                          : "bg-slate-900/30 border-slate-800/80 hover:border-slate-700"
                      }`}
                    >
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                          {cat.name}
                        </h4>
                        <p className="font-mono text-xs text-slate-400">
                          {cat.skills?.map((s) => s.name).join(", ")}
                        </p>
                      </div>

                      <div
                        className={`flex h-5 w-5 items-center justify-center rounded-md border flex-shrink-0 mt-1 ${
                          isChecked
                            ? "bg-emerald-500 text-slate-950 border-emerald-400"
                            : "border-slate-700 bg-slate-950"
                        }`}
                      >
                        {isChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}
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
