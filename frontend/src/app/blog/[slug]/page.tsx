"use client";

import { useEffect, useRef, useState, use } from "react";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import { ApiError, resolveMediaUrl } from "@/lib/api-client";
import { getArticleHeadings } from "@/lib/article-content";
import type { BlogPost, Profile } from "@/types/api";
import { ArrowLeft, ArrowUpRight, Calendar, Check, ChevronDown, Clock3, List, Share2 } from "lucide-react";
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
  const [failedImage, setFailedImage] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [activeSection, setActiveSection] = useState("");
  const mobileContents = useRef<HTMLDetailsElement>(null);
  const shareTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    portfolioService.getProfile().then(value => { if (active) setProfile(value); }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    portfolioService.getBlogPostBySlug(slug)
      .then(value => { if (!cancelled) setResult({ key: requestKey, value: value.isPublished ? value : null, error: "" }); })
      .catch((error: unknown) => {
        if (!cancelled) setResult({ key: requestKey, value: null, error: error instanceof ApiError && error.status === 404 ? "" : "The article couldn’t load. Please check your connection and try again." });
      });
    return () => { cancelled = true; };
  }, [slug, requestKey]);

  useEffect(() => () => { if (shareTimer.current) clearTimeout(shareTimer.current); }, []);

  // Keep the outline in sync with reading, including after images change the layout.
  useEffect(() => {
    if (!post) return;
    const headings = Array.from(document.querySelectorAll<HTMLElement>(".article-prose [id^='article-section-']"));
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = headings[0]?.id || "";
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > 160) break;
        current = heading.id;
      }
      setActiveSection(current);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    const body = document.querySelector(".article-main");
    if (body) observer.observe(body);
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [post]);

  const handleShare = async () => {
    setShareError("");
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      if (shareTimer.current) clearTimeout(shareTimer.current);
      shareTimer.current = setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      setShareError("Copy the address from your browser to share this article.");
    }
  };

  if (loading) {
    return <div className="inner-page article-state" role="status">
      <span className="article-loading-mark" aria-hidden="true" />
      <p>Opening the article…</p>
    </div>;
  }

  if (!post) {
    return <div className="inner-page article-state">
      <div role={result.error ? "alert" : undefined}>
        <span className="article-eyebrow">THE JOURNAL</span>
        <h1>{result.error ? "We couldn’t open this article." : "Article not found."}</h1>
        <p>{result.error || "This article does not exist or has been unpublished."}</p>
        {result.error && <button type="button" onClick={() => setRetryKey(key => key + 1)} className="article-button article-button-dark">Try again</button>}
      </div>
      <Link href="/blog" className="article-text-link"><ArrowLeft size={16} /> Back to all articles</Link>
    </div>;
  }

  const featuredUrl = post.featuredImageUrl ? resolveMediaUrl(post.featuredImageUrl) : "";
  const headings = getArticleHeadings(post.content);
  const wordCount = post.content.trim().split(/\s+/u).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 200));
  const publishedAt = post.publishedAt || post.createdAt;
  const initials = profile?.name?.trim().split(/\s+/).map(part => part[0]).filter(Boolean).slice(0, 2).join("");
  const tags = [...new Set((post.tags || []).filter(tag => tag.trim()))];
  const outlineLinks = (mobile = false) => <ol className="article-toc-list">
    {headings.map(heading => <li key={heading.id} className={heading.level > 2 ? "article-toc-nested" : undefined}>
      <a href={`#${heading.id}`} aria-current={activeSection === heading.id ? "location" : undefined}
        onClick={() => { if (mobile && mobileContents.current) mobileContents.current.open = false; }}>
        {heading.text}
      </a>
    </li>)}
  </ol>;

  return <article className="inner-page article-page" aria-labelledby="article-title">
    <div className="site-wrap">
      <nav className="article-breadcrumb" aria-label="Breadcrumb">
        <Link href="/blog"><ArrowLeft size={15} /> All articles</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{post.categoryName || "Article"}</span>
      </nav>

      <header className="article-header">
        <div className="article-kicker">
          <span className="article-eyebrow">THE ENGINEERING JOURNAL</span>
          {post.categoryName && <span className="article-category">{post.categoryName}</span>}
        </div>
        <h1 id="article-title">{post.title}</h1>
        {post.excerpt && <p className="article-lead">{post.excerpt}</p>}

        <div className="article-meta">
          {profile?.name?.trim() && <Link href="/about" className="article-byline">
            <span className="article-avatar" aria-hidden="true">{initials}</span>
            <span><strong>{profile.name}</strong>{profile.title?.trim() && <span>{profile.title}</span>}</span>
          </Link>}
          <div className="article-publication">
            <span><Calendar size={15} /><time dateTime={publishedAt}>{new Date(publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</time></span>
            <span><Clock3 size={15} />{readingMinutes} min read</span>
          </div>
          <button type="button" onClick={handleShare} className="article-button article-share" aria-live="polite">
            {copiedLink ? <Check size={15} /> : <Share2 size={15} />}
            {copiedLink ? "Link copied" : "Share article"}
          </button>
        </div>
        {shareError && <p role="status" className="article-share-error">{shareError}</p>}
      </header>

      <div className="article-layout">
        <div className="article-main">
          {headings.length > 0 && <details ref={mobileContents} className="article-mobile-contents">
            <summary><span><List size={17} /> In this article <span className="article-section-count">{headings.length}</span></span><ChevronDown size={17} /></summary>
            <nav aria-label="Article contents">{outlineLinks(true)}</nav>
          </details>}

          {featuredUrl && failedImage !== featuredUrl && <figure className="article-cover">
            {/* CMS images can come from arbitrary storage hosts; contain preserves diagrams. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={featuredUrl} width={1440} height={900} loading="eager" decoding="async"
              src={featuredUrl} alt={post.title} onError={() => setFailedImage(featuredUrl)} />
          </figure>}

          <div className="article-prose"><MarkdownRenderer content={post.content} article /></div>

          <footer className="article-endnote">
            <span className="article-end-mark" aria-hidden="true" />
            <p className="article-eyebrow">THANKS FOR READING</p>
            {profile?.name?.trim() && <div className="article-author-note">
              <span className="article-avatar" aria-hidden="true">{initials}</span>
              <div><h2>Written by {profile.name}</h2>{profile.shortBio?.trim() && <p>{profile.shortBio}</p>}</div>
            </div>}
            <div className="article-end-actions">
              <Link href="/blog" className="article-text-link"><ArrowLeft size={16} /> More articles</Link>
              {profile?.name?.trim() && <Link href="/contact" className="article-text-link">Let’s talk <ArrowUpRight size={16} /></Link>}
            </div>
          </footer>
        </div>

        <aside className="article-sidebar" aria-label="Article guide">
          <div className="article-sidebar-sticky">
            {headings.length > 0 && <nav className="article-toc" aria-labelledby="article-toc-title">
              <h2 id="article-toc-title"><List size={16} /> In this article</h2>
              {outlineLinks()}
            </nav>}
            <div className="article-sidebar-note">
              <span className="article-eyebrow">FROM THE JOURNAL</span>
              <p>Ideas, insights &amp;<br />practical engineering.</p>
              <Link href="/blog" className="article-text-link">Explore all articles <ArrowUpRight size={15} /></Link>
            </div>
            {tags.length > 0 && <div className="article-topics"><h2>Topics covered</h2><ul>{tags.map(tag => <li key={tag}>{tag}</li>)}</ul></div>}
          </div>
        </aside>
      </div>
    </div>
  </article>;
}
