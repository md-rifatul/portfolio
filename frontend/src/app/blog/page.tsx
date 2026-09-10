"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import { BlogPost, Category } from "@/types/api";
import { Calendar, ArrowRight, BookOpen, Sparkles, Clock, Tag, Flame } from "lucide-react";

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      portfolioService.getBlogPosts().catch(() => []),
      portfolioService.getBlogCategories().catch(() => []),
    ])
      .then(([postsData, catsData]) => {
        setPosts(postsData);
        setCategories(catsData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filteredPosts =
    activeCategory === "all"
      ? posts
      : posts.filter((p) => p.categoryName?.toLowerCase() === activeCategory.toLowerCase());

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-1.5 text-xs font-mono font-semibold text-emerald-400 mb-4 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Articles &amp; Deep Dives</span>
          </div>
          <h1 className="text-4xl font-black text-white sm:text-5xl lg:text-6xl tracking-tight">
            Technical <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">Writing</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-400 leading-relaxed max-w-2xl mx-auto">
            In-depth architectural breakdowns, enterprise .NET patterns, high-performance database indexing, and modern full-stack web engineering.
          </p>

          {/* Category Filter Pills */}
          {categories.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                className={`font-mono text-xs px-4 py-2 rounded-xl transition-all cursor-pointer ${
                  activeCategory === "all"
                    ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/20"
                    : "bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                }`}
              >
                All Articles ({posts.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.name)}
                  className={`font-mono text-xs px-4 py-2 rounded-xl transition-all cursor-pointer ${
                    activeCategory === cat.name
                      ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/20"
                      : "bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-[460px] rounded-3xl border border-slate-800/80 bg-slate-900/30 p-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="aspect-[16/10] w-full rounded-2xl bg-slate-800/60 skeleton-shimmer" />
                  <div className="h-4 w-1/3 rounded bg-slate-800/60 skeleton-shimmer" />
                  <div className="h-6 w-3/4 rounded bg-slate-800/60 skeleton-shimmer" />
                  <div className="h-12 w-full rounded bg-slate-800/60 skeleton-shimmer" />
                </div>
                <div className="h-10 w-full rounded-xl bg-slate-800/60 skeleton-shimmer" />
              </div>
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-16 text-center text-slate-400 max-w-md mx-auto">
            <BookOpen className="h-12 w-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-base font-bold text-white">No articles found</h3>
            <p className="text-xs text-slate-400 mt-1">Try selecting a different category or check back soon.</p>
          </div>
        ) : (
          /* Responsive Balanced Article Grid */
          <div
            className={
              filteredPosts.length === 1
                ? "grid grid-cols-1 max-w-2xl mx-auto gap-6 sm:gap-8"
                : filteredPosts.length === 2
                ? "grid grid-cols-1 md:grid-cols-2 max-w-5xl mx-auto gap-6 sm:gap-8"
                : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
            }
          >
            {filteredPosts.map((post) => (
              <article
                key={post.id}
                className="group flex flex-col justify-between h-full rounded-3xl border border-slate-800/80 bg-gradient-to-b from-[#0a0f1d] to-[#040711] overflow-hidden hover:border-emerald-500/50 hover:shadow-2xl hover:shadow-emerald-950/30 transition-all duration-300 relative"
              >
                <Link href={`/blog/${post.slug}`} className="flex flex-col flex-1">
                  {/* Image Frame: Uniform 16:10 Aspect Ratio with dark ambient background */}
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

                    {/* Floating Badges on Image */}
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

                  {/* Card Content with Uniform Reserved Heights */}
                  <div className="p-6 flex flex-col flex-1 justify-between gap-3">
                    {/* Date */}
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

                    {/* Title (2 lines uniform height) */}
                    <div className="h-14 flex items-center shrink-0">
                      <h2 className="text-base sm:text-lg font-bold text-white group-hover:text-emerald-300 transition-colors leading-snug line-clamp-2">
                        {post.title}
                      </h2>
                    </div>

                    {/* Excerpt (3 lines uniform height) */}
                    <div className="h-16 flex-1">
                      <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                        {post.excerpt || "Detailed deep-dive and software engineering walkthrough covering architecture and practical implementation."}
                      </p>
                    </div>
                  </div>
                </Link>

                {/* Card Action Footer: Pinned at bottom */}
                <div className="p-6 pt-0 shrink-0">
                  <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between font-mono text-xs">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-emerald-400 hover:text-emerald-300 font-semibold inline-flex items-center gap-1.5 group-hover:underline"
                    >
                      <span>Read Full Article</span>
                      <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1.5 transition-transform" />
                    </Link>

                    <span className="text-[11px] text-slate-500 font-mono">
                      Deep Dive
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
