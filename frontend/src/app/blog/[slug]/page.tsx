"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import { BlogPost } from "@/types/api";
import { ArrowLeft, Calendar, User, BookOpen, Sparkles, Tag, Clock } from "lucide-react";
import ProjectSlider from "@/components/ProjectSlider";

export default function BlogPostDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    portfolioService
      .getBlogPostBySlug(slug)
      .then(setPost)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] text-slate-400 flex flex-col items-center justify-center p-12">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-400 mb-3" />
        <p className="text-xs font-semibold text-slate-400">Loading article content...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-[#030712] text-slate-100 p-12 text-center flex flex-col items-center justify-center">
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-4 mb-4">
          <h1 className="text-lg font-bold text-red-400">Article Not Found</h1>
          <p className="text-xs text-slate-400 mt-1">The requested article slug does not exist or has been moved.</p>
        </div>
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 px-4 py-2 text-xs font-semibold text-emerald-400 hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Blog Directory
        </Link>
      </div>
    );
  }

  const allImages = [
    post.featuredImageUrl,
    ...(post.imageUrls || []),
  ].filter((img): img is string => !!img && img.trim() !== "");

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-8">
          <Link href="/blog" className="hover:text-emerald-400 transition-colors inline-flex items-center gap-1.5 font-medium">
            <ArrowLeft className="h-3.5 w-3.5" /> Blog
          </Link>
          <span>/</span>
          <span className="text-slate-200 font-semibold truncate max-w-xs">{post.title}</span>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-black text-white sm:text-5xl leading-tight tracking-tight">
          {post.title}
        </h1>

        {/* Meta Pills */}
        <div className="flex flex-wrap items-center gap-3 mt-6 text-xs text-slate-400 border-b border-slate-800/80 pb-6">
          <span className="flex items-center gap-1.5 rounded-full bg-slate-900/80 border border-slate-800 px-3 py-1 font-medium text-slate-300">
            <User className="h-3.5 w-3.5 text-emerald-400" /> Md. Rifatul Islam
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-slate-900/80 border border-slate-800 px-3 py-1 font-medium">
            <Calendar className="h-3.5 w-3.5 text-emerald-400" />
            {new Date(post.publishedAt || post.createdAt).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </span>
          {post.categoryName && (
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 font-semibold text-emerald-300 border border-emerald-500/20">
              {post.categoryName}
            </span>
          )}
        </div>

        {/* Auto Sliding Article Banner & Screenshots */}
        {allImages.length > 0 && (
          <div className="my-8">
            <ProjectSlider images={allImages} title={post.title} />
          </div>
        )}

        {/* Article Body */}
        <div className="rounded-3xl border border-slate-800/80 bg-slate-900/40 p-8 sm:p-12 leading-relaxed text-slate-300 whitespace-pre-line text-base sm:text-lg shadow-xl font-normal space-y-4">
          {post.content}
        </div>

        {/* Back Navigation */}
        <div className="mt-12 text-center">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to all articles
          </Link>
        </div>
      </div>
    </div>
  );
}
