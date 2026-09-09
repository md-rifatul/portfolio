"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import { resolveMediaUrl } from "@/lib/api-client";
import { Profile, Project, SkillCategory, Achievement } from "@/types/api";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";
import ProjectCardImage from "@/components/ProjectCardImage";
import {
  ArrowRight,
  Download,
  Mail,
  Award,
  Code2,
  ExternalLink,
  ChevronRight,
  User,
  Sparkles,
  Layers,
  Cpu,
  CheckCircle2,
  Terminal,
  ShieldCheck,
  Send,
} from "lucide-react";

export default function HomePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skillCategories, setSkillCategories] = useState<SkillCategory[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [prof, projs, skills, achs] = await Promise.all([
          portfolioService.getProfile().catch(() => null),
          portfolioService.getProjects(true).catch(() => []),
          portfolioService.getSkills().catch(() => []),
          portfolioService.getAchievements().catch(() => []),
        ]);

        if (prof) setProfile(prof);
        setProjects(projs);
        setSkillCategories(skills);
        setAchievements(achs);
      } catch (err) {
        console.error("Failed loading portfolio data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] text-slate-400 flex flex-col items-center justify-center p-8">
        <div className="flex flex-col items-center gap-4">
          <div className="relative flex h-12 w-12 items-center justify-center">
            <div className="absolute inset-0 rounded-full border-2 border-emerald-500/20 border-t-emerald-400 animate-spin" />
            <Code2 className="h-5 w-5 text-emerald-400" />
          </div>
          <div className="flex flex-col items-center gap-1">
            <p className="text-sm font-semibold text-white">Loading portfolio ecosystem...</p>
            <p className="text-xs text-slate-500">Connecting to API backend</p>
          </div>
        </div>
      </div>
    );
  }

  const name = profile?.name || "";
  const title = profile?.title || "";
  const shortBio = profile?.shortBio || "";

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 selection:bg-emerald-500/20 selection:text-emerald-300">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-24 md:pt-24 md:pb-32 border-b border-slate-800/80">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-500/15 via-teal-950/10 to-transparent pointer-events-none" />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col-reverse items-center justify-between gap-12 lg:flex-row lg:gap-16">
            {/* Left Content Column */}
            <div className="flex-1 text-center lg:text-left">
              {/* Availability Badge */}
              <div className="inline-flex items-center gap-2.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-1.5 text-xs font-semibold text-emerald-300 mb-6 shadow-sm shadow-emerald-500/10">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span>Available for Engineering Opportunities</span>
              </div>

              {/* Headline */}
              <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl md:text-6xl lg:text-6xl leading-tight">
                {name ? (
                  <>
                    Hi, I'm{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-200">
                      {name}
                    </span>
                  </>
                ) : (
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-200">
                    Welcome to My Portfolio
                  </span>
                )}
              </h1>

              {/* Title */}
              {title && (
                <p className="mt-4 text-xl font-medium text-emerald-400/90 sm:text-2xl tracking-tight">
                  {title}
                </p>
              )}

              {/* Short Bio */}
              {shortBio && (
                <p className="mt-5 text-base text-slate-400 max-w-2xl sm:text-lg leading-relaxed mx-auto lg:mx-0">
                  {shortBio}
                </p>
              )}

              {/* Action Buttons */}
              <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 hover:shadow-emerald-500/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>View Projects</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>

                {profile?.resumeUrl && (
                  <a
                    href={resolveMediaUrl(profile.resumeUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-6 py-3.5 text-sm font-semibold text-slate-200 hover:border-emerald-500/40 hover:bg-slate-800 hover:text-white transition-all shadow-sm"
                  >
                    <Download className="h-4 w-4 text-emerald-400" />
                    <span>Download CV</span>
                  </a>
                )}

                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-5 py-3.5 text-sm font-semibold text-slate-300 hover:border-slate-700 hover:text-white transition-all"
                >
                  <Mail className="h-4 w-4 text-slate-400" />
                  <span>Contact</span>
                </Link>
              </div>

              {/* Social Links & Quick Tagline */}
              <div className="mt-10 flex flex-wrap items-center justify-center lg:justify-start gap-5 text-slate-400 pt-6 border-t border-slate-800/60">
                <div className="flex items-center gap-3">
                  {profile?.githubUrl && (
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 hover:text-emerald-300 hover:border-emerald-500/40 hover:bg-slate-800 transition-all shadow-sm"
                      aria-label="GitHub Profile"
                    >
                      <GithubIcon className="h-5 w-5" />
                    </a>
                  )}
                  {profile?.linkedinUrl && (
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 hover:text-emerald-300 hover:border-emerald-500/40 hover:bg-slate-800 transition-all shadow-sm"
                      aria-label="LinkedIn Profile"
                    >
                      <LinkedinIcon className="h-5 w-5" />
                    </a>
                  )}
                  {profile?.email && (
                    <a
                      href={`mailto:${profile.email}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 hover:text-emerald-300 hover:border-emerald-500/40 hover:bg-slate-800 transition-all shadow-sm"
                      aria-label="Send Email"
                    >
                      <Mail className="h-5 w-5" />
                    </a>
                  )}
                </div>

                {title && (
                  <div className="text-xs text-slate-500 pl-3 border-l border-slate-800 hidden sm:block">
                    <span className="text-slate-300 font-medium">{title}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Profile Avatar Card */}
            <div className="relative flex-shrink-0">
              <div className="relative">
                {/* Glowing Aura Ring */}
                <div className="absolute -inset-2 rounded-[2.5rem] bg-gradient-to-r from-emerald-500/30 to-teal-500/30 blur-xl opacity-70 animate-pulse" />

                <div className="relative h-64 w-64 sm:h-80 sm:w-80 rounded-[2rem] overflow-hidden border border-slate-800 bg-slate-900/90 shadow-2xl p-1.5 flex items-center justify-center">
                  {profile?.profileImageUrl ? (
                    <img
                      src={profile.profileImageUrl}
                      alt={name || "Profile"}
                      className="h-full w-full object-cover rounded-[1.7rem]"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-600 gap-2">
                      <User className="h-20 w-20 text-slate-700" />
                      <span className="text-xs font-semibold text-slate-500">{name || "Developer"}</span>
                    </div>
                  )}
                </div>

                {/* Floating Tech Pill Badge */}
                {title && (
                  <div className="absolute -bottom-4 -left-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-3 shadow-xl backdrop-blur-md flex items-center gap-3">
                    <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-400 border border-emerald-500/20">
                      <Terminal className="h-4 w-4" />
                    </div>
                    <div className="pr-1">
                      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Role</p>
                      <p className="text-xs font-bold text-white max-w-[150px] truncate">{title}</p>
                    </div>
                  </div>
                )}

                {profile?.location && (
                  <div className="absolute -top-3 -right-3 rounded-2xl border border-slate-800 bg-slate-900/90 p-2.5 shadow-xl backdrop-blur-md flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    <span className="text-xs font-bold text-slate-200">{profile.location}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK HIGHLIGHT METRICS BAR */}
      <section className="py-8 border-b border-slate-800/80 bg-slate-950/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="flex items-center gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-4">
              <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400 border border-emerald-500/20">
                <Code2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-black text-white">C# & ASP.NET</p>
                <p className="text-xs text-slate-400 font-medium">Enterprise Backend</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-4">
              <div className="rounded-xl bg-teal-500/10 p-2.5 text-teal-400 border border-teal-500/20">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-black text-white">Clean Architecture</p>
                <p className="text-xs text-slate-400 font-medium">Domain-Driven Design</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-4">
              <div className="rounded-xl bg-indigo-500/10 p-2.5 text-indigo-400 border border-indigo-500/20">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-black text-white">Next.js & React</p>
                <p className="text-xs text-slate-400 font-medium">Modern UI Systems</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-slate-800/80 bg-slate-900/40 p-4">
              <div className="rounded-xl bg-amber-500/10 p-2.5 text-amber-400 border border-amber-500/20">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-black text-white">PostgreSQL & EF</p>
                <p className="text-xs text-slate-400 font-medium">Optimized Data Access</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      {projects.length > 0 && (
        <section className="py-20 border-b border-slate-800/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
                  <Sparkles className="h-3.5 w-3.5" /> Featured Work
                </div>
                <h2 className="text-3xl font-black text-white sm:text-4xl">Engineered Solutions & Projects</h2>
              </div>
              <Link
                href="/projects"
                className="mt-4 md:mt-0 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
              >
                <span>View all projects</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
              {projects.slice(0, 2).map((project) => (
                <div
                  key={project.id}
                  className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-900/50 hover:border-emerald-500/40 transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-emerald-500/5"
                >
                  <ProjectCardImage
                    thumbnailUrl={project.thumbnailUrl}
                    imageUrls={project.imageUrls}
                    title={project.title}
                  />

                  <div className="flex flex-1 flex-col p-6 sm:p-8">
                    {/* Tech Badges */}
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {project.technologies.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-full bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-300 border border-slate-700/60"
                        >
                          {tech}
                        </span>
                      ))}
                      {project.technologies.length > 4 && (
                        <span className="rounded-full bg-slate-800/40 px-2 py-0.5 text-[10px] text-slate-400">
                          +{project.technologies.length - 4} more
                        </span>
                      )}
                    </div>

                    <h3 className="text-xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                      <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                    </h3>

                    <p className="mt-2 text-sm text-slate-400 line-clamp-2 leading-relaxed flex-1">
                      {project.shortDescription}
                    </p>

                    <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-800/80">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300"
                      >
                        <span>Project Case Study</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>

                      <div className="flex items-center gap-3">
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors"
                            aria-label="View Source Code"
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
                            className="flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                            aria-label="Open Live Demo"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Demo</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CORE SKILLS SECTION */}
      {skillCategories.length > 0 && (
        <section className="py-20 border-b border-slate-800/80 bg-slate-950/60">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
                <Code2 className="h-3.5 w-3.5" /> Technical Expertise
              </div>
              <h2 className="text-3xl font-black text-white sm:text-4xl">Core Skills & Competencies</h2>
              <p className="mt-3 text-sm text-slate-400">
                Specialized in building robust backend architectures, distributed services, and responsive frontend applications.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {skillCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 hover:border-slate-700 transition-all shadow-lg"
                >
                  <h3 className="text-base font-bold text-white border-b border-slate-800/80 pb-3 mb-4 flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <Code2 className="h-4 w-4" />
                    </span>
                    <span>{cat.name}</span>
                  </h3>

                  <ul className="space-y-3">
                    {cat.skills.map((skill) => (
                      <li key={skill.id} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-300 font-medium flex items-center gap-1.5">
                            <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                            {skill.name}
                          </span>
                          <span className="text-[11px] font-bold text-emerald-400">{skill.proficiency}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                            style={{ width: `${skill.proficiency}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-10 text-center">
              <Link
                href="/skills"
                className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 hover:text-emerald-300"
              >
                <span>Explore complete tech stack breakdown</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ACHIEVEMENTS SNAPSHOT */}
      {achievements.length > 0 && (
        <section className="py-20 border-b border-slate-800/80">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
                  <Award className="h-3.5 w-3.5" /> Recognitions
                </div>
                <h2 className="text-3xl font-black text-white sm:text-4xl">Key Honors & Milestones</h2>
              </div>
              <Link
                href="/achievements"
                className="mt-4 md:mt-0 inline-flex items-center gap-1 text-sm font-bold text-emerald-400 hover:text-emerald-300"
              >
                <span>View all achievements</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {achievements.slice(0, 2).map((ach) => (
                <div
                  key={ach.id}
                  className="flex gap-4 rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 items-start hover:border-emerald-500/30 transition-all shadow-lg"
                >
                  <div className="rounded-2xl bg-emerald-500/10 p-3.5 text-emerald-400 border border-emerald-500/20 flex-shrink-0">
                    <Award className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 border border-emerald-500/20">
                      {ach.organization}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1.5">{ach.title}</h3>
                    <p className="text-xs text-slate-400 mt-2 leading-relaxed">{ach.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA BANNER */}
      <section className="py-20 relative overflow-hidden">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl border border-slate-800/80 bg-gradient-to-br from-slate-900/90 via-slate-900/50 to-[#030712] p-8 sm:p-14 text-center shadow-2xl overflow-hidden">
            {/* Background Glow Mesh */}
            <div className="absolute -top-24 -right-24 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl mx-auto space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Let's collaborate</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Ready to build robust software systems?
              </h2>

              <p className="text-sm text-slate-400 leading-relaxed">
                Whether you have an upcoming project, software engineering opportunity, or technical architecture discussion in mind, I'd love to connect.
              </p>

              <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-all hover:scale-105"
                >
                  <Send className="h-4 w-4" />
                  <span>Send a Message</span>
                </Link>

                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-200 hover:border-slate-600 hover:text-white transition-all"
                >
                  <span>Learn More About Me</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
