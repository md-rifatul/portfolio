"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import { resolveMediaUrl } from "@/lib/api-client";
import { BlogPost } from "@/types/api";
import {
  ArrowLeft,
  Calendar,
  User,
  BookOpen,
  Sparkles,
  Tag,
  Clock,
  Share2,
  Check,
  Building2,
  ChevronRight,
  Layers,
  Image as ImageIcon,
} from "lucide-react";
import MarkdownRenderer from "@/components/MarkdownRenderer";

export default function BlogPostDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    portfolioService
      .getBlogPostBySlug(slug)
      .then(setPost)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  // Track scroll progress for article reading bar
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (windowHeight > 0) {
        const scroll = `${(totalScroll / windowHeight) * 100}`;
        setScrollProgress(Number(scroll));
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030712] text-slate-400 flex flex-col items-center justify-center p-12">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-400 mb-3" />
        <p className="text-xs font-mono font-semibold text-slate-400">Loading engineering article...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-[#030712] text-slate-100 p-12 text-center flex flex-col items-center justify-center">
        <div className="rounded-3xl border border-red-500/20 bg-red-500/10 p-8 mb-6 max-w-md">
          <h1 className="text-xl font-bold text-red-400">Article Not Found</h1>
          <p className="text-xs text-slate-400 mt-2">The requested article slug does not exist or has been modified.</p>
        </div>
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 border border-slate-800 px-5 py-2.5 text-xs font-mono font-semibold text-emerald-400 hover:bg-slate-800 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Blog Directory
        </Link>
      </div>
    );
  }

  const featuredUrl = post.featuredImageUrl ? resolveMediaUrl(post.featuredImageUrl) : "";

  return (
    <article className="min-h-screen bg-[#030712] text-slate-100 py-16 sm:py-24 relative">
      {/* Top Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 z-50 bg-slate-900/50">
        <div
          className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-8 overflow-hidden">
          <Link
            href="/blog"
            className="hover:text-emerald-400 transition-colors inline-flex items-center gap-1.5 font-medium shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Blog Directory
          </Link>
          <span className="text-slate-600">/</span>
          <span className="text-slate-300 font-semibold truncate">{post.title}</span>
        </nav>

        {/* Category & Reading Metrics Pill */}
        <div className="flex flex-wrap items-center gap-2.5 mb-5">
          {post.categoryName && (
            <span className="rounded-full bg-emerald-500/10 px-3.5 py-1 text-xs font-mono font-bold text-emerald-400 border border-emerald-500/20 shadow-sm">
              {post.categoryName}
            </span>
          )}
          <span className="rounded-full bg-slate-900/90 px-3 py-1 text-xs font-mono text-slate-400 border border-slate-800 flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-emerald-400" />
            <span>5 min read</span>
          </span>
          <span className="rounded-full bg-slate-900/90 px-3 py-1 text-xs font-mono text-slate-400 border border-slate-800 flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-teal-400" />
            <span>Technical Deep Dive</span>
          </span>
        </div>

        {/* Article Headline */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
          {post.title}
        </h1>

        {/* Excerpt / Lead Summary */}
        {post.excerpt && (
          <div className="mt-5 rounded-2xl border-l-4 border-emerald-400 bg-slate-900/40 p-4 sm:p-5 text-sm sm:text-base text-slate-200 leading-relaxed font-normal">
            {post.excerpt}
          </div>
        )}

        {/* Author & Publication Metadata Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mt-8 py-4 border-y border-slate-800/80 text-xs font-mono text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 font-bold text-xs shadow-sm">
                RI
              </div>
              <div>
                <span className="font-bold text-slate-200 block">Md. Rifatul Islam</span>
                <span className="text-[11px] text-slate-500">Software Engineer</span>
              </div>
            </div>

            <span className="hidden sm:inline text-slate-700">&bull;</span>

            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-emerald-400" />
              {new Date(post.publishedAt || post.createdAt).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>

          {/* Share Article Link */}
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 px-3.5 py-1.5 text-xs text-slate-300 hover:text-white transition cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400 font-semibold">Link Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-slate-400" />
                <span>Share Article</span>
              </>
            )}
          </button>
        </div>

        {/* Featured Article Image Showcase */}
        {featuredUrl && !imageError && (
          <div className="my-8 rounded-3xl overflow-hidden border border-slate-800/80 bg-gradient-to-b from-[#0a0f1d] to-[#040711] shadow-2xl p-2 sm:p-3 relative group">
            <div className="relative rounded-2xl overflow-hidden bg-slate-950 max-h-[480px] flex items-center justify-center">
              <img
                src={featuredUrl}
                alt={post.title}
                onError={() => setImageError(true)}
                className="w-full h-auto max-h-[480px] object-contain rounded-2xl transition-transform duration-500 group-hover:scale-[1.01]"
              />
            </div>
          </div>
        )}

        {/* Article Body with High-Fidelity Markdown Rendering */}
        <div className="rounded-3xl border border-slate-800/80 bg-gradient-to-b from-[#0a0f1d] to-[#040711] p-6 sm:p-10 lg:p-12 shadow-2xl mt-8">
          <MarkdownRenderer content={post.content} />
        </div>

        {/* Article Footer & Author Card */}
        <div className="mt-12 rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 font-black text-sm shadow-md">
              RI
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white">Written by Md. Rifatul Islam</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Software Engineer specializing in .NET Core, Clean Architecture, and modern full-stack web applications.
              </p>
            </div>
          </div>

          <Link
            href="/contact"
            className="shrink-0 inline-flex items-center gap-2 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 px-5 py-2.5 text-xs font-mono font-semibold text-emerald-400 hover:text-white transition"
          >
            <span>Get in touch</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Back Navigation */}
        <div className="mt-12 text-center">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 text-xs font-mono font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Explore All Technical Articles</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
