"use client";

import { useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import { Achievement } from "@/types/api";
import {
  Award,
  ExternalLink,
  Calendar,
  Building2,
  Sparkles,
  Maximize2,
  X,
  Eye,
  CheckCircle2,
  Trophy,
  BookOpen,
} from "lucide-react";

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
  const [activePreview, setActivePreview] = useState<CertificatePreview | null>(null);
  const [activeDetail, setActiveDetail] = useState<Achievement | null>(null);

  useEffect(() => {
    portfolioService
      .getAchievements()
      .then(setAchievements)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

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
  }, []);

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
    <div className="min-h-screen bg-[#030712] text-slate-100 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-1.5 text-xs font-mono font-semibold text-emerald-400 mb-4 shadow-sm">
            <Trophy className="h-3.5 w-3.5" />
            <span>Recognitions &amp; Milestones</span>
          </div>
          <h1 className="text-4xl font-black text-white sm:text-5xl lg:text-6xl tracking-tight">
            Honors &amp; <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">Achievements</span>
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-400 leading-relaxed max-w-2xl mx-auto">
            Hackathon awards, competitive programming championships, professional industry certifications, and technical milestones.
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-[480px] rounded-3xl border border-slate-800/80 bg-slate-900/30 p-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="aspect-[16/10] w-full rounded-2xl bg-slate-800/60 skeleton-shimmer" />
                  <div className="h-4 w-1/2 rounded bg-slate-800/60 skeleton-shimmer" />
                  <div className="h-6 w-3/4 rounded bg-slate-800/60 skeleton-shimmer" />
                  <div className="h-12 w-full rounded bg-slate-800/60 skeleton-shimmer" />
                </div>
                <div className="h-10 w-full rounded-xl bg-slate-800/60 skeleton-shimmer" />
              </div>
            ))}
          </div>
        ) : achievements.length === 0 ? (
          <div className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-16 text-center text-slate-400 max-w-lg mx-auto">
            <Award className="h-12 w-12 text-slate-600 mx-auto mb-4" />
            <p className="font-semibold text-slate-300">No achievements published yet.</p>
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
                  className="group flex flex-col justify-between h-full rounded-3xl border border-slate-800/80 bg-gradient-to-b from-[#0a0f1d] to-[#040711] overflow-hidden hover:border-emerald-500/50 hover:shadow-2xl hover:shadow-emerald-950/30 transition-all duration-300 relative"
                >
                  <div className="flex flex-col flex-1">
                    {/* Certificate Thumbnail Area: Clicking this opens Certificate */}
                    {ach.imageUrl ? (
                      <div
                        onClick={(e) => openCertificate(ach, e)}
                        className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950/80 border-b border-slate-800/80 cursor-pointer group/thumb shrink-0"
                        title="Click to view full certificate"
                      >
                        <img
                          src={ach.imageUrl}
                          alt={ach.title}
                          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover/thumb:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-60 group-hover/thumb:opacity-85 transition-opacity" />

                        {/* Interactive Zoom Overlay */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 opacity-0 group-hover/thumb:opacity-100 transition-all duration-200">
                          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-400 text-slate-950 shadow-xl scale-90 group-hover/thumb:scale-100 transition-transform">
                            <Eye className="h-5 w-5" />
                          </span>
                          <span className="text-[11px] font-mono font-bold text-white bg-slate-950/90 px-3.5 py-1 rounded-full border border-slate-700/80 backdrop-blur-md shadow-lg">
                            Click to View Certificate
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => openDetailModal(ach)}
                        className="relative aspect-[16/10] w-full bg-gradient-to-br from-slate-900 via-slate-900/60 to-slate-950 border-b border-slate-800/80 flex items-center justify-center p-6 shrink-0 cursor-pointer"
                      >
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-inner">
                          <Award className="h-7 w-7" />
                        </div>
                      </div>
                    )}

                    {/* Card Body: Tapping text opens full text reader modal */}
                    <div
                      onClick={() => openDetailModal(ach)}
                      className="p-6 flex flex-col flex-1 justify-between gap-3 cursor-pointer select-none hover:bg-slate-900/20 transition-colors"
                      title="Tap to read full description"
                    >
                      {/* Organization & Date Badges */}
                      <div className="flex items-center justify-between gap-2 text-xs font-mono h-6 shrink-0">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-lg border border-emerald-500/20 truncate max-w-[65%]">
                          <Building2 className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{ach.organization}</span>
                        </span>
                        {ach.date && (
                          <span className="text-slate-400 flex items-center gap-1 bg-slate-950 px-2.5 py-0.5 rounded-lg border border-slate-800 text-[11px] shrink-0">
                            <Calendar className="h-3 w-3 text-slate-500" />
                            {new Date(ach.date).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                          </span>
                        )}
                      </div>

                      {/* Title with Uniform Reserved Height (2 lines) */}
                      <div className="h-14 flex items-center shrink-0">
                        <h2 className="text-base sm:text-lg font-bold text-white tracking-tight leading-snug group-hover:text-emerald-300 transition-colors line-clamp-2">
                          {ach.title}
                        </h2>
                      </div>

                      {/* Description with Uniform Height (3 lines) + subtle tap hint */}
                      <div className="h-16 flex-1 flex flex-col justify-between">
                        <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                          {ach.description || "Milestone and recognition awarded for technical proficiency and excellence."}
                        </p>
                        <span className="text-[10px] font-mono text-emerald-400/80 hover:text-emerald-300 inline-flex items-center gap-1 pt-1 opacity-80 group-hover:opacity-100 transition">
                          <BookOpen className="h-3 w-3" />
                          <span>Tap text to read full</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom Footer: Pinned to Bottom */}
                  <div className="p-6 pt-0 shrink-0">
                    <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between gap-2">
                      {hasCertificate ? (
                        <button
                          type="button"
                          onClick={(e) => openCertificate(ach, e)}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 border border-slate-700/70 hover:border-emerald-500/50 hover:bg-emerald-500/10 py-2.5 px-3 text-xs font-mono font-semibold text-slate-200 hover:text-emerald-300 transition shadow-sm cursor-pointer"
                        >
                          <Maximize2 className="h-3.5 w-3.5 text-emerald-400" />
                          <span>View Certificate</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openDetailModal(ach)}
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 border border-slate-800 py-2.5 px-3 text-xs font-mono text-slate-400 hover:text-emerald-300 transition"
                        >
                          <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Read Full Details</span>
                        </button>
                      )}

                      {ach.certificateUrl && (
                        <a
                          href={ach.certificateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500/40 p-2.5 text-xs font-mono font-medium text-slate-400 hover:text-white transition shadow-sm"
                          title="Open External Verification Link"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 sm:p-6 backdrop-blur-2xl animate-fadeIn"
          onClick={() => setActiveDetail(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-2xl w-full flex flex-col bg-[#070b14] border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20">
                    <Building2 className="h-3.5 w-3.5" />
                    <span>{activeDetail.organization}</span>
                  </span>
                  {activeDetail.date && (
                    <span className="text-slate-400 flex items-center gap-1 bg-slate-950 px-3 py-1 rounded-lg border border-slate-800">
                      <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                      {new Date(activeDetail.date).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                    </span>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
                  {activeDetail.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setActiveDetail(null)}
                className="rounded-xl bg-slate-900 p-2 text-slate-400 hover:text-white border border-slate-800 hover:bg-rose-500/20 hover:border-rose-500/30 hover:text-rose-400 transition"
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
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed whitespace-pre-line font-normal">
                {activeDetail.description || "No extended description provided for this recognition."}
              </p>
            </div>

            {/* Modal Footer Actions */}
            <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              {(activeDetail.imageUrl || activeDetail.certificateUrl) && (
                <button
                  type="button"
                  onClick={() => {
                    const ach = activeDetail;
                    setActiveDetail(null);
                    openCertificate(ach);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2.5 text-xs font-mono font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 shadow-lg shadow-emerald-500/20 transition cursor-pointer"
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
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 px-4 py-2.5 text-xs font-mono font-medium text-slate-300 hover:text-white transition"
                >
                  <span>Official Verification Link</span>
                  <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FULLSCREEN CERTIFICATE LIGHTBOX MODAL (When tapping on certificate) */}
      {activePreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 sm:p-6 backdrop-blur-2xl animate-fadeIn"
          onClick={() => setActivePreview(null)}
        >
          <div
            className="relative max-h-[92vh] max-w-[95vw] md:max-w-4xl w-full flex flex-col items-center bg-[#070b14] border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header Bar */}
            <div className="w-full flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="space-y-0.5 max-w-[75%]">
                <h3 className="text-base sm:text-lg font-bold text-white truncate">{activePreview.title}</h3>
                <p className="text-xs font-mono text-emerald-400">
                  {activePreview.organization} {activePreview.date ? `• ${activePreview.date}` : ""}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {activePreview.externalUrl && (
                  <a
                    href={activePreview.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-300 hover:text-white border border-slate-800 hover:border-emerald-500/40 transition"
                    title="Open Official Verification Link"
                  >
                    <span>Verify</span>
                    <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActivePreview(null)}
                  className="rounded-xl bg-slate-900 p-2 text-slate-400 hover:text-white border border-slate-800 hover:bg-rose-500/20 hover:border-rose-500/30 hover:text-rose-400 transition"
                  aria-label="Close Preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Certificate Display Image */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-950 max-h-[72vh] w-full flex items-center justify-center p-2 shadow-inner">
              <img
                src={activePreview.url}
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
