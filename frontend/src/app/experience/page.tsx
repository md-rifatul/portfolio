"use client";

import { useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import { Experience } from "@/types/api";
import { Calendar, Building2, Sparkles } from "lucide-react";

export default function ExperiencePage() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    portfolioService
      .getExperiences()
      .then(setExperiences)
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, [retryKey]);

  return (
    <div className="inner-page min-h-screen bg-[#faf8f5] text-stone-900 py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b75a2b] uppercase tracking-widest mb-2">
            <Sparkles className="h-3.5 w-3.5" /> Career History
          </div>
          <h1 className="text-4xl font-semibold text-[#202522] sm:text-5xl tracking-tight">Professional Experience</h1>
          <p className="mt-3 text-sm text-stone-600">
            Professional roles and responsibilities.
          </p>
        </div>

        {loading ? (
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-3xl border border-stone-200 bg-white p-8 space-y-4">
                <div className="h-5 w-48 rounded bg-stone-100 skeleton-shimmer" />
                <div className="h-4 w-32 rounded bg-stone-100 skeleton-shimmer" />
                <div className="h-12 w-full rounded bg-stone-100 skeleton-shimmer" />
              </div>
            ))}
          </div>
        ) : loadError ? (<div className="secondary-empty" role="alert"><h2>Experience temporarily unavailable</h2><p>Please try again in a moment.</p><button className="button button-outline" onClick={() => { setLoading(true); setLoadError(false); setRetryKey(value => value + 1); }}>Try again</button></div>) : experiences.length === 0 ? (
          <div className="rounded-3xl border border-stone-200 bg-white p-12 text-center text-stone-600">
            No work experience entries recorded yet.
          </div>
        ) : (
          <div className="relative border-l-2 border-stone-200 ml-4 md:ml-8 space-y-12 pl-6 md:pl-10">
            {experiences.map((exp) => (
              <div key={exp.id} className="relative group">
                {/* Timeline Glowing Node */}
                <div className="absolute -left-[33px] md:-left-[49px] top-1.5 h-6 w-6 rounded-full border-2 border-orange-200 bg-stone-50 flex items-center justify-center text-[#b75a2b] shadow-md shadow-stone-900/5">
                  <div className="h-2 w-2 rounded-full bg-[#e97935] group-hover:scale-125 transition-transform" />
                </div>

                <div className="rounded-3xl border border-stone-200 bg-white p-6 md:p-8 hover:border-orange-200 transition-all duration-300 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-200 pb-5 mb-5">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        {exp.employmentType?.trim() && <span className="text-[11px] font-bold text-[#b75a2b] uppercase tracking-wider bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
                          {exp.employmentType}
                        </span>}
                        {exp.currentlyWorking && (
                          <span className="flex items-center gap-1 text-[11px] font-bold text-[#b75a2b] bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#e97935] animate-pulse" /> Present Role
                          </span>
                        )}
                      </div>
                      <h2 className="text-2xl font-bold text-[#202522] tracking-tight">{exp.position}</h2>
                      <h3 className="text-sm font-semibold text-stone-700 flex items-center gap-1.5 mt-1">
                        <Building2 className="h-4 w-4 text-[#b75a2b]" />
                        <span>{exp.company}</span>
                      </h3>
                    </div>

                    <div className="text-xs font-semibold text-stone-700 bg-stone-50 border border-stone-200 px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-sm">
                      <Calendar className="h-3.5 w-3.5 text-[#b75a2b]" />
                      <span>
                        {new Date(exp.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })} –{" "}
                        {exp.currentlyWorking
                          ? "Present"
                          : exp.endDate
                          ? new Date(exp.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })
                          : "Present"}
                      </span>
                    </div>
                  </div>

                  <p className="text-stone-700 text-sm leading-relaxed whitespace-pre-line">{exp.description}</p>

                  {exp.technologies && exp.technologies.length > 0 && (
                    <div className="mt-6 pt-5 border-t border-stone-200 flex flex-wrap gap-2 items-center">
                      <span className="text-[11px] font-semibold text-slate-500 mr-1">Stack:</span>
                      {exp.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-xl bg-stone-50 border border-stone-200 px-3 py-1 text-xs font-medium text-stone-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
