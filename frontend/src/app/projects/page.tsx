"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import { Project } from "@/types/api";
import { ArrowRight, Code2, Search, Sparkles, ExternalLink } from "lucide-react";
import { GithubIcon } from "@/components/ui/Icons";
import ProjectCardImage from "@/components/ProjectCardImage";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTech, setSelectedTech] = useState<string>("all");

  useEffect(() => {
    let cancelled = false;
    portfolioService
      .getProjects()
      .then((data) => { if (!cancelled) setProjects(data.filter(project => project.isPublished)); })
      .catch(() => { if (!cancelled) setLoadError(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [retryKey]);

  // Collect all unique technologies across projects
  const allTechnologies = Array.from(
    new Set(projects.flatMap((p) => p.technologies || []))
  ).filter(Boolean);

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.technologies?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesTech =
      selectedTech === "all" ||
      p.technologies?.some((t) => t.toLowerCase() === selectedTech.toLowerCase());

    return matchesSearch && matchesTech;
  });

  return (
    <div className="inner-page min-h-screen bg-[#faf8f5] text-stone-900 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b75a2b] uppercase tracking-widest mb-2">
            <Sparkles className="h-3.5 w-3.5" /> Engineering Portfolio
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-[#202522] sm:text-5xl">
            Software & Architecture <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e97935] to-[#e97935]">Projects</span>
          </h1>
          <p className="mt-4 text-sm text-stone-600 max-w-2xl mx-auto leading-relaxed">
            Published work, with project details and the technologies behind it.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="mb-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              aria-label="Search projects"
              placeholder="Search projects by keyword, tech..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl border border-stone-200 bg-white pl-10 pr-4 py-2.5 text-xs text-[#202522] placeholder-slate-500 focus:border-orange-200 focus:outline-none focus:ring-1 focus:ring-orange-300/50"
            />
          </div>

          {/* Quick Tech Filters */}
          {allTechnologies.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => setSelectedTech("all")}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                  selectedTech === "all"
                    ? "bg-[#e97935] text-slate-950 font-bold shadow-md shadow-stone-900/5"
                    : "bg-white border border-stone-200 text-stone-600 hover:text-[#202522]"
                }`}
              >
                All Tech ({projects.length})
              </button>
              {allTechnologies.slice(0, 6).map((tech) => (
                <button
                  key={tech}
                  onClick={() => setSelectedTech(tech)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                    selectedTech === tech
                      ? "bg-[#e97935] text-slate-950 font-bold shadow-md shadow-stone-900/5"
                      : "bg-white border border-stone-200 text-stone-600 hover:text-[#202522]"
                  }`}
                >
                  {tech}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Projects Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-6 sm:gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="rounded-3xl border border-stone-200 bg-white overflow-hidden space-y-4">
                <div className="h-56 w-full bg-stone-100 skeleton-shimmer" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-1/3 rounded bg-stone-100 skeleton-shimmer" />
                  <div className="h-6 w-3/4 rounded bg-stone-100 skeleton-shimmer" />
                  <div className="h-4 w-full rounded bg-stone-100 skeleton-shimmer" />
                </div>
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div role="alert" className="mx-auto max-w-lg rounded-3xl border border-orange-200 bg-white p-8 text-center">
            <Code2 className="mx-auto mb-4 h-8 w-8 text-[#b75a2b]" />
            <h2 className="text-lg font-semibold">Projects are temporarily unavailable</h2>
            <p className="mt-2 text-sm text-stone-600">Please try loading them again in a moment.</p>
            <button type="button" onClick={() => { setLoading(true); setLoadError(false); setRetryKey((key) => key + 1); }} className="mt-5 rounded-lg bg-[#202522] px-5 py-3 text-sm font-medium text-white">Try again</button>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-3xl border border-stone-200 bg-white p-12 text-center max-w-md mx-auto my-12">
            <div className="inline-flex rounded-2xl bg-white p-3.5 text-slate-500 border border-stone-200 mb-3">
              <Code2 className="h-8 w-8" />
            </div>
            <h3 className="text-base font-bold text-[#202522]">No projects found</h3>
            <p className="text-xs text-stone-600 mt-1">
              {projects.length ? `No projects match ${searchQuery || selectedTech}. Try clearing filters.` : "Projects have not been published yet."}
            </p>
            {projects.length > 0 && <button
              onClick={() => {
                setSearchQuery("");
                setSelectedTech("all");
              }}
              className="mt-4 rounded-xl bg-stone-100 px-4 py-2 text-xs font-semibold text-[#202522] hover:bg-stone-200"
            >
              Reset Filters
            </button>}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-6 sm:gap-8">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white hover:border-orange-200 transition-all duration-300 shadow-sm hover:shadow-sm hover:shadow-stone-900/5 hover:-translate-y-1"
              >
                <ProjectCardImage
                  thumbnailUrl={project.thumbnailUrl}
                  imageUrls={project.imageUrls}
                  title={project.title}
                />

                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {project.technologies?.slice(0, 3).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#b75a2b] border border-orange-200"
                      >
                        {tech}
                      </span>
                    ))}
                    {project.technologies?.length > 3 && (
                      <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] text-stone-600">
                        +{project.technologies.length - 3}
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg font-bold text-[#202522] group-hover:text-[#b75a2b] transition-colors">
                    <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                  </h2>

                  <p className="mt-2 text-xs text-stone-600 line-clamp-3 leading-relaxed flex-1">
                    {project.shortDescription}
                  </p>

                  <div className="mt-6 flex items-center justify-between pt-4 border-t border-stone-200">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="text-xs font-bold text-[#b75a2b] hover:text-[#b75a2b] flex items-center gap-1"
                    >
                      <span>Case Details</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>

                    <div className="flex items-center gap-2.5">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-stone-200 text-stone-600 hover:text-[#202522] transition-colors"
                          title="View Repository"
                        >
                          <GithubIcon className="h-4 w-4" />
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e97935] text-slate-950 hover:bg-[#e97935] transition-colors"
                          title="Live Demo"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
