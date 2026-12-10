"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { resolveMediaUrl } from "@/lib/api-client";
import { portfolioService } from "@/services/portfolioService";
import { BlogPost, Category } from "@/types/api";
import { Calendar, ArrowRight, BookOpen, Sparkles } from "lucide-react";

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      portfolioService.getBlogPosts(),
      portfolioService.getBlogCategories().catch(() => []),
    ])
      .then(([postsData, catsData]) => {
        if (cancelled) return;
        setPosts(postsData.filter(post => post.isPublished));
        setCategories(catsData);
      })
      .catch(() => { if (!cancelled) setLoadError(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [retryKey]);

  const filteredPosts =
    activeCategory === "all"
      ? posts
      : posts.filter((p) => p.categoryName?.toLowerCase() === activeCategory.toLowerCase());

  return (
    <div className="inner-page min-h-screen bg-[#faf8f5] text-stone-900 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-1.5 text-xs font-mono font-semibold text-[#b75a2b] mb-4 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Articles &amp; Deep Dives</span>
          </div>
          <h1 className="text-4xl font-semibold text-[#202522] sm:text-5xl lg:text-6xl tracking-tight">
            Technical <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e97935] via-[#e97935] to-[#e97935]">Writing</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-stone-600 leading-relaxed max-w-2xl mx-auto">
            Published articles, ideas, and notes.
          </p>

          {/* Category Filter Pills */}
          {categories.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                className={`font-mono text-xs px-4 py-2 rounded-xl transition-all cursor-pointer ${
                  activeCategory === "all"
                    ? "bg-gradient-to-r from-[#e97935] to-[#e97935] text-slate-950 font-bold shadow-lg shadow-stone-900/5"
                    : "bg-white border border-stone-200 text-stone-600 hover:text-[#202522] hover:border-stone-200"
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
                      ? "bg-gradient-to-r from-[#e97935] to-[#e97935] text-slate-950 font-bold shadow-lg shadow-stone-900/5"
                      : "bg-white border border-stone-200 text-stone-600 hover:text-[#202522] hover:border-stone-200"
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
              <div key={i} className="h-[460px] rounded-3xl border border-stone-200 bg-white p-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="aspect-[16/10] w-full rounded-2xl bg-stone-100 skeleton-shimmer" />
                  <div className="h-4 w-1/3 rounded bg-stone-100 skeleton-shimmer" />
                  <div className="h-6 w-3/4 rounded bg-stone-100 skeleton-shimmer" />
                  <div className="h-12 w-full rounded bg-stone-100 skeleton-shimmer" />
                </div>
                <div className="h-10 w-full rounded-xl bg-stone-100 skeleton-shimmer" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div role="alert" className="mx-auto max-w-lg rounded-3xl border border-orange-200 bg-white p-8 text-center">
            <BookOpen className="mx-auto mb-4 h-8 w-8 text-[#b75a2b]" />
            <h2 className="text-lg font-semibold">Articles are temporarily unavailable</h2>
            <p className="mt-2 text-sm text-stone-600">Please try loading them again in a moment.</p>
            <button type="button" onClick={() => { setLoading(true); setLoadError(false); setRetryKey((key) => key + 1); }} className="mt-5 rounded-lg bg-[#202522] px-5 py-3 text-sm font-medium text-white">Try again</button>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="rounded-3xl border border-stone-200 bg-white p-16 text-center text-stone-600 max-w-md mx-auto">
            <BookOpen className="h-12 w-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-base font-bold text-[#202522]">No articles found</h3>
            <p className="text-xs text-stone-600 mt-1">Try selecting a different category or check back soon.</p>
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
                className="group flex flex-col justify-between h-full rounded-3xl border border-stone-200 bg-gradient-to-b from-white to-white overflow-hidden hover:border-orange-200 hover:shadow-sm hover:shadow-stone-900/5 transition-all duration-300 relative"
              >
                <Link href={`/blog/${post.slug}`} className="flex flex-col flex-1">
                  {/* Image Frame: Uniform 16:10 Aspect Ratio with dark ambient background */}
                  {post.featuredImageUrl?.trim() && <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-50 border-b border-stone-200 shrink-0">
                    {(
                      // CMS media may use arbitrary storage hosts; dimensions and lazy loading prevent layout shifts.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        width={960} height={600} loading="lazy" decoding="async"
                  src={resolveMediaUrl(post.featuredImageUrl)}
                        alt={post.title}
                        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-100 via-stone-100/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

                    {/* Floating Category Badge on Image */}
                    <div className="absolute top-3.5 left-3.5 flex items-center pointer-events-none">
                      {post.categoryName ? (
                        <span className="font-mono text-[11px] font-bold text-[#b75a2b] bg-stone-50 px-3 py-1 rounded-full border border-orange-200 backdrop-blur-md shadow-lg">
                          {post.categoryName}
                        </span>
                      ) : null}
                    </div>
                  </div>}

                  {/* Card Content with Uniform Reserved Heights */}
                  <div className="p-6 flex flex-col flex-1 justify-between gap-3">
                    {/* Date */}
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-500 h-5 shrink-0">
                      <Calendar className="h-3.5 w-3.5 text-stone-600" />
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
                      <h2 className="text-base sm:text-lg font-bold text-[#202522] group-hover:text-[#b75a2b] transition-colors leading-snug line-clamp-2">
                        {post.title}
                      </h2>
                    </div>

                    {/* Excerpt (3 lines uniform height) */}
                    {post.excerpt?.trim() && <div className="h-16 flex-1">
                      <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                        {post.excerpt}
                      </p>
                    </div>}
                  </div>
                </Link>

                {/* Card Action Footer: Pinned at bottom */}
                <div className="p-6 pt-0 shrink-0">
                  <div className="pt-4 border-t border-stone-200 flex items-center justify-between font-mono text-xs">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="text-[#b75a2b] hover:text-[#b75a2b] font-semibold inline-flex items-center gap-1.5 group-hover:underline"
                    >
                      <span>Read Full Article</span>
                      <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1.5 transition-transform" />
                    </Link>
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
