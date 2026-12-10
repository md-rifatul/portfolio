"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { resolveMediaUrl } from "@/lib/api-client";
import { portfolioService } from "@/services/portfolioService";
import type { BlogPost, Category } from "@/types/api";
import { Calendar, ArrowUpRight, BookOpen } from "lucide-react";

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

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

  const filteredPosts = activeCategory === "all"
    ? posts
    : posts.filter(post => post.categoryName?.toLowerCase() === activeCategory.toLowerCase());

  return (
    <div className="inner-page writing-page">
      <div className="site-wrap">
        <header className="secondary-page-heading">
          <p className="section-eyebrow"><span />Articles &amp; deep dives</p>
          <h1>Technical <span className="writing-title-accent">writing</span></h1>
          <p className="writing-intro">Published articles, ideas, and notes on building better software.</p>
        </header>

        {categories.length > 0 && (
          <div className="writing-filters" role="group" aria-label="Filter articles by category">
            <button type="button" aria-pressed={activeCategory === "all"} onClick={() => setActiveCategory("all")}>
              All articles <span>({posts.length})</span>
            </button>
            {categories.map(category => (
              <button key={category.id} type="button" aria-pressed={activeCategory === category.name} onClick={() => setActiveCategory(category.name)}>
                {category.name}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="writing-grid" role="status" aria-label="Loading articles">
            {[1, 2].map(index => (
              <div key={index} className="writing-card writing-card-loading" aria-hidden="true">
                <div className="writing-card-media skeleton-shimmer" />
                <div className="writing-card-body">
                  <div className="writing-skeleton-line skeleton-shimmer" />
                  <div className="writing-skeleton-line writing-skeleton-title skeleton-shimmer" />
                  <div className="writing-skeleton-line skeleton-shimmer" />
                </div>
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div role="alert" className="secondary-empty writing-empty">
            <BookOpen size={30} aria-hidden="true" />
            <h2>Articles are temporarily unavailable</h2>
            <p>Please try loading them again in a moment.</p>
            <button type="button" className="button button-outline" onClick={() => { setLoading(true); setLoadError(false); setRetryKey(key => key + 1); }}>Try again</button>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="secondary-empty writing-empty" role="status">
            <BookOpen size={30} aria-hidden="true" />
            <h2>No articles found</h2>
            <p>{posts.length ? "Try selecting a different category." : "Articles have not been published yet."}</p>
            {activeCategory !== "all" && <button type="button" className="button button-outline" onClick={() => setActiveCategory("all")}>View all articles</button>}
          </div>
        ) : (
          <>
            <p className="writing-results" role="status">{filteredPosts.length} {filteredPosts.length === 1 ? "article" : "articles"}{activeCategory !== "all" ? ` in ${activeCategory}` : ""}</p>
            <div className="writing-grid">
              {filteredPosts.map(post => {
                const publishedAt = post.publishedAt || post.createdAt;
                return (
                  <article key={post.id} className="writing-card">
                    <Link href={`/blog/${post.slug}`} className="writing-card-link">
                      <div className="writing-card-media">
                        {post.featuredImageUrl?.trim() && !failedImages[post.featuredImageUrl] ? (
                          // CMS images can use arbitrary storage hosts.
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={resolveMediaUrl(post.featuredImageUrl)} alt={post.title} width={960} height={600} loading="lazy" decoding="async" onError={() => setFailedImages(current => ({ ...current, [post.featuredImageUrl]: true }))} />
                        ) : <BookOpen size={44} strokeWidth={1.2} aria-hidden="true" />}
                      </div>
                      <div className="writing-card-body">
                        <div className="writing-card-meta">
                          <time dateTime={publishedAt}><Calendar size={14} aria-hidden="true" />{new Date(publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</time>
                          {post.categoryName?.trim() && <span className="writing-card-category">{post.categoryName}</span>}
                        </div>
                        <h2>{post.title}</h2>
                        {post.excerpt?.trim() && <p className="writing-card-excerpt">{post.excerpt}</p>}
                      </div>
                      <div className="writing-card-footer"><span>Read article</span><ArrowUpRight size={18} aria-hidden="true" /></div>
                    </Link>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
