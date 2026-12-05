"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { portfolioService } from "@/services/portfolioService";
import { resolveMediaUrl } from "@/lib/api-client";
import { Profile } from "@/types/api";
import { Mail, Phone, MapPin, Download, User, Sparkles, CheckCircle2, ArrowRight, Code2, Briefcase, Eye } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";
import { ResumeModal } from "@/components/ResumeModal";

export default function AboutPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  useEffect(() => {
    portfolioService
      .getProfile()
      .then(setProfile)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="inner-page min-h-screen bg-[#030712] text-slate-400 flex flex-col items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-400" />
          <p className="text-xs font-semibold text-slate-400">Loading professional profile...</p>
        </div>
      </div>
    );
  }

  const name = profile?.name || "";
  const title = profile?.title || "";

  return (
    <div className="inner-page min-h-screen bg-[#030712] text-slate-100 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-widest mb-2">
            <Sparkles className="h-3.5 w-3.5" /> Biography & Core Focus
          </div>
          <h1 className="text-4xl font-black text-white sm:text-5xl tracking-tight">About Me</h1>
          {title && <p className="mt-3 text-lg text-emerald-300 font-medium">{title}</p>}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Avatar & Contact Badges */}
          <div className="lg:col-span-4 rounded-3xl border border-slate-800/80 bg-slate-900/40 p-6 sm:p-8 flex flex-col items-center text-center shadow-xl">
            <div className="relative mb-6">
              <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-emerald-500/30 to-teal-500/20 blur-md" />
              <div className="relative h-44 w-44 rounded-full overflow-hidden border-2 border-emerald-500/40 shadow-2xl bg-slate-950 flex items-center justify-center">
                <img
                  src={profile?.profileImageUrl ? resolveMediaUrl(profile.profileImageUrl) : "/avatar.jpg"}
                  alt={name || "Profile Avatar"}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <h2 className="text-2xl font-bold text-white tracking-tight">{name}</h2>
            {title && <p className="text-xs font-medium text-emerald-400 mt-1">{title}</p>}

            {/* Contact Detail Badges */}
            <div className="w-full mt-6 pt-6 border-t border-slate-800/80 space-y-3 text-left text-xs">
              {profile?.email && (
                <div className="flex items-center gap-3 rounded-xl bg-slate-950/60 p-2.5 border border-slate-800/60">
                  <Mail className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                  <span className="truncate text-slate-300 font-medium">{profile.email}</span>
                </div>
              )}
              {profile?.phone && (
                <div className="flex items-center gap-3 rounded-xl bg-slate-950/60 p-2.5 border border-slate-800/60">
                  <Phone className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                  <span className="text-slate-300 font-medium">{profile.phone}</span>
                </div>
              )}
              {profile?.location && (
                <div className="flex items-center gap-3 rounded-xl bg-slate-950/60 p-2.5 border border-slate-800/60">
                  <MapPin className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                  <span className="text-slate-300 font-medium">{profile.location}</span>
                </div>
              )}
            </div>

            {/* Resume Button */}
            <button
              type="button"
              onClick={() => setIsResumeOpen(true)}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-xs font-bold text-slate-950 shadow-md shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-400 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <Eye className="h-4 w-4" /> View & Download CV
            </button>
          </div>

          {/* Right Column: Narrative Summary & Highlights */}
          <div className="lg:col-span-8 space-y-8">
            {/* Narrative Box */}
            <div className="rounded-3xl border border-slate-800/80 bg-slate-900/40 p-8 shadow-xl space-y-6">
              <h3 className="text-xl font-bold text-white border-b border-slate-800/80 pb-4 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-emerald-400" />
                <span>Professional Engineering Summary</span>
              </h3>

              <div className="text-slate-300 leading-relaxed whitespace-pre-line text-sm sm:text-base space-y-4">
                {profile?.longBio || profile?.shortBio || "Software Engineer specializing in enterprise .NET and modern web applications."}
              </div>

              {/* Core Pillars */}
              <div className="pt-6 border-t border-slate-800/80 grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3 rounded-2xl bg-slate-950/60 p-4 border border-slate-800/60">
                  <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-400 border border-emerald-500/20 mt-0.5">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Clean Architecture & DDD</h4>
                    <p className="text-[11px] text-slate-400 mt-1">Maintainable, decoupled domain models and testable business logic.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl bg-slate-950/60 p-4 border border-slate-800/60">
                  <div className="rounded-xl bg-teal-500/10 p-2 text-teal-400 border border-teal-500/20 mt-0.5">
                    <Code2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Full-Stack Delivery</h4>
                    <p className="text-[11px] text-slate-400 mt-1">End-to-end applications with Next.js, TypeScript, PostgreSQL, and EF Core.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Explore Next Shortcuts */}
            <div className="grid gap-4 sm:grid-cols-2">
              <Link
                href="/experience"
                className="group flex items-center justify-between rounded-2xl border border-slate-800/80 bg-slate-900/30 p-5 hover:border-emerald-500/40 hover:bg-slate-900/60 transition-all shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400 border border-emerald-500/20 group-hover:scale-105 transition-transform">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">Work Experience</h4>
                    <p className="text-xs text-slate-400">View engineering timeline</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
              </Link>

              <Link
                href="/skills"
                className="group flex items-center justify-between rounded-2xl border border-slate-800/80 bg-slate-900/30 p-5 hover:border-emerald-500/40 hover:bg-slate-900/60 transition-all shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-teal-500/10 p-2.5 text-teal-400 border border-teal-500/20 group-hover:scale-105 transition-transform">
                    <Code2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white group-hover:text-teal-300 transition-colors">Technical Skills</h4>
                    <p className="text-xs text-slate-400">View language proficiency</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-teal-400 group-hover:translate-x-1 transition-all" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* RESUME / CV LIGHTBOX VIEWER MODAL */}
      <ResumeModal
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
        resumeUrl={profile?.resumeUrl}
        name={profile?.name || name}
      />
    </div>
  );
}
