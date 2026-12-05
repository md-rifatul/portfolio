"use client";

import { useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import { Education } from "@/types/api";
import { GraduationCap, Calendar, School, Sparkles, BookOpen } from "lucide-react";

export default function EducationPage() {
  const [educationList, setEducationList] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    portfolioService
      .getEducation()
      .then(setEducationList)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="inner-page min-h-screen bg-[#030712] text-slate-100 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
            <Sparkles className="h-3.5 w-3.5" /> Academic Background
          </div>
          <h1 className="text-4xl font-black text-white sm:text-5xl tracking-tight">Education & Degrees</h1>
          <p className="mt-3 text-sm text-slate-400">
            University degrees, academic milestones, specialized coursework, and software foundations.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {[1, 2].map((i) => (
              <div key={i} className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-8 space-y-4">
                <div className="h-6 w-56 rounded bg-slate-800 skeleton-shimmer" />
                <div className="h-4 w-40 rounded bg-slate-800 skeleton-shimmer" />
                <div className="h-10 w-full rounded bg-slate-800 skeleton-shimmer" />
              </div>
            ))}
          </div>
        ) : educationList.length === 0 ? (
          <div className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-12 text-center text-slate-400">
            No education entries added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {educationList.map((edu) => (
              <div
                key={edu.id}
                className="rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 sm:p-8 hover:border-emerald-500/40 transition-all duration-300 shadow-xl flex flex-col justify-between"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-5 mb-5">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm flex-shrink-0">
                      <GraduationCap className="h-6 w-6" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white tracking-tight">{edu.degree}</h2>
                      <h3 className="text-sm font-semibold text-emerald-300 flex items-center gap-1.5 mt-1">
                        <School className="h-4 w-4 text-emerald-400" />
                        <span>{edu.institution}</span>
                      </h3>
                      {edu.fieldOfStudy && (
                        <p className="text-xs text-slate-400 mt-1 font-medium">{edu.fieldOfStudy}</p>
                      )}
                    </div>
                  </div>

                  <div className="text-xs font-semibold text-slate-300 bg-slate-950/80 border border-slate-800 px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-sm">
                    <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                    <span>
                      {new Date(edu.startDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })} –{" "}
                      {edu.endDate
                        ? new Date(edu.endDate).toLocaleDateString("en-US", { month: "short", year: "numeric" })
                        : "Present"}
                    </span>
                  </div>
                </div>

                {edu.description && (
                  <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">{edu.description}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
