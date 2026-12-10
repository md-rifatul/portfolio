"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import { ApiError, resolveMediaUrl } from "@/lib/api-client";
import { BlogPost, Profile } from "@/types/api";
import { ArrowLeft, Calendar, Share2, Check, ChevronRight } from "lucide-react";
import MarkdownRenderer from "@/components/MarkdownRenderer";

export default function BlogPostDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [retryKey, setRetryKey] = useState(0);
  const requestKey = `${slug}:${retryKey}`;
  const [result, setResult] = useState<{ key: string; value: BlogPost | null; error: string }>({ key: "", value: null, error: "" });
  const loading = result.key !== requestKey;
  const post = loading ? null : result.value;
  const [copiedLink, setCopiedLink] = useState(false);
  const [shareError, setShareError] = useState("");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    let active = true;
    portfolioService.getProfile().then(value => { if (active) setProfile(value); }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    portfolioService
      .getBlogPostBySlug(slug)
      .then((value) => { if (!cancelled) setResult({ key: requestKey, value: value.isPublished ? value : null, error: "" }); })
      .catch((error: unknown) => {
        if (!cancelled) setResult({ key: requestKey, value: null, error: error instanceof ApiError && error.status === 404 ? "" : "The article couldn’t load. Please check your connection and try again." });
      });
    return () => { cancelled = true; };
  }, [slug, requestKey]);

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
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleShare = async () => {
    setShareError("");
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setShareError("Copy the address from your browser to share this article.");
    }
  };

  if (loading) {
    return (
      <div className="inner-page min-h-screen bg-[#faf8f5] text-stone-600 flex flex-col items-center justify-center p-12">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-orange-200 border-t-emerald-400 mb-3" />
        <p className="text-xs font-mono font-semibold text-stone-600">Loading engineering article...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="inner-page min-h-screen bg-[#faf8f5] text-stone-900 p-12 text-center flex flex-col items-center justify-center">
        <div role={result.error ? "alert" : undefined} className="rounded-3xl border border-stone-200 bg-white p-8 mb-6 max-w-md">
          <h1 className="text-xl font-bold text-stone-900">{result.error ? "Article temporarily unavailable" : "Article not found"}</h1>
          <p className="text-sm text-stone-600 mt-2">{result.error || "This article does not exist or has been unpublished."}</p>
          {result.error && <button type="button" onClick={() => setRetryKey((key) => key + 1)} className="mt-4 rounded-lg bg-[#202522] px-5 py-3 text-sm font-medium text-white">Try again</button>}
        </div>
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 rounded-2xl bg-white border border-stone-200 px-5 py-2.5 text-xs font-mono font-semibold text-[#b75a2b] hover:bg-stone-100 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Blog Directory
        </Link>
      </div>
    );
  }

  const featuredUrl = post.featuredImageUrl ? resolveMediaUrl(post.featuredImageUrl) : "";

  return (
    <article className="inner-page min-h-screen bg-[#faf8f5] text-stone-900 py-16 sm:py-24 relative">
      {/* Top Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-1 z-50 bg-white">
        <div
          className="h-full bg-gradient-to-r from-[#e97935] via-[#e97935] to-[#e97935] transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <div className="site-wrap">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs font-mono text-stone-600 mb-8 overflow-hidden">
          <Link
            href="/blog"
            className="hover:text-[#b75a2b] transition-colors inline-flex items-center gap-1.5 font-medium shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Blog Directory
          </Link>
          <span className="text-slate-600">/</span>
          <span className="text-stone-700 font-semibold truncate">{post.title}</span>
        </nav>

        {/* Category Pill */}
        {post.categoryName && (
          <div className="mb-5">
            <span className="rounded-full bg-orange-50 px-3.5 py-1 text-xs font-mono font-bold text-[#b75a2b] border border-orange-200 shadow-sm">
              {post.categoryName}
            </span>
          </div>
        )}

        {/* Article Headline */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#202522] leading-tight tracking-tight">
          {post.title}
        </h1>

        {/* Excerpt / Lead Summary */}
        {post.excerpt && (
          <div className="mt-5 rounded-2xl border-l-4 border-orange-200 bg-white p-4 sm:p-5 text-sm sm:text-base text-stone-800 leading-relaxed font-normal">
            {post.excerpt}
          </div>
        )}

        {/* Author & Publication Metadata Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mt-8 py-4 border-y border-stone-200 text-xs font-mono text-stone-600">
          <div className="flex flex-wrap items-center gap-4">
            {profile?.name?.trim() && <div className="flex items-center gap-2.5">
              <div>
                <span className="font-bold text-stone-800 block">{profile.name}</span>
                {profile.title?.trim() && <span className="text-[11px] text-slate-500">{profile.title}</span>}
              </div>
            </div>}

            {profile?.name?.trim() && <span className="hidden sm:inline text-slate-700">&bull;</span>}

            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#b75a2b]" />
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-stone-200 hover:border-orange-200 px-3.5 py-1.5 text-xs text-stone-700 hover:text-[#202522] transition cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#b75a2b]" />
                <span className="text-[#b75a2b] font-semibold">Link Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 text-stone-600" />
                <span>Share Article</span>
              </>
            )}
          </button>
        </div>
        {shareError && <p role="status" className="mb-4 text-sm text-stone-600">{shareError}</p>}

        {/* Featured Article Image Showcase */}
        {featuredUrl && !imageError && (
          <div className="my-8 rounded-3xl overflow-hidden border border-stone-200 bg-gradient-to-b from-white to-white shadow-sm p-2 sm:p-3 relative group">
            <div className="relative rounded-2xl overflow-hidden bg-stone-50 max-h-[480px] flex items-center justify-center">
              {/* CMS media may use arbitrary storage hosts; dimensions and lazy loading prevent layout shifts. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                width={1440} height={900} loading="eager" decoding="async"
                  src={featuredUrl}
                alt={post.title}
                onError={() => setImageError(true)}
                className="w-full h-auto max-h-[480px] object-contain rounded-2xl transition-transform duration-500 group-hover:scale-[1.01]"
              />
            </div>
          </div>
        )}

        {/* Article Body with High-Fidelity Markdown Rendering */}
        <div className="rounded-3xl border border-stone-200 bg-gradient-to-b from-white to-white p-6 sm:p-10 lg:p-12 shadow-sm mt-8">
          <div className="detail-reading-body"><MarkdownRenderer content={post.content} /></div>
        </div>

        {/* Article Footer & Author Card */}
        {profile?.name?.trim() && <div className="mt-12 rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#202522]">Written by {profile.name}</h3>
              {profile.shortBio?.trim() && <p className="text-xs text-stone-600 mt-0.5">{profile.shortBio}</p>}
            </div>
          </div>

          <Link
            href="/contact"
            className="shrink-0 inline-flex items-center gap-2 rounded-2xl bg-white border border-stone-200 hover:border-orange-200 px-5 py-2.5 text-xs font-mono font-semibold text-[#b75a2b] hover:text-[#202522] transition"
          >
            <span>Get in touch</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>}

        {/* Back Navigation */}
        <div className="mt-12 text-center">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#e97935] to-[#e97935] px-6 py-3 text-xs font-mono font-bold text-slate-950 shadow-lg shadow-stone-900/5 hover:from-[#e97935] hover:to-[#e97935] transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Explore All Technical Articles</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
