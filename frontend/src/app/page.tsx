"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import { resolveMediaUrl } from "@/lib/api-client";
import {
  Profile,
  Project,
  SkillCategory,
  Achievement,
  Experience,
  Education,
  BlogPost,
  Category,
} from "@/types/api";
import {
  HomepageConfig,
  defaultHomepageConfig,
  getHomepageConfig,
} from "@/lib/homepageConfig";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";
import ProjectCardImage from "@/components/ProjectCardImage";
import { ResumeModal } from "@/components/ResumeModal";
import {
  ArrowRight,
  Download,
  Mail,
  Award,
  Code2,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  GraduationCap,
  Check,
  Copy,
  Eye,
  Maximize2,
  X,
  Briefcase,
  Layers,
  Cpu,
  BookOpen,
  MapPin,
  Calendar,
  Building2,
  Clock,
  FolderGit2,
  Terminal as TerminalIcon,
  ChevronRight,
} from "lucide-react";

interface CertificatePreview {
  url: string;
  title: string;
  organization: string;
  date?: string;
  externalUrl?: string;
}

export default function HomePage() {
  const [config, setConfig] = useState<HomepageConfig>(defaultHomepageConfig);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skillCategories, setSkillCategories] = useState<SkillCategory[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [educations, setEducations] = useState<Education[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [blogCategories, setBlogCategories] = useState<Category[]>([]);
  const [activeBlogCategory, setActiveBlogCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  // Live Local Clock (GMT+6)
  const [currentTime, setCurrentTime] = useState<string>("");

  // Contact form state
  const [contactForm, setContactForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [contactSending, setContactSending] = useState(false);
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Certificate Lightbox Preview state
  const [activePreview, setActivePreview] = useState<CertificatePreview | null>(null);
  const [activeAchievementDetail, setActiveAchievementDetail] = useState<Achievement | null>(null);

  // Resume / CV Lightbox Modal state
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  useEffect(() => {
    setConfig(getHomepageConfig());
    const handleConfigChange = () => {
      setConfig(getHomepageConfig());
    };
    window.addEventListener("portfolio_homepage_config_changed", handleConfigChange);
    window.addEventListener("storage", handleConfigChange);
    return () => {
      window.removeEventListener("portfolio_homepage_config_changed", handleConfigChange);
      window.removeEventListener("storage", handleConfigChange);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActivePreview(null);
        setActiveAchievementDetail(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const openCertificate = (ach: Achievement, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const previewUrl = ach.imageUrl || ach.certificateUrl;
    if (!previewUrl) return;

    const isPdfOrExternal =
      ach.certificateUrl &&
      (ach.certificateUrl.toLowerCase().endsWith(".pdf") ||
        (!ach.imageUrl && !ach.certificateUrl.match(/\.(jpeg|jpg|png|webp|gif)$/i)));

    if (isPdfOrExternal && !ach.imageUrl) {
      window.open(ach.certificateUrl, "_blank", "noopener,noreferrer");
      return;
    }

    setActivePreview({
      url: ach.imageUrl || ach.certificateUrl || "",
      title: ach.title,
      organization: ach.organization,
      date: ach.date ? new Date(ach.date).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : undefined,
      externalUrl: ach.certificateUrl || undefined,
    });
  };

  useEffect(() => {
    // Clock tick
    const updateTime = () => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString("en-US", {
        timeZone: "Asia/Dhaka",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });
      setCurrentTime(timeStr);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    async function loadData() {
      try {
        const [prof, projs, skills, achs, exps, edus, blogs, cats] = await Promise.all([
          portfolioService.getProfile().catch(() => null),
          portfolioService.getProjects(true).catch(() => []),
          portfolioService.getSkills().catch(() => []),
          portfolioService.getAchievements().catch(() => []),
          portfolioService.getExperiences().catch(() => []),
          portfolioService.getEducation().catch(() => []),
          portfolioService.getBlogPosts().catch(() => []),
          portfolioService.getBlogCategories().catch(() => []),
        ]);

        if (prof) setProfile(prof);
        setProjects(projs);
        setSkillCategories(skills);
        setAchievements(achs);
        setExperiences(exps);
        setEducations(edus);
        setBlogPosts(blogs);
        setBlogCategories(cats);
      } catch (err) {
        console.error("Failed loading portfolio data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) return;
    setContactSending(true);
    setContactError("");
    try {
      await portfolioService.submitContact(contactForm);
      setContactSent(true);
      setContactForm({ name: "", email: "", subject: "", message: "" });
    } catch (err: any) {
      setContactError(err.message || "Failed to deliver message. Please try again.");
    } finally {
      setContactSending(false);
    }
  };

  const handleCopyEmail = (emailStr: string) => {
    if (!emailStr) return;
    navigator.clipboard.writeText(emailStr);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] text-slate-400 flex flex-col items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-400" />
          <p className="text-xs font-mono font-semibold text-slate-400">Loading portfolio ecosystem...</p>
        </div>
      </div>
    );
  }

  // Profile data fallbacks
  const name = profile?.name || "Md. Rifatul Islam";
  const title = profile?.title || "Software Engineer";
  const location = profile?.location || "Dhaka, Bangladesh";
  const shortBio =
    profile?.shortBio ||
    "Software Engineer specializing in enterprise backend systems with ASP.NET Core, EF Core, Clean Architecture, and modern Next.js/React frontends.";
  const email = profile?.email || "rifatul.ism@gmail.com";
  const username = name.toLowerCase().replace(/[^a-z0-9]/g, "");

  const allFilteredBlogPosts =
    activeBlogCategory === "all"
      ? blogPosts
      : blogPosts.filter((b) => b.categoryName?.toLowerCase() === activeBlogCategory.toLowerCase());

  // Highlight filters
  const displayedProjects = (() => {
    if (config.highlightedProjectIds && config.highlightedProjectIds.length > 0) {
      const selected = projects.filter((p) => config.highlightedProjectIds.includes(p.id));
      if (selected.length > 0) return selected;
    }
    return projects.slice(0, config.maxProjects);
  })();

  const displayedExperiences = (() => {
    if (config.highlightedExperienceIds && config.highlightedExperienceIds.length > 0) {
      const selected = experiences.filter((e) => config.highlightedExperienceIds.includes(e.id));
      if (selected.length > 0) return selected;
    }
    return experiences.slice(0, config.maxExperiences);
  })();

  const displayedEducations = (() => {
    if (config.highlightedEducationIds && config.highlightedEducationIds.length > 0) {
      const selected = educations.filter((e) => config.highlightedEducationIds.includes(e.id));
      if (selected.length > 0) return selected;
    }
    return educations.slice(0, config.maxEducations);
  })();

  const displayedAchievements = (() => {
    if (config.highlightedAchievementIds && config.highlightedAchievementIds.length > 0) {
      const selected = achievements.filter((a) => config.highlightedAchievementIds.includes(a.id));
      if (selected.length > 0) return selected;
    }
    return achievements.slice(0, config.maxAchievements);
  })();

  const displayedBlogPosts = (() => {
    if (config.highlightedBlogIds && config.highlightedBlogIds.length > 0) {
      const selected = allFilteredBlogPosts.filter((b) => config.highlightedBlogIds.includes(b.id));
      if (selected.length > 0) return selected;
    }
    return allFilteredBlogPosts.slice(0, config.maxBlogPosts);
  })();

  const displayedSkillCategories = (() => {
    if (config.highlightedSkillCategoryIds && config.highlightedSkillCategoryIds.length > 0) {
      const selected = skillCategories.filter((s) => config.highlightedSkillCategoryIds.includes(s.id));
      if (selected.length > 0) return selected;
    }
    return skillCategories.slice(0, 4);
  })();

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 selection:bg-emerald-500/20 selection:text-emerald-300">
      {/* ─────────────────────────────────────────────────────────────
          HERO SECTION (High-Impact Modern Engineering Showcase)
      ───────────────────────────────────────────────────────────── */}
      <section
        id="top"
        className="relative min-h-[92vh] flex flex-col justify-center pt-28 pb-16 border-b border-slate-800/80 overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse at 20% -10%, color-mix(in oklch, #10b981 10%, transparent), transparent 55%), radial-gradient(ellipse at 90% 90%, color-mix(in oklch, #14b8a6 8%, transparent), transparent 60%)",
        }}
      >
        <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Main Hero Split Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6">
              {/* Status Pill Badge */}
              <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-mono text-emerald-400 backdrop-blur-md shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span>Open for Full-time & Contract Roles</span>
              </div>

              {/* Developer Profile Header Card */}
              <div className="flex items-center gap-4 p-3.5 sm:p-4 rounded-2xl border border-slate-800/90 bg-slate-900/60 backdrop-blur-md shadow-xl w-fit">
                <div className="relative h-16 w-16 sm:h-20 sm:w-20 rounded-2xl overflow-hidden border-2 border-emerald-500/40 shadow-lg flex-shrink-0 group">
                  <img
                    src={profile?.profileImageUrl ? resolveMediaUrl(profile.profileImageUrl) : "/avatar.jpg"}
                    alt={name}
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-40" />
                </div>

                <div className="space-y-1 font-mono">
                  <h3 className="text-base sm:text-xl font-black text-white tracking-tight">{name}</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-400">{title}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <MapPin className="h-3 w-3 text-emerald-400" />
                    <span>{location}</span>
                  </span>
                </div>
              </div>

              {/* Bold Headline */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.15]">
                Engineering robust backend systems &amp;{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
                  scalable web apps.
                </span>
              </h1>

              {/* Narrative Pitch */}
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-sans max-w-2xl">
                {shortBio}
              </p>

              {/* Action Buttons Row */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 px-6 py-3.5 text-xs font-mono font-bold text-slate-950 transition-all shadow-lg shadow-emerald-500/20 hover:scale-[1.02] cursor-pointer"
                >
                  <Mail className="h-4 w-4" />
                  <span>Get in touch</span>
                </a>

                <button
                  type="button"
                  onClick={() => setIsResumeOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-5 py-3.5 text-xs font-mono font-semibold text-slate-200 hover:text-white hover:border-emerald-500/40 hover:bg-slate-800 transition shadow-sm cursor-pointer"
                >
                  <Eye className="h-4 w-4 text-emerald-400" />
                  <span>View &amp; Download CV</span>
                </button>

                {profile?.githubUrl && (
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900/90 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition"
                    aria-label="GitHub"
                    title="GitHub Profile"
                  >
                    <GithubIcon className="h-4 w-4" />
                  </a>
                )}

                {profile?.linkedinUrl && (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900/90 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition"
                    aria-label="LinkedIn"
                    title="LinkedIn Profile"
                  >
                    <LinkedinIcon className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>

            {/* Right Terminal Column */}
            <div className="lg:col-span-5">
              <div className="terminal-window overflow-hidden rounded-3xl border border-slate-800/90 bg-[#060a12] shadow-2xl">
                {/* Terminal Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80 bg-[#0a101d]">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
                    <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
                  </div>
                  <span className="font-mono text-[11px] text-slate-400 flex items-center gap-1.5">
                    <TerminalIcon className="h-3 w-3 text-emerald-400" />
                    <span>~/{username} &mdash; bash</span>
                  </span>
                  <div className="w-8" />
                </div>

                {/* Terminal Body */}
                <div className="p-5 sm:p-6 font-mono text-xs sm:text-sm leading-relaxed text-slate-300 space-y-3">
                  <div>
                    <span className="text-emerald-400 font-bold">➜</span>{" "}
                    <span className="text-slate-500">~</span> whoami
                  </div>
                  <div className="text-white font-semibold">{name}</div>

                  <div className="pt-2">
                    <span className="text-emerald-400 font-bold">➜</span>{" "}
                    <span className="text-slate-500">~</span> cat developer.json
                  </div>

                  <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 text-xs text-slate-300 font-mono space-y-1">
                    <p><span className="text-slate-500">&#123;</span></p>
                    <p className="pl-4"><span className="text-pink-400">&quot;role&quot;</span>: <span className="text-emerald-300">&quot;{title}&quot;</span>,</p>
                    <p className="pl-4"><span className="text-pink-400">&quot;architecture&quot;</span>: <span className="text-emerald-300">&quot;Clean Architecture · DDD&quot;</span>,</p>
                    <p className="pl-4"><span className="text-pink-400">&quot;backend&quot;</span>: <span className="text-teal-300">&quot;ASP.NET Core · EF Core · C#&quot;</span>,</p>
                    <p className="pl-4"><span className="text-pink-400">&quot;frontend&quot;</span>: <span className="text-teal-300">&quot;Next.js · TypeScript · Tailwind&quot;</span>,</p>
                    <p className="pl-4"><span className="text-pink-400">&quot;database&quot;</span>: <span className="text-teal-300">&quot;PostgreSQL · SQL Server&quot;</span>,</p>
                    <p className="pl-4"><span className="text-pink-400">&quot;status&quot;</span>: <span className="text-emerald-400 font-bold">&quot;open_to_work&quot;</span></p>
                    <p><span className="text-slate-500">&#125;</span></p>
                  </div>

                  <div className="pt-1 flex items-center gap-1">
                    <span className="text-emerald-400 font-bold">➜</span>{" "}
                    <span className="text-slate-500">~</span>
                    <span className="inline-block w-2 h-4 bg-emerald-400 animate-pulse align-middle ml-1" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Hero Meta Status Bar */}
          <div className="mt-14 pt-6 border-t border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-6 font-mono text-xs">
            <div className="p-3 rounded-xl bg-slate-900/30 border border-slate-800/60">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">
                Based in
              </span>
              <span className="text-slate-200 font-semibold flex items-center gap-1.5">
                <MapPin className="h-3 w-3 text-emerald-400" />
                <span>{location}</span>
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/30 border border-slate-800/60">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">
                Local Time
              </span>
              <span className="text-emerald-400 font-semibold">
                {currentTime || "09:30 PM"} <span className="text-slate-500 text-[10px]">GMT+6</span>
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/30 border border-slate-800/60">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">
                Availability
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Open to opportunities</span>
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/30 border border-slate-800/60">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">
                Primary Stack
              </span>
              <span className="text-slate-200 font-semibold">.NET &bull; Next.js &bull; Postgres</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION: ABOUT (Narrative + Spec Matrix)
      ───────────────────────────────────────────────────────────── */}
      {config.showAbout && (
        <section id="about" className="py-24 border-b border-slate-800/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
              <div>
                <div className="font-mono text-xs tracking-widest uppercase text-slate-500 inline-flex items-center gap-2 mb-3">
                  <span className="inline-block w-6 h-[1px] bg-slate-600" />
                  <span>Biography &amp; Architecture Focus</span>
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
                  Engineer with a <span className="text-emerald-400">solver&apos;s mindset.</span>
                </h2>
              </div>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400 hover:text-emerald-300 transition font-semibold"
              >
                <span>Read Full Biography</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Grid: Narrative on Left, Spec Matrix on Right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
              {/* Narrative text */}
              <div className="lg:col-span-7 space-y-6 text-slate-300 text-sm sm:text-base leading-relaxed">
                <p>
                  {profile?.longBio ||
                    profile?.shortBio ||
                    "Software Engineer specializing in enterprise backend architecture, decoupled domain-driven design, and high-performance API design."}
                </p>
                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
                  Focused on delivering robust solutions with ASP.NET Core, EF Core, Clean Architecture, and modern Next.js/React frontends. Experienced in writing maintainable code, optimizing database performance, and building resilient distributed systems.
                </p>

                {/* Core Pillars */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                  <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Clean Architecture &amp; DDD</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Decoupled domain models, maintainable business rules, and testable interfaces.
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-teal-400 font-mono text-xs font-bold">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Scalable APIs &amp; Persistence</span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      High-throughput RESTful services, PostgreSQL, indexing, and cached persistence.
                    </p>
                  </div>
                </div>

                {/* View Full Bio Button */}
                <div className="pt-4">
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 px-5 py-3 text-xs font-mono font-semibold text-slate-200 hover:text-white transition shadow-sm"
                  >
                    <span>Explore In-Depth Biography</span>
                    <ArrowRight className="h-3.5 w-3.5 text-emerald-400" />
                  </Link>
                </div>
              </div>

              {/* Spec Matrix Table */}
              <div className="lg:col-span-5 rounded-2xl border border-slate-800/80 bg-[#070b14] p-5 sm:p-6 font-mono text-xs shadow-xl space-y-3">
                <div className="text-[11px] uppercase tracking-wider text-slate-500 font-bold pb-2 border-b border-slate-800">
                  // System Specifications
                </div>

                <div className="flex justify-between py-2 border-b border-slate-800/60">
                  <span className="text-slate-500">name</span>
                  <span className="text-slate-200 font-semibold">{name}</span>
                </div>

                <div className="flex justify-between py-2 border-b border-slate-800/60">
                  <span className="text-slate-500">role</span>
                  <span className="text-slate-200">{title}</span>
                </div>

                <div className="flex justify-between py-2 border-b border-slate-800/60">
                  <span className="text-slate-500">location</span>
                  <span className="text-slate-200">{location}</span>
                </div>

                <div className="flex justify-between py-2 border-b border-slate-800/60">
                  <span className="text-slate-500">timezone</span>
                  <span className="text-slate-200">GMT+6 (Dhaka)</span>
                </div>

                <div className="flex justify-between py-2 border-b border-slate-800/60">
                  <span className="text-slate-500">status</span>
                  <span className="text-emerald-400 font-semibold">open to opportunities</span>
                </div>

                <div className="flex justify-between py-2 border-b border-slate-800/60">
                  <span className="text-slate-500">core_stack</span>
                  <span className="text-slate-200">.NET · C# · Next.js</span>
                </div>

                <div className="flex justify-between pt-2">
                  <span className="text-slate-500">persistence</span>
                  <span className="text-slate-200">PostgreSQL · EF Core</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SECTION: WORK EXPERIENCE
      ───────────────────────────────────────────────────────────── */}
      {config.showExperience && experiences.length > 0 && (
        <section id="experience" className="py-24 border-b border-slate-800/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
              <div>
                <div className="font-mono text-xs tracking-widest uppercase text-slate-500 inline-flex items-center gap-2 mb-3">
                  <span className="inline-block w-6 h-[1px] bg-slate-600" />
                  <span>Work Experience</span>
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
                  Where I&apos;ve <span className="text-emerald-400">shipped &amp; scaled.</span>
                </h2>
              </div>
              <Link
                href="/experience"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400 hover:text-emerald-300 transition font-semibold"
              >
                <span>View Full Career History</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Highlighted Experience Cards: Responsive Full-Width / Grid */}
            <div className={displayedExperiences.length === 1 ? "grid grid-cols-1" : "grid grid-cols-1 lg:grid-cols-2 gap-6"}>
              {displayedExperiences.map((exp) => (
                <div
                  key={exp.id}
                  className="rounded-2xl border border-slate-800/80 bg-gradient-to-br from-slate-900/70 via-slate-900/40 to-[#070b14] p-5 sm:p-6 lg:p-7 hover:border-emerald-500/40 transition-all duration-300 shadow-xl relative overflow-hidden group"
                >
                  <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none group-hover:bg-emerald-500/10 transition-all duration-500" />

                  {displayedExperiences.length === 1 ? (
                    // Sleek 12-column horizontal layout for single featured item to optimize height
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start relative z-10">
                      {/* Left meta column (5 cols) */}
                      <div className="lg:col-span-4 space-y-4">
                        <div className="space-y-1.5">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400 font-semibold flex items-center gap-1.5">
                            <Briefcase className="h-3.5 w-3.5" />
                            <span>Work Experience</span>
                          </span>
                          <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight leading-snug">{exp.position}</h3>
                          <p className="font-mono text-xs sm:text-sm text-emerald-400 font-medium flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5 text-slate-400" />
                            <span>{exp.company}</span>
                          </p>
                        </div>

                        <div>
                          <span className="inline-block font-mono text-[11px] text-slate-300 bg-slate-950 px-3 py-1 rounded-full border border-slate-800 shadow-inner">
                            {new Date(exp.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })} &mdash;{" "}
                            {exp.currentlyWorking || !exp.endDate
                              ? "Present"
                              : new Date(exp.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                          </span>
                        </div>

                        {exp.technologies && exp.technologies.length > 0 && (
                          <div className="pt-2">
                            <div className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-2">
                              Tech Stack
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {exp.technologies.map((tech, idx) => (
                                <span
                                  key={idx}
                                  className="font-mono text-[11px] rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-emerald-300"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Right description column (8 cols) */}
                      <div className="lg:col-span-8 lg:border-l lg:border-slate-800/80 lg:pl-8 flex flex-col justify-center h-full">
                        {exp.description ? (
                          <div className="text-slate-300 text-xs sm:text-sm leading-relaxed whitespace-pre-line font-normal">
                            {exp.description}
                          </div>
                        ) : (
                          <p className="text-slate-500 text-xs italic">No detailed description provided.</p>
                        )}
                      </div>
                    </div>
                  ) : (
                    // Compact multi-card layout
                    <div className="space-y-4 relative z-10 flex flex-col justify-between h-full">
                      <div className="space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                          <div>
                            <h3 className="text-base font-bold text-white tracking-tight">{exp.position}</h3>
                            <p className="font-mono text-xs text-emerald-400 mt-0.5 flex items-center gap-1.5">
                              <Building2 className="h-3 w-3" />
                              <span>{exp.company}</span>
                            </p>
                          </div>
                          <span className="font-mono text-[11px] text-slate-400 bg-slate-950 px-2.5 py-0.5 rounded-full border border-slate-800 w-fit">
                            {new Date(exp.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })} &mdash;{" "}
                            {exp.currentlyWorking || !exp.endDate
                              ? "Present"
                              : new Date(exp.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                          </span>
                        </div>

                        {exp.description && (
                          <div className="text-slate-300 text-xs sm:text-sm leading-relaxed line-clamp-4">
                            {exp.description}
                          </div>
                        )}
                      </div>

                      {exp.technologies && exp.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-3 border-t border-slate-800/60">
                          {exp.technologies.map((tech, idx) => (
                            <span
                              key={idx}
                              className="font-mono text-[10px] rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-emerald-300"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* View All Button */}
            <div className="mt-12 text-center">
              <Link
                href="/experience"
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 px-6 py-3.5 text-xs font-mono font-semibold text-slate-200 hover:text-white transition shadow-sm"
              >
                <Briefcase className="h-4 w-4 text-emerald-400" />
                <span>View All Experience Timeline ({experiences.length})</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SECTION: EDUCATION
      ───────────────────────────────────────────────────────────── */}
      {config.showEducation && educations.length > 0 && (
        <section id="education" className="py-24 border-b border-slate-800/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
              <div>
                <div className="font-mono text-xs tracking-widest uppercase text-slate-500 inline-flex items-center gap-2 mb-3">
                  <span className="inline-block w-6 h-[1px] bg-slate-600" />
                  <span>Education &amp; Qualifications</span>
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
                  Where I&apos;ve <span className="text-emerald-400">learned.</span>
                </h2>
              </div>
              <Link
                href="/education"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400 hover:text-emerald-300 transition font-semibold"
              >
                <span>View Full Academic Profile</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Highlighted Education Cards: Responsive Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {displayedEducations.map((edu) => (
                <div
                  key={edu.id}
                  className="rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 sm:p-7 hover:border-emerald-500/40 transition-all duration-300 shadow-xl flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-white">{edu.degree}</h3>
                        <p className="font-mono text-xs text-emerald-400 mt-1">{edu.fieldOfStudy}</p>
                      </div>
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm">
                        <GraduationCap className="h-5 w-5" />
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 font-medium">{edu.institution}</p>

                    {edu.description && (
                      <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{edu.description}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 text-[11px] font-mono text-slate-400 border-t border-slate-800/60">
                    <span>
                      {new Date(edu.startDate).getFullYear()} &mdash;{" "}
                      {edu.endDate ? new Date(edu.endDate).getFullYear() : "Present"}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* View All Education Button */}
            {educations.length > displayedEducations.length && (
              <div className="mt-12 text-center">
                <Link
                  href="/education"
                  className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 px-6 py-3.5 text-xs font-mono font-semibold text-slate-200 hover:text-white transition shadow-sm"
                >
                  <GraduationCap className="h-4 w-4 text-emerald-400" />
                  <span>View All Academic Background ({educations.length})</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SECTION: FEATURED PROJECTS
      ───────────────────────────────────────────────────────────── */}
      {config.showProjects && (
        <section id="projects" className="py-24 border-b border-slate-800/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
              <div>
                <div className="font-mono text-xs tracking-widest uppercase text-slate-500 inline-flex items-center gap-2 mb-3">
                  <span className="inline-block w-6 h-[1px] bg-slate-600" />
                  <span>Featured Engineering Work</span>
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
                  Things I&apos;ve <span className="text-emerald-400">built.</span>
                </h2>
              </div>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400 hover:text-emerald-300 transition font-semibold"
              >
                <span>Explore All Projects ({projects.length})</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Project List: Responsive Grid */}
            {projects.length === 0 ? (
              <div className="rounded-3xl border border-slate-800 bg-slate-900/30 p-12 text-center text-slate-500 font-mono text-xs max-w-md mx-auto">
                No featured projects available right now.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {displayedProjects.map((project) => (
                  <div
                    key={project.id}
                    className="rounded-3xl border border-slate-800/80 bg-[#070b14] overflow-hidden hover:border-emerald-500/40 transition-all duration-300 group flex flex-col justify-between shadow-xl hover:shadow-2xl hover:shadow-emerald-500/5 hover:-translate-y-1"
                  >
                    {/* Media Header */}
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                      <ProjectCardImage
                        thumbnailUrl={project.thumbnailUrl}
                        imageUrls={project.imageUrls || []}
                        title={project.title}
                      />
                    </div>

                    {/* Project Content */}
                    <div className="p-6 sm:p-7 space-y-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <Link href={`/projects/${project.slug}`}>
                          <h3 className="text-lg font-bold text-white group-hover:text-emerald-300 transition-colors line-clamp-1">
                            {project.title}
                          </h3>
                        </Link>

                        <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                          {project.shortDescription || project.fullDescription}
                        </p>
                      </div>

                      <div className="space-y-4 pt-2">
                        {/* Tech Stack */}
                        <div className="flex flex-wrap gap-1.5">
                          {project.technologies?.slice(0, 4).map((tech, idx) => (
                            <span
                              key={idx}
                              className="font-mono text-[10px] rounded-md bg-slate-900 border border-slate-800 px-2 py-0.5 text-slate-300"
                            >
                              {tech}
                            </span>
                          ))}
                          {project.technologies && project.technologies.length > 4 && (
                            <span className="font-mono text-[10px] rounded-md bg-slate-950 border border-slate-800 px-1.5 py-0.5 text-slate-500">
                              +{project.technologies.length - 4}
                            </span>
                          )}
                        </div>

                        {/* Links */}
                        <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 font-mono text-xs">
                          <div className="flex items-center gap-3">
                            {project.githubUrl && (
                              <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-slate-400 hover:text-white inline-flex items-center gap-1"
                              >
                                <GithubIcon className="h-3.5 w-3.5" />
                                <span>Code</span>
                              </a>
                            )}
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                <span>Live</span>
                              </a>
                            )}
                          </div>

                          <Link
                            href={`/projects/${project.slug}`}
                            className="text-slate-400 hover:text-white inline-flex items-center gap-1"
                          >
                            <span>Details</span>
                            <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* View All Projects Button */}
            <div className="mt-12 text-center">
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-7 py-3.5 text-xs font-mono font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 transition hover:scale-[1.02]"
              >
                <Sparkles className="h-4 w-4" />
                <span>Browse All Systems &amp; Applications ({projects.length})</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SECTION: SKILLS MATRIX
      ───────────────────────────────────────────────────────────── */}
      {config.showSkills && skillCategories.length > 0 && (
        <section id="skills" className="py-24 border-b border-slate-800/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
              <div>
                <div className="font-mono text-xs tracking-widest uppercase text-slate-500 inline-flex items-center gap-2 mb-3">
                  <span className="inline-block w-6 h-[1px] bg-slate-600" />
                  <span>Technical Toolkit</span>
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
                  The technical <span className="text-emerald-400">toolkit.</span>
                </h2>
              </div>
              <Link
                href="/skills"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400 hover:text-emerald-300 transition font-semibold"
              >
                <span>Explore Full Skill Stack</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Skill Matrix Grid: Responsive Scaling */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {displayedSkillCategories.map((category) => (
                <div
                  key={category.id}
                  className="rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 sm:p-7 shadow-xl flex flex-col justify-between space-y-5 hover:border-emerald-500/40 transition-all duration-300"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono text-xs font-bold">
                          &lt;/&gt;
                        </div>
                        <h3 className="font-bold text-white text-base">{category.name}</h3>
                      </div>
                      <span className="font-mono text-[11px] text-slate-500">
                        {category.skills.length} skills
                      </span>
                    </div>

                    {/* Skills list */}
                    <div className="space-y-3.5">
                      {category.skills.slice(0, 4).map((skill) => (
                        <div key={skill.id} className="space-y-1.5">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-slate-200">{skill.name}</span>
                            <span className="font-mono text-[11px] text-emerald-400 font-bold">
                              {skill.proficiency}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden border border-slate-800/80">
                            <div
                              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                              style={{ width: `${skill.proficiency}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* View All Skills Button */}
            <div className="mt-12 text-center">
              <Link
                href="/skills"
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 px-6 py-3.5 text-xs font-mono font-semibold text-slate-200 hover:text-white transition shadow-sm"
              >
                <Cpu className="h-4 w-4 text-emerald-400" />
                <span>View Comprehensive Technical Stack &amp; Proficiencies</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SECTION: ACHIEVEMENTS
      ───────────────────────────────────────────────────────────── */}
      {config.showAchievements && achievements.length > 0 && (
        <section id="achievements" className="py-24 border-b border-slate-800/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
              <div>
                <div className="font-mono text-xs tracking-widest uppercase text-slate-500 inline-flex items-center gap-2 mb-3">
                  <span className="inline-block w-6 h-[1px] bg-slate-600" />
                  <span>Honors &amp; Certifications</span>
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
                  Milestones &amp; <span className="text-emerald-400">recognitions.</span>
                </h2>
              </div>
              <Link
                href="/achievements"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400 hover:text-emerald-300 transition font-semibold"
              >
                <span>View All Achievements</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Achievements Responsive Grid: Exact Equal Uniform Heights */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
              {displayedAchievements.map((ach) => {
                const hasCertificate = !!(ach.imageUrl || ach.certificateUrl);

                return (
                  <div
                    key={ach.id}
                    className="group flex flex-col justify-between h-full rounded-3xl border border-slate-800/80 bg-gradient-to-b from-[#0a0f1d] to-[#040711] overflow-hidden hover:border-emerald-500/50 hover:shadow-2xl hover:shadow-emerald-950/30 transition-all duration-300 relative"
                  >
                    <div className="flex flex-col flex-1">
                      {/* Certificate Image Thumbnail: Uniform 16:10 Aspect Ratio - Click opens Certificate */}
                      {ach.imageUrl ? (
                        <div
                          onClick={(e) => openCertificate(ach, e)}
                          className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950/80 border-b border-slate-800/80 cursor-pointer group/thumb shrink-0"
                          title="Click to view full certificate"
                        >
                          <img
                            src={ach.imageUrl}
                            alt={ach.title}
                            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover/thumb:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-60 group-hover/thumb:opacity-85 transition-opacity" />

                          {/* Hover badge */}
                          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 opacity-0 group-hover/thumb:opacity-100 transition-all duration-200">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400 text-slate-950 shadow-lg scale-90 group-hover/thumb:scale-100 transition-transform">
                              <Eye className="h-5 w-5" />
                            </span>
                            <span className="text-[11px] font-mono font-bold text-white bg-slate-950/90 px-3 py-1 rounded-full border border-slate-700/80 backdrop-blur-md shadow-lg">
                              Click to View Certificate
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div
                          onClick={() => setActiveAchievementDetail(ach)}
                          className="relative aspect-[16/10] w-full bg-gradient-to-br from-slate-900 via-slate-900/60 to-slate-950 border-b border-slate-800/80 flex items-center justify-center p-6 shrink-0 cursor-pointer"
                        >
                          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-inner">
                            <Award className="h-7 w-7" />
                          </div>
                        </div>
                      )}

                      {/* Card Body: Tapping text opens full text reader modal */}
                      <div
                        onClick={() => setActiveAchievementDetail(ach)}
                        className="p-6 flex flex-col flex-1 justify-between gap-3 cursor-pointer select-none hover:bg-slate-900/20 transition-colors"
                        title="Tap to read full text"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-mono h-6 shrink-0">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-lg border border-emerald-500/20 truncate max-w-[65%]">
                            <Building2 className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">{ach.organization}</span>
                          </span>
                          {ach.date && (
                            <span className="text-slate-400 flex items-center gap-1 bg-slate-950 px-2.5 py-0.5 rounded-lg border border-slate-800 text-[11px] shrink-0">
                              <Calendar className="h-3 w-3 text-slate-500" />
                              {new Date(ach.date).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                            </span>
                          )}
                        </div>

                        {/* Title with Uniform Height (2 lines) */}
                        <div className="h-14 flex items-center shrink-0">
                          <h3 className="font-bold text-white text-base group-hover:text-emerald-300 transition-colors leading-snug line-clamp-2">
                            {ach.title}
                          </h3>
                        </div>

                        {/* Description with Uniform Height (3 lines) */}
                        <div className="h-16 flex-1">
                          <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                            {ach.description || "Milestone and recognition awarded for technical proficiency and excellence."}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Footer Actions: Pinned to bottom */}
                    <div className="p-6 pt-0 shrink-0">
                      <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between gap-2">
                        {hasCertificate ? (
                          <button
                            type="button"
                            onClick={(e) => openCertificate(ach, e)}
                            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 border border-slate-700/70 hover:border-emerald-500/50 hover:bg-emerald-500/10 py-2.5 px-3 text-xs font-mono font-semibold text-slate-200 hover:text-emerald-300 transition shadow-sm cursor-pointer"
                          >
                            <Maximize2 className="h-3.5 w-3.5 text-emerald-400" />
                            <span>View Certificate</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setActiveAchievementDetail(ach)}
                            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 border border-slate-800 py-2.5 px-3 text-xs font-mono text-slate-400 hover:text-emerald-300 transition"
                          >
                            <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
                            <span>Read Full Details</span>
                          </button>
                        )}

                        {ach.certificateUrl && (
                          <a
                            href={ach.certificateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500/40 p-2.5 text-xs font-mono font-medium text-slate-400 hover:text-white transition shadow-sm"
                            title="Open Official Verification Link"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* View All Achievements Button */}
            <div className="mt-12 text-center">
              <Link
                href="/achievements"
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 px-6 py-3.5 text-xs font-mono font-semibold text-slate-200 hover:text-white transition shadow-sm"
              >
                <Award className="h-4 w-4 text-emerald-400" />
                <span>View All Achievements &amp; Certifications ({achievements.length})</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SECTION: BLOG & WRITING
      ───────────────────────────────────────────────────────────── */}
      {config.showBlog && blogPosts.length > 0 && (
        <section id="writing" className="py-24 border-b border-slate-800/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
              <div>
                <div className="font-mono text-xs tracking-widest uppercase text-slate-500 inline-flex items-center gap-2 mb-3">
                  <span className="inline-block w-6 h-[1px] bg-slate-600" />
                  <span>Engineering Notes &amp; Articles</span>
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
                  Notes from the <span className="text-emerald-400">engine room.</span>
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400 hover:text-emerald-300 transition font-semibold"
              >
                <span>View All Articles</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2 mb-8">
              <button
                onClick={() => setActiveBlogCategory("all")}
                className={`font-mono text-xs px-3.5 py-1.5 rounded-full transition cursor-pointer ${
                  activeBlogCategory === "all"
                    ? "bg-emerald-500 text-slate-950 font-bold"
                    : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                All Articles ({blogPosts.length})
              </button>
              {blogCategories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveBlogCategory(cat.name)}
                  className={`font-mono text-xs px-3.5 py-1.5 rounded-full transition cursor-pointer ${
                    activeBlogCategory === cat.name
                      ? "bg-emerald-500 text-slate-950 font-bold"
                      : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Articles Grid: Modern Balanced Magazine Layout */}
            <div
              className={
                displayedBlogPosts.length === 1
                  ? "grid grid-cols-1 max-w-2xl mx-auto gap-6 sm:gap-8"
                  : displayedBlogPosts.length === 2
                  ? "grid grid-cols-1 md:grid-cols-2 max-w-5xl mx-auto gap-6 sm:gap-8"
                  : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch"
              }
            >
              {displayedBlogPosts.map((post) => (
                <article
                  key={post.id}
                  className="group flex flex-col justify-between h-full rounded-3xl border border-slate-800/80 bg-gradient-to-b from-[#0a0f1d] to-[#040711] overflow-hidden hover:border-emerald-500/50 hover:shadow-2xl hover:shadow-emerald-950/30 transition-all duration-300 relative"
                >
                  <Link href={`/blog/${post.slug}`} className="flex flex-col flex-1">
                    {/* Image Frame */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950 border-b border-slate-800/80 shrink-0">
                      {post.featuredImageUrl ? (
                        <img
                          src={post.featuredImageUrl}
                          alt={post.title}
                          className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <div className="h-full w-full bg-gradient-to-br from-slate-900 via-slate-900/80 to-slate-950 flex flex-col items-center justify-center gap-2 p-6">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <BookOpen className="h-6 w-6" />
                          </div>
                          <span className="font-mono text-xs text-slate-500">Technical Article</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

                      {/* Floating Badges */}
                      <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between pointer-events-none">
                        {post.categoryName ? (
                          <span className="font-mono text-[11px] font-bold text-emerald-300 bg-slate-950/85 px-3 py-1 rounded-full border border-emerald-500/30 backdrop-blur-md shadow-lg">
                            {post.categoryName}
                          </span>
                        ) : (
                          <span className="font-mono text-[11px] font-bold text-slate-300 bg-slate-950/85 px-3 py-1 rounded-full border border-slate-700 backdrop-blur-md">
                            Software
                          </span>
                        )}

                        <span className="font-mono text-[11px] text-slate-300 bg-slate-950/85 px-2.5 py-1 rounded-full border border-slate-700 backdrop-blur-md flex items-center gap-1 shadow-lg">
                          <Clock className="h-3 w-3 text-emerald-400" />
                          <span>5 min read</span>
                        </span>
                      </div>
                    </div>

                    {/* Card Content with Uniform Heights */}
                    <div className="p-6 flex flex-col flex-1 justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs font-mono text-slate-500 h-5 shrink-0">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span>
                          {new Date(post.publishedAt || post.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      <div className="h-14 flex items-center shrink-0">
                        <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-emerald-300 transition-colors leading-snug line-clamp-2">
                          {post.title}
                        </h3>
                      </div>

                      <div className="h-16 flex-1">
                        <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                          {post.excerpt || "Detailed deep-dive and software engineering walkthrough covering architecture and practical implementation."}
                        </p>
                      </div>
                    </div>
                  </Link>

                  {/* Footer */}
                  <div className="p-6 pt-0 shrink-0">
                    <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between font-mono text-xs">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="text-emerald-400 hover:text-emerald-300 font-semibold inline-flex items-center gap-1.5 group-hover:underline"
                      >
                        <span>Read Full Article</span>
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1.5 transition-transform" />
                      </Link>
                      <span className="text-[11px] text-slate-500 font-mono">Deep Dive</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* View All Blog Button */}
            <div className="mt-12 text-center">
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 px-6 py-3.5 text-xs font-mono font-semibold text-slate-200 hover:text-white transition shadow-sm"
              >
                <BookOpen className="h-4 w-4 text-emerald-400" />
                <span>Read All Technical Articles &amp; Insights ({blogPosts.length})</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SECTION: CONTACT
      ───────────────────────────────────────────────────────────── */}
      {config.showContact && (
        <section id="contact" className="py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            {/* Header */}
            <div className="font-mono text-xs tracking-widest uppercase text-slate-500 inline-flex items-center gap-2 mb-3">
              <span className="inline-block w-6 h-[1px] bg-slate-600" />
              <span>Direct Inquiries</span>
            </div>

            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white mb-4">
              Let&apos;s build something <span className="text-emerald-400">together.</span>
            </h2>

            {/* Email Click / Copy Banner */}
            <div className="my-6">
              <button
                onClick={() => handleCopyEmail(email)}
                className="group inline-flex items-center gap-2 font-mono text-lg sm:text-2xl text-slate-200 hover:text-emerald-300 border-b border-slate-700 pb-1.5 transition cursor-pointer"
                title="Click to copy email address"
              >
                <span className="text-emerald-400">&rarr;</span>
                <span>{email}</span>
                {copiedEmail ? (
                  <Check className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Copy className="h-4 w-4 text-slate-500 group-hover:text-emerald-400 transition" />
                )}
              </button>
              {copiedEmail && (
                <p className="font-mono text-xs text-emerald-400 mt-2 animate-in fade-in">
                  Email copied to clipboard!
                </p>
              )}
            </div>

            {/* Social Quick Links */}
            <div className="flex justify-center items-center gap-4 mb-12 font-mono text-xs text-slate-400 flex-wrap">
              {profile?.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-emerald-400 transition"
                >
                  github/{profile.githubUrl.split("/").pop()}
                </a>
              )}
              {profile?.linkedinUrl && (
                <>
                  <span>&bull;</span>
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-emerald-400 transition"
                  >
                    linkedin/{profile.linkedinUrl.split("/").filter(Boolean).pop()}
                  </a>
                </>
              )}
            </div>

            {/* Contact Form Card */}
            <div className="text-left rounded-3xl border border-slate-800/80 bg-[#070b14] p-6 sm:p-10 shadow-2xl">
              {contactSent ? (
                <div className="py-12 text-center space-y-3">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <Check className="h-7 w-7" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Message Delivered</h3>
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Thank you for getting in touch. I will review your message and reply back shortly.
                  </p>
                  <button
                    onClick={() => setContactSent(false)}
                    className="mt-4 rounded-xl bg-slate-900 border border-slate-800 px-4 py-2 text-xs font-mono text-slate-300 hover:text-white"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  {contactError && (
                    <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-400">
                      {contactError}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="font-mono text-xs text-slate-400">Your Name *</label>
                      <input
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        placeholder="e.g. Alex Vance"
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-600 focus:border-emerald-500/50 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-mono text-xs text-slate-400">Your Email *</label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        placeholder="alex@example.com"
                        className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-600 focus:border-emerald-500/50 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-mono text-xs text-slate-400">Subject</label>
                    <input
                      type="text"
                      value={contactForm.subject}
                      onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                      placeholder="Project collaboration / Engineering opportunity"
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-xs text-white placeholder-slate-600 focus:border-emerald-500/50 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-mono text-xs text-slate-400">Message *</label>
                    <textarea
                      required
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="Describe your project, timeline, or position details..."
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs text-white placeholder-slate-600 focus:border-emerald-500/50 focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={contactSending}
                    className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 py-3.5 text-xs font-mono font-bold text-slate-950 transition shadow-lg shadow-emerald-500/20 disabled:opacity-50 cursor-pointer"
                  >
                    {contactSending ? "Dispatching Message..." : "Send Message"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      )}

      {/* FULLSCREEN CERTIFICATE VIEWER LIGHTBOX MODAL */}
      {activePreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 sm:p-8 backdrop-blur-xl animate-in fade-in duration-200"
          onClick={() => setActivePreview(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-[92vw] md:max-w-4xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header Bar */}
            <div className="w-full flex items-center justify-between pb-3 px-1">
              <div>
                <h3 className="text-base font-bold text-white truncate max-w-md">{activePreview.title}</h3>
                <p className="text-xs text-emerald-400 font-medium font-mono">
                  {activePreview.organization} {activePreview.date ? `• ${activePreview.date}` : ""}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {activePreview.externalUrl && (
                  <a
                    href={activePreview.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl bg-slate-900/90 p-2 text-slate-300 hover:text-white border border-slate-800 transition"
                    title="Open Official Link"
                  >
                    <ExternalLink className="h-4 w-4 text-emerald-400" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActivePreview(null)}
                  className="rounded-xl bg-slate-900/90 p-2 text-slate-300 hover:text-white border border-slate-800 hover:bg-rose-500/20 hover:text-rose-400 transition cursor-pointer"
                  aria-label="Close Preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Certificate Display Area */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/80 shadow-2xl max-h-[78vh] flex items-center justify-center p-1.5">
              <img
                src={activePreview.url}
                alt={activePreview.title}
                className="max-h-[74vh] max-w-full object-contain rounded-xl"
              />
            </div>
          </div>
        </div>
      )}

      {/* FULL DETAIL TEXT VIEWER MODAL (When tapping on achievement text) */}
      {activeAchievementDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 sm:p-6 backdrop-blur-2xl animate-in fade-in duration-200"
          onClick={() => setActiveAchievementDetail(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-2xl w-full flex flex-col bg-[#070b14] border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20">
                    <Building2 className="h-3.5 w-3.5" />
                    <span>{activeAchievementDetail.organization}</span>
                  </span>
                  {activeAchievementDetail.date && (
                    <span className="text-slate-400 flex items-center gap-1 bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">
                      <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                      {new Date(activeAchievementDetail.date).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                    </span>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
                  {activeAchievementDetail.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setActiveAchievementDetail(null)}
                className="rounded-xl bg-slate-900 p-2 text-slate-400 hover:text-white border border-slate-800 hover:bg-rose-500/20 hover:border-rose-500/30 hover:text-rose-400 transition cursor-pointer"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body: Full Unabridged Text */}
            <div className="overflow-y-auto max-h-[50vh] pr-2 space-y-4">
              <div className="font-mono text-xs text-slate-500 uppercase tracking-wider">
                Full Recognition Description:
              </div>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed whitespace-pre-line font-normal">
                {activeAchievementDetail.description || "No extended description provided for this recognition."}
              </p>
            </div>

            {/* Modal Footer Actions */}
            <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              {(activeAchievementDetail.imageUrl || activeAchievementDetail.certificateUrl) && (
                <button
                  type="button"
                  onClick={() => {
                    const ach = activeAchievementDetail;
                    setActiveAchievementDetail(null);
                    openCertificate(ach);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2.5 text-xs font-mono font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 shadow-lg shadow-emerald-500/20 transition cursor-pointer"
                >
                  <Eye className="h-4 w-4" />
                  <span>View Full Certificate</span>
                </button>
              )}

              {activeAchievementDetail.certificateUrl && (
                <a
                  href={activeAchievementDetail.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 px-4 py-2.5 text-xs font-mono font-medium text-slate-300 hover:text-white transition"
                >
                  <span>Official Verification Link</span>
                  <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RESUME / CV LIGHTBOX VIEWER MODAL */}
      <ResumeModal
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
        resumeUrl={profile?.resumeUrl}
        name={profile?.name || name}
      />
    </div>
  );
}
