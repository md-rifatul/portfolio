"use client";

import { useEffect, useState } from "react";
import { portfolioService } from "@/services/portfolioService";
import { Experience } from "@/types/api";
import { Briefcase, Calendar, Building2, Sparkles, CheckCircle2 } from "lucide-react";

export default function ExperiencePage() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    portfolioService
      .getExperiences()
      .then(setExperiences)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="inner-page min-h-screen bg-[#030712] text-slate-100 py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
            <Sparkles className="h-3.5 w-3.5" /> Career History
          </div>
          <h1 className="text-4xl font-black text-white sm:text-5xl tracking-tight">Professional Experience</h1>
          <p className="mt-3 text-sm text-slate-400">
            Timeline of software engineering roles, company impact, systems design, and technical leadership.
          </p>
        </div>

        {loading ? (
          <div className="space-y-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-8 space-y-4">
                <div className="h-5 w-48 rounded bg-slate-800 skeleton-shimmer" />
                <div className="h-4 w-32 rounded bg-slate-800 skeleton-shimmer" />
                <div className="h-12 w-full rounded bg-slate-800 skeleton-shimmer" />
              </div>
            ))}
          </div>
        ) : experiences.length === 0 ? (
          <div className="rounded-3xl border border-slate-800/80 bg-slate-900/30 p-12 text-center text-slate-400">
            No work experience entries recorded yet.
          </div>
        ) : (
          <div className="relative border-l-2 border-slate-800/80 ml-4 md:ml-8 space-y-12 pl-6 md:pl-10">
            {experiences.map((exp) => (
              <div key={exp.id} className="relative group">
                {/* Timeline Glowing Node */}
                <div className="absolute -left-[33px] md:-left-[49px] top-1.5 h-6 w-6 rounded-full border-2 border-emerald-400 bg-slate-950 flex items-center justify-center text-emerald-400 shadow-md shadow-emerald-500/30">
                  <div className="h-2 w-2 rounded-full bg-emerald-400 group-hover:scale-125 transition-transform" />
                </div>

                <div className="rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 md:p-8 hover:border-emerald-500/40 transition-all duration-300 shadow-xl">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-5 mb-5">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                          {exp.employmentType}
                        </span>
                        {exp.currentlyWorking && (
                          <span className="flex items-center gap-1 text-[11px] font-bold text-teal-300 bg-teal-500/10 px-2.5 py-0.5 rounded-full border border-teal-500/20">
                            <span className="h-1.5 w-1.5 rounded-full bg-teal-400 animate-pulse" /> Present Role
                          </span>
                        )}
                      </div>
                      <h2 className="text-2xl font-bold text-white tracking-tight">{exp.position}</h2>
                      <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-1.5 mt-1">
                        <Building2 className="h-4 w-4 text-emerald-400" />
                        <span>{exp.company}</span>
                      </h3>
                    </div>

                    <div className="text-xs font-semibold text-slate-300 bg-slate-950/80 border border-slate-800 px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-sm">
                      <Calendar className="h-3.5 w-3.5 text-emerald-400" />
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

                  <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">{exp.description}</p>

                  {exp.technologies && exp.technologies.length > 0 && (
                    <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-wrap gap-2 items-center">
                      <span className="text-[11px] font-semibold text-slate-500 mr-1">Stack:</span>
                      {exp.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-xl bg-slate-950 border border-slate-800 px-3 py-1 text-xs font-medium text-slate-300"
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
