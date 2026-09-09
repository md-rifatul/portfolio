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
  FileText,
  Eye,
} from "lucide-react";

interface CertificatePreview {
  url: string;
  title: string;
  organization: string;
  date?: string;
  externalUrl?: string;
}

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePreview, setActivePreview] = useState<CertificatePreview | null>(null);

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
      if (e.key === "Escape") setActivePreview(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const openCertificate = (ach: Achievement) => {
    const previewUrl = ach.imageUrl || ach.certificateUrl;
    if (!previewUrl) return;

    // If certificateUrl is a PDF or external non-image link and no imageUrl exists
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
    });
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
            <Sparkles className="h-3.5 w-3.5" /> Recognitions & Milestones
          </div>
          <h1 className="text-4xl font-black text-white sm:text-5xl tracking-tight">Honors & Achievements</h1>
          <p className="mt-3 text-sm text-slate-400">
            Hackathon awards, industry certifications, competitive programming championships, and technical recognitions.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-8 space-y-4">
                <div className="h-6 w-48 rounded bg-slate-800 skeleton-shimmer" />
                <div className="h-4 w-32 rounded bg-slate-800 skeleton-shimmer" />
                <div className="h-12 w-full rounded bg-slate-800 skeleton-shimmer" />
              </div>
            ))}
          </div>
        ) : achievements.length === 0 ? (
          <div className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-12 text-center text-slate-400">
            No achievements published yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {achievements.map((ach) => {
              const hasCertificate = !!(ach.imageUrl || ach.certificateUrl);

              return (
                <div
                  key={ach.id}
                  className="group flex flex-col sm:flex-row gap-6 rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 sm:p-7 hover:border-emerald-500/40 transition-all duration-300 shadow-xl justify-between"
                >
                  {/* Certificate Image Thumbnail with Interactive Zoom Trigger */}
                  {ach.imageUrl && (
                    <div
                      onClick={() => openCertificate(ach)}
                      className="relative h-48 w-full md:w-64 flex-shrink-0 overflow-hidden rounded-2xl bg-slate-950 border border-slate-800/80 cursor-pointer group/thumb shadow-lg"
                      title="Click to view full certificate"
                    >
                      <img
                        src={ach.imageUrl}
                        alt={ach.title}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/thumb:scale-105"
                      />
                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-black/20 to-transparent opacity-60 group-hover/thumb:opacity-90 transition-opacity" />

                      {/* Hover eye badge */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 opacity-0 group-hover/thumb:opacity-100 transition-all duration-200">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-slate-950 shadow-lg scale-90 group-hover/thumb:scale-100 transition-transform">
                          <Eye className="h-5 w-5" />
                        </span>
                        <span className="text-[11px] font-bold text-white bg-slate-950/90 px-3 py-1 rounded-full border border-slate-700/80 backdrop-blur-md">
                          View Certificate
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                          <Building2 className="h-3.5 w-3.5" /> {ach.organization}
                        </span>
                        <span className="text-xs text-slate-400 flex items-center gap-1 bg-slate-950/80 px-3 py-1 rounded-xl border border-slate-800">
                          <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                          {new Date(ach.date).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                        </span>
                      </div>

                      <h2 className="text-2xl font-bold text-white mt-3 tracking-tight">{ach.title}</h2>
                      <p className="mt-2 text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                        {ach.description}
                      </p>
                    </div>

                    {/* Certificate View & Verification Buttons */}
                    {hasCertificate && (
                      <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openCertificate(ach)}
                          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-bold text-slate-950 hover:from-emerald-400 hover:to-teal-400 shadow-md shadow-emerald-500/20 transition-all hover:scale-[1.02]"
                        >
                          <Maximize2 className="h-3.5 w-3.5" />
                          <span>View Certificate</span>
                        </button>

                        {ach.certificateUrl && (
                          <a
                            href={ach.certificateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:border-emerald-500/40 hover:text-white transition-all"
                          >
                            <span>Official Link</span>
                            <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* FULLSCREEN CERTIFICATE VIEWER LIGHTBOX MODAL */}
      {activePreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 sm:p-8 backdrop-blur-xl animate-fadeIn"
          onClick={() => setActivePreview(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-[92vw] md:max-w-4xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header Bar */}
            <div className="w-full flex items-center justify-between pb-3 px-1">
              <div>
                <h3 className="text-base font-bold text-white truncate max-w-md">{activePreview.title}</h3>
                <p className="text-xs text-emerald-400 font-medium">
                  {activePreview.organization} {activePreview.date ? `• ${activePreview.date}` : ""}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {activePreview.externalUrl && (
                  <a
                    href={activePreview.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl bg-slate-900/90 p-2 text-slate-300 hover:text-white border border-slate-800 transition"
                    title="Open Official Link"
                  >
                    <ExternalLink className="h-4 w-4 text-emerald-400" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActivePreview(null)}
                  className="rounded-xl bg-slate-900/90 p-2 text-slate-300 hover:text-white border border-slate-800 hover:bg-rose-500/20 hover:text-rose-400 transition"
                  aria-label="Close Preview"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Certificate Display Area */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/80 shadow-2xl max-h-[78vh] flex items-center justify-center p-1.5">
              <img
                src={activePreview.url}
                alt={activePreview.title}
                className="max-h-[74vh] max-w-full object-contain rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
