"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import { Project } from "@/types/api";
import { ArrowLeft, ExternalLink, Calendar, Code2, Layers, Sparkles, CheckCircle2 } from "lucide-react";
import { GithubIcon } from "@/components/ui/Icons";
import ProjectSlider from "@/components/ProjectSlider";

export default function ProjectDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    portfolioService
      .getProjectBySlug(slug)
      .then(setProject)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="inner-page min-h-screen bg-[#030712] text-slate-400 flex flex-col items-center justify-center p-12">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-400 mb-3" />
        <p className="text-xs font-semibold text-slate-400">Loading project architecture & details...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="inner-page min-h-screen bg-[#030712] text-slate-100 p-12 text-center flex flex-col items-center justify-center">
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 mb-4">
          <h1 className="text-lg font-bold text-red-400">Project Not Found</h1>
          <p className="text-xs text-slate-400 mt-1">The requested project slug does not exist or has been unpublished.</p>
        </div>
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 px-4 py-2 text-xs font-semibold text-emerald-400 hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Projects Directory
        </Link>
      </div>
    );
  }

  const allProjectImages = [
    project.thumbnailUrl,
    ...(project.imageUrls || []),
  ].filter((img): img is string => !!img && img.trim() !== "");

  return (
    <div className="inner-page min-h-screen bg-[#030712] text-slate-100 py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-8">
          <Link href="/projects" className="hover:text-emerald-400 transition-colors inline-flex items-center gap-1.5 font-medium">
            <ArrowLeft className="h-3.5 w-3.5" /> Projects
          </Link>
          <span>/</span>
          <span className="text-slate-200 font-semibold truncate max-w-xs">{project.title}</span>
        </div>

        {/* Auto Sliding Screenshots */}
        <ProjectSlider images={allProjectImages} title={project.title} />

        {/* Title & Metadata Banner */}
        <div className="space-y-4">
          <h1 className="text-3xl font-black text-white sm:text-4xl lg:text-5xl tracking-tight leading-tight">
            {project.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-6 pt-2">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="flex items-center gap-1.5 rounded-full bg-slate-900/80 border border-slate-800 px-3 py-1 font-medium">
                <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                {new Date(project.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
              </span>
              {project.isFeatured && (
                <span className="flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/20 px-3 py-1 font-semibold text-amber-400">
                  <Sparkles className="h-3 w-3" /> Featured Project
                </span>
              )}
            </div>

            {/* Quick Action Links */}
            <div className="flex flex-wrap gap-2.5">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 border border-slate-700/80 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-emerald-500/50 hover:text-emerald-300 transition-all shadow-sm"
                >
                  <GithubIcon className="h-4 w-4" /> Source Code
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 transition-all shadow-md shadow-emerald-500/20"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Live Demo
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Technologies Used */}
        {project.technologies.length > 0 && (
          <div className="mt-8 rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 shadow-lg">
            <h2 className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Code2 className="h-4 w-4" /> Technologies & Frameworks
            </h2>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 shadow-sm"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Project Description & Highlights */}
        <div className="mt-8 rounded-3xl border border-slate-800/80 bg-slate-900/40 p-8 sm:p-10 space-y-8 shadow-xl">
          <div>
            <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-emerald-400" /> Overview & Purpose
            </h2>
            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">{project.shortDescription}</p>
          </div>

          {project.fullDescription && (
            <div className="border-t border-slate-800/80 pt-8">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Layers className="h-5 w-5 text-emerald-400" /> Architecture & Key Engineering Highlights
              </h2>
              <div className="text-slate-300 leading-relaxed whitespace-pre-line text-sm sm:text-base space-y-3 font-normal">
                {project.fullDescription}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Navigation */}
        <div className="mt-12 text-center">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to all projects
          </Link>
        </div>
      </div>
    </div>
  );
}
