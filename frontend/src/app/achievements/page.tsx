"use client";

import { useEffect, useState } from "react";
import { resolveMediaUrl } from "@/lib/api-client";
import { portfolioService } from "@/services/portfolioService";
import { Achievement } from "@/types/api";
import { Award, ExternalLink, Calendar, Building2, Maximize2, X, Eye, Trophy, BookOpen } from "lucide-react";

interface CertificatePreview {
  url: string;
  title: string;
  organization: string;
  date?: string;
  externalUrl?: string;
  description?: string;
}

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [activePreview, setActivePreview] = useState<CertificatePreview | null>(null);
  const [activeDetail, setActiveDetail] = useState<Achievement | null>(null);

  useEffect(() => {
    portfolioService
      .getAchievements()
      .then(setAchievements)
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, [retryKey]);

  // Close preview on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActivePreview(null);
        setActiveDetail(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [retryKey]);

  const openCertificate = (ach: Achievement, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const previewUrl = ach.imageUrl || ach.certificateUrl;
    if (!previewUrl) return;

    const isPdfOrExternal =
      ach.certificateUrl &&
      (ach.certificateUrl.toLowerCase().endsWith(".pdf") ||
        (!ach.imageUrl && !ach.certificateUrl.match(/\.(jpeg|jpg|png|webp|gif)$/i)));

    if (isPdfOrExternal && !ach.imageUrl) {
      window.open(ach.certificateUrl, "_blank", "noopener,noreferrer");
      return;
    }

    setActivePreview({
      url: ach.imageUrl || ach.certificateUrl || "",
      title: ach.title,
      organization: ach.organization,
      date: ach.date ? new Date(ach.date).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : undefined,
      externalUrl: ach.certificateUrl || undefined,
      description: ach.description || undefined,
    });
  };

  const openDetailModal = (ach: Achievement) => {
    setActiveDetail(ach);
  };

  return (
    <div className="inner-page min-h-screen bg-[#faf8f5] text-stone-900 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-1.5 text-xs font-mono font-semibold text-[#b75a2b] mb-4 shadow-sm">
            <Trophy className="h-3.5 w-3.5" />
            <span>Recognitions &amp; Milestones</span>
          </div>
          <h1 className="text-4xl font-semibold text-[#202522] sm:text-5xl lg:text-6xl tracking-tight">
            Honors &amp; <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e97935] via-[#e97935] to-[#e97935]">Achievements</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-stone-600 leading-relaxed max-w-2xl mx-auto">
            Published credentials, recognition, and milestones.
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-[480px] rounded-3xl border border-stone-200 bg-white p-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="aspect-[16/10] w-full rounded-2xl bg-stone-100 skeleton-shimmer" />
                  <div className="h-4 w-1/2 rounded bg-stone-100 skeleton-shimmer" />
                  <div className="h-6 w-3/4 rounded bg-stone-100 skeleton-shimmer" />
                  <div className="h-12 w-full rounded bg-stone-100 skeleton-shimmer" />
                </div>
                <div className="h-10 w-full rounded-xl bg-stone-100 skeleton-shimmer" />
              </div>
            ))}
          </div>
        ) : loadError ? (<div className="secondary-empty" role="alert"><h2>Achievements temporarily unavailable</h2><p>Please try again in a moment.</p><button className="button button-outline" onClick={() => { setLoading(true); setLoadError(false); setRetryKey(value => value + 1); }}>Try again</button></div>) : achievements.length === 0 ? (
          <div className="rounded-3xl border border-stone-200 bg-white p-16 text-center text-stone-600 max-w-lg mx-auto">
            <Award className="h-12 w-12 text-slate-600 mx-auto mb-4" />
            <p className="font-semibold text-stone-700">No achievements published yet.</p>
            <p className="text-xs text-slate-500 mt-1">Credentials and milestones will be listed here once added.</p>
          </div>
        ) : (
          /* Achievements Uniform Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
            {achievements.map((ach) => {
              const hasCertificate = !!(ach.imageUrl || ach.certificateUrl);

              return (
                <div
                  key={ach.id}
                  className="group flex flex-col justify-between h-full rounded-3xl border border-stone-200 bg-gradient-to-b from-white to-white overflow-hidden hover:border-orange-200 hover:shadow-sm hover:shadow-stone-900/5 transition-all duration-300 relative"
                >
                  <div className="flex flex-col flex-1">
                    {/* Certificate Thumbnail Area: Clicking this opens Certificate */}
                    {ach.imageUrl ? (
                      <div
                        onClick={(e) => openCertificate(ach, e)}
                        className="relative aspect-[16/10] w-full overflow-hidden bg-stone-50 border-b border-stone-200 cursor-pointer group/thumb shrink-0"
                        title="Click to view full certificate"
                      >
                        {/* CMS media may use arbitrary storage hosts; dimensions and lazy loading prevent layout shifts. */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          width={960} height={600} loading="lazy" decoding="async"
                  src={resolveMediaUrl(ach.imageUrl)}
                          alt={ach.title}
                          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover/thumb:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-stone-100 via-stone-100/20 to-transparent opacity-60 group-hover/thumb:opacity-85 transition-opacity" />

                        {/* Interactive Zoom Overlay */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 opacity-0 group-hover/thumb:opacity-100 transition-all duration-200">
                          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e97935] text-slate-950 shadow-sm scale-90 group-hover/thumb:scale-100 transition-transform">
                            <Eye className="h-5 w-5" />
                          </span>
                          <span className="text-[11px] font-mono font-bold text-[#202522] bg-stone-50 px-3.5 py-1 rounded-full border border-stone-200 backdrop-blur-md shadow-lg">
                            Click to View Certificate
                          </span>
                        </div>
                      </div>
                    ) : null}

                    {/* Card Body: Tapping text opens full text reader modal */}
                    <div
                      onClick={() => openDetailModal(ach)}
                      className="p-6 flex flex-col flex-1 justify-between gap-3 cursor-pointer select-none hover:bg-white transition-colors"
                      title="Tap to read full description"
                    >
                      {/* Organization & Date Badges */}
                      <div className="flex items-center justify-between gap-2 text-xs font-mono h-6 shrink-0">
                        {ach.organization?.trim() && <span className="inline-flex items-center gap-1.5 font-semibold text-[#b75a2b] bg-orange-50 px-2.5 py-0.5 rounded-lg border border-orange-200 truncate max-w-[65%]">
                          <Building2 className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{ach.organization}</span>
                        </span>}
                        {ach.date && (
                          <span className="text-stone-600 flex items-center gap-1 bg-stone-50 px-2.5 py-0.5 rounded-lg border border-stone-200 text-[11px] shrink-0">
                            <Calendar className="h-3 w-3 text-slate-500" />
                            {new Date(ach.date).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                          </span>
                        )}
                      </div>

                      {/* Title with Uniform Reserved Height (2 lines) */}
                      <div className="h-14 flex items-center shrink-0">
                        <h2 className="text-base sm:text-lg font-bold text-[#202522] tracking-tight leading-snug group-hover:text-[#b75a2b] transition-colors line-clamp-2">
                          {ach.title}
                        </h2>
                      </div>

                      {/* Description with Uniform Height (3 lines) */}
                      {ach.description?.trim() && <div className="h-16 flex-1">
                        <p className="text-xs text-stone-600 leading-relaxed line-clamp-3">
                          {ach.description}
                        </p>
                      </div>}
                    </div>
                  </div>

                  {/* Card Bottom Footer: Pinned to Bottom */}
                  <div className="p-6 pt-0 shrink-0">
                    <div className="pt-4 border-t border-stone-200 flex items-center justify-between gap-2">
                      {hasCertificate ? (
                        <button
                          type="button"
                          onClick={(e) => openCertificate(ach, e)}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-stone-200 hover:border-orange-200 hover:bg-orange-50 py-2.5 px-3 text-xs font-mono font-semibold text-stone-800 hover:text-[#b75a2b] transition shadow-sm cursor-pointer"
                        >
                          <Maximize2 className="h-3.5 w-3.5 text-[#b75a2b]" />
                          <span>View Certificate</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openDetailModal(ach)}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white border border-stone-200 py-2.5 px-3 text-xs font-mono text-stone-600 hover:text-[#b75a2b] transition"
                        >
                          <BookOpen className="h-3.5 w-3.5 text-[#b75a2b]" />
                          <span>Read Full Details</span>
                        </button>
                      )}

                      {ach.certificateUrl && (
                        <a
                          href={ach.certificateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-stone-50 border border-stone-200 hover:border-orange-200 p-2.5 text-xs font-mono font-medium text-stone-600 hover:text-[#202522] transition shadow-sm"
                          title="Open External Verification Link"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ExternalLink className="h-3.5 w-3.5 text-[#b75a2b]" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* FULL DETAIL TEXT VIEWER MODAL (When tapping on text) */}
      {activeDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-50 p-4 sm:p-6  animate-fadeIn"
          onClick={() => setActiveDetail(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-2xl w-full flex flex-col bg-[#faf8f5] border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-200">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#b75a2b] bg-orange-50 px-3 py-1 rounded-lg border border-orange-200">
                    <Building2 className="h-3.5 w-3.5" />
                    <span>{activeDetail.organization}</span>
                  </span>
                  {activeDetail.date && (
                    <span className="text-stone-600 flex items-center gap-1 bg-stone-50 px-3 py-1 rounded-lg border border-stone-200">
                      <Calendar className="h-3.5 w-3.5 text-[#b75a2b]" />
                      {new Date(activeDetail.date).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                    </span>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#202522] tracking-tight leading-snug">
                  {activeDetail.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setActiveDetail(null)}
                className="rounded-xl bg-white p-2 text-stone-600 hover:text-[#202522] border border-stone-200 hover:bg-rose-500/20 hover:border-rose-500/30 hover:text-rose-400 transition"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body: Full Unabridged Text */}
            <div className="overflow-y-auto max-h-[50vh] pr-2 space-y-4">
              <div className="font-mono text-xs text-slate-500 uppercase tracking-wider">
                Full Description &amp; Recognition Summary:
              </div>
              <p className="text-sm sm:text-base text-stone-800 leading-relaxed whitespace-pre-line font-normal">
                {activeDetail.description || "No extended description provided for this recognition."}
              </p>
            </div>

            {/* Modal Footer Actions */}
            <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
              {(activeDetail.imageUrl || activeDetail.certificateUrl) && (
                <button
                  type="button"
                  onClick={() => {
                    const ach = activeDetail;
                    setActiveDetail(null);
                    openCertificate(ach);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#e97935] to-[#e97935] px-5 py-2.5 text-xs font-mono font-bold text-slate-950 hover:from-[#e97935] hover:to-[#e97935] shadow-lg shadow-stone-900/5 transition cursor-pointer"
                >
                  <Eye className="h-4 w-4" />
                  <span>View Certificate Image</span>
                </button>
              )}

              {activeDetail.certificateUrl && (
                <a
                  href={activeDetail.certificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-stone-200 hover:border-orange-200 px-4 py-2.5 text-xs font-mono font-medium text-stone-700 hover:text-[#202522] transition"
                >
                  <span>Official Verification Link</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#b75a2b]" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN CERTIFICATE LIGHTBOX MODAL (When tapping on certificate) */}
      {activePreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-50 p-4 sm:p-6  animate-fadeIn"
          onClick={() => setActivePreview(null)}
        >
          <div
            className="relative max-h-[92vh] max-w-[95vw] md:max-w-4xl w-full flex flex-col items-center bg-[#faf8f5] border border-stone-200 rounded-3xl p-4 sm:p-6 shadow-sm space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header Bar */}
            <div className="w-full flex items-center justify-between pb-3 border-b border-stone-200">
              <div className="space-y-0.5 max-w-[75%]">
                <h3 className="text-base sm:text-lg font-bold text-[#202522] truncate">{activePreview.title}</h3>
                <p className="text-xs font-mono text-[#b75a2b]">
                  {activePreview.organization} {activePreview.date ? `• ${activePreview.date}` : ""}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {activePreview.externalUrl && (
                  <a
                    href={activePreview.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-mono text-stone-700 hover:text-[#202522] border border-stone-200 hover:border-orange-200 transition"
                    title="Open Official Verification Link"
                  >
                    <span>Verify</span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#b75a2b]" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActivePreview(null)}
                  className="rounded-xl bg-white p-2 text-stone-600 hover:text-[#202522] border border-stone-200 hover:bg-rose-500/20 hover:border-rose-500/30 hover:text-rose-400 transition"
                  aria-label="Close Preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Certificate Display Image */}
            <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-50 max-h-[72vh] w-full flex items-center justify-center p-2 shadow-inner">
              {/* CMS media may use arbitrary storage hosts; dimensions and lazy loading prevent layout shifts. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                width={960} height={600} loading="lazy" decoding="async"
                  src={resolveMediaUrl(activePreview.url)}
                alt={activePreview.title}
                className="max-h-[68vh] max-w-full object-contain rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
