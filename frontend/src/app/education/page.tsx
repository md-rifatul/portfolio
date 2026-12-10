"use client";

import { useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import { Education } from "@/types/api";
import { GraduationCap, Calendar, School, Sparkles } from "lucide-react";

export default function EducationPage() {
  const [educationList, setEducationList] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    portfolioService
      .getEducation()
      .then(setEducationList)
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  }, [retryKey]);

  return (
    <div className="inner-page min-h-screen bg-[#faf8f5] text-stone-900 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#b75a2b] uppercase tracking-widest mb-2">
            <Sparkles className="h-3.5 w-3.5" /> Academic Background
          </div>
          <h1 className="text-4xl font-semibold text-[#202522] sm:text-5xl tracking-tight">Education & Degrees</h1>
          <p className="mt-3 text-sm text-stone-600">
            Published qualifications and academic history.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {[1, 2].map((i) => (
              <div key={i} className="rounded-3xl border border-stone-200 bg-white p-8 space-y-4">
                <div className="h-6 w-56 rounded bg-stone-100 skeleton-shimmer" />
                <div className="h-4 w-40 rounded bg-stone-100 skeleton-shimmer" />
                <div className="h-10 w-full rounded bg-stone-100 skeleton-shimmer" />
              </div>
            ))}
          </div>
        ) : loadError ? (<div className="secondary-empty" role="alert"><h2>Education temporarily unavailable</h2><p>Please try again in a moment.</p><button className="button button-outline" onClick={() => { setLoading(true); setLoadError(false); setRetryKey(value => value + 1); }}>Try again</button></div>) : educationList.length === 0 ? (
          <div className="rounded-3xl border border-stone-200 bg-white p-12 text-center text-stone-600">
            No education entries added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {educationList.map((edu) => (
              <div
                key={edu.id}
                className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 hover:border-orange-200 transition-all duration-300 shadow-sm flex flex-col justify-between"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-5 mb-5">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#b75a2b] border border-orange-200 shadow-sm flex-shrink-0">
                      <GraduationCap className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-[#202522] tracking-tight">{edu.degree}</h2>
                      <h3 className="text-sm font-semibold text-[#b75a2b] flex items-center gap-1.5 mt-1">
                        <School className="h-4 w-4 text-[#b75a2b]" />
                        <span>{edu.institution}</span>
                      </h3>
                      {edu.fieldOfStudy && (
                        <p className="text-xs text-stone-600 mt-1 font-medium">{edu.fieldOfStudy}</p>
                      )}
                    </div>
                  </div>

                  <div className="text-xs font-semibold text-stone-700 bg-stone-50 border border-stone-200 px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-sm">
                    <Calendar className="h-3.5 w-3.5 text-[#b75a2b]" />
                    <span>
                      {new Date(edu.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })} –{" "}
                      {edu.endDate
                        ? new Date(edu.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })
                        : "Present"}
                    </span>
                  </div>
                </div>

                {edu.description && (
                  <p className="text-stone-700 text-sm leading-relaxed whitespace-pre-line">{edu.description}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
