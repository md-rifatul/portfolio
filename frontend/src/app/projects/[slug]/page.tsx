"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import { ApiError } from "@/lib/api-client";
import { Project } from "@/types/api";
import { ArrowLeft, ExternalLink, Calendar, Code2, Layers, Sparkles } from "lucide-react";
import { GithubIcon } from "@/components/ui/Icons";
import ProjectSlider from "@/components/ProjectSlider";

export default function ProjectDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [retryKey, setRetryKey] = useState(0);
  const requestKey = `${slug}:${retryKey}`;
  const [result, setResult] = useState<{ key: string; value: Project | null; error: string }>({ key: "", value: null, error: "" });
  const loading = result.key !== requestKey;
  const project = loading ? null : result.value;

  useEffect(() => {
    let cancelled = false;
    portfolioService
      .getProjectBySlug(slug)
      .then((value) => { if (!cancelled) setResult({ key: requestKey, value: value.isPublished ? value : null, error: "" }); })
      .catch((error: unknown) => {
        if (!cancelled) setResult({ key: requestKey, value: null, error: error instanceof ApiError && error.status === 404 ? "" : "The project couldn’t load. Please check your connection and try again." });
      });
    return () => { cancelled = true; };
  }, [slug, requestKey]);

  if (loading) {
    return (
      <div className="inner-page min-h-screen bg-[#faf8f5] text-stone-600 flex flex-col items-center justify-center p-12">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-orange-200 border-t-emerald-400 mb-3" />
        <p className="text-xs font-semibold text-stone-600">Loading project architecture & details...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="inner-page min-h-screen bg-[#faf8f5] text-stone-900 p-12 text-center flex flex-col items-center justify-center">
        <div role={result.error ? "alert" : undefined} className="rounded-2xl border border-stone-200 bg-white p-6 mb-4">
          <h1 className="text-lg font-bold text-stone-900">{result.error ? "Project temporarily unavailable" : "Project not found"}</h1>
          <p className="text-sm text-stone-600 mt-2">{result.error || "This project does not exist or has been unpublished."}</p>
          {result.error && <button type="button" onClick={() => setRetryKey((key) => key + 1)} className="mt-4 rounded-lg bg-[#202522] px-5 py-3 text-sm font-medium text-white">Try again</button>}
        </div>
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 rounded-xl bg-white border border-stone-200 px-4 py-2 text-xs font-semibold text-[#b75a2b] hover:bg-stone-100"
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
    <div className="inner-page min-h-screen bg-[#faf8f5] text-stone-900 py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-stone-600 mb-8">
          <Link href="/projects" className="hover:text-[#b75a2b] transition-colors inline-flex items-center gap-1.5 font-medium">
            <ArrowLeft className="h-3.5 w-3.5" /> Projects
          </Link>
          <span>/</span>
          <span className="text-stone-800 font-semibold truncate max-w-xs">{project.title}</span>
        </div>

        {/* Auto Sliding Screenshots */}
        {allProjectImages.length > 0 && <ProjectSlider images={allProjectImages} title={project.title} />}

        {/* Title & Metadata Banner */}
        <div className="space-y-4">
          <h1 className="text-3xl font-semibold text-[#202522] sm:text-4xl lg:text-5xl tracking-tight leading-tight">
            {project.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-6 pt-2">
            <div className="flex items-center gap-2 text-xs text-stone-600">
              <span className="flex items-center gap-1.5 rounded-full bg-white border border-stone-200 px-3 py-1 font-medium">
                <Calendar className="h-3.5 w-3.5 text-[#b75a2b]" />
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-800 hover:border-orange-200 hover:text-[#b75a2b] transition-all shadow-sm"
                >
                  <GithubIcon className="h-4 w-4" /> Source Code
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#e97935] to-[#e97935] px-4 py-2 text-xs font-bold text-slate-950 hover:from-[#e97935] hover:to-[#e97935] transition-all shadow-md shadow-stone-900/5"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Live Demo
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Technologies Used */}
        {project.technologies.length > 0 && (
          <div className="mt-8 rounded-3xl border border-stone-200 bg-white p-6 shadow-lg">
            <h2 className="text-xs font-bold text-[#b75a2b] uppercase tracking-widest mb-3 flex items-center gap-2">
              <Code2 className="h-4 w-4" /> Technologies & Frameworks
            </h2>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-xl bg-stone-50 border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-800 shadow-sm"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Project Description & Highlights */}
        <div className="mt-8 rounded-3xl border border-stone-200 bg-white p-8 sm:p-10 space-y-8 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-[#202522] mb-3 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#b75a2b]" /> Overview & Purpose
            </h2>
            <p className="text-stone-700 leading-relaxed text-sm sm:text-base">{project.shortDescription}</p>
          </div>

          {project.fullDescription && (
            <div className="border-t border-stone-200 pt-8">
              <h2 className="text-xl font-bold text-[#202522] mb-4 flex items-center gap-2">
                <Layers className="h-5 w-5 text-[#b75a2b]" /> Architecture & Key Engineering Highlights
              </h2>
              <div className="text-stone-700 leading-relaxed whitespace-pre-line text-sm sm:text-base space-y-3 font-normal">
                {project.fullDescription}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Navigation */}
        <div className="mt-12 text-center">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#b75a2b] hover:text-[#b75a2b] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to all projects
          </Link>
        </div>
      </div>
    </div>
  );
}
