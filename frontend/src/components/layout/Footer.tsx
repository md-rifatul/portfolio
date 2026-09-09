"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, ArrowUpRight, Heart, Code2 } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";
import { portfolioService } from "@/services/portfolioService";
import { Profile } from "@/types/api";

export default function Footer() {
  const pathname = usePathname();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    portfolioService
      .getProfile()
      .then(setProfile)
      .catch(() => {});
  }, []);

  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="relative z-10 w-full border-t border-slate-800/80 bg-[#02050e] pt-16 pb-12 text-slate-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12 pb-12 border-b border-slate-800/60">
          {/* Col 1: Bio & Status */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950">
                <Code2 className="h-4 w-4 font-bold" />
              </div>
              <span className="font-bold text-base text-white tracking-tight">{profile?.name || "Portfolio"}</span>
            </Link>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              {profile?.shortBio || profile?.title || "Professional Software Engineering & Full-Stack Portfolio."}
            </p>

            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>Open for full-time & consulting roles</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="md:col-span-4 grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Navigation</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/" className="hover:text-emerald-400 transition-colors">Home</Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-emerald-400 transition-colors">About</Link>
                </li>
                <li>
                  <Link href="/projects" className="hover:text-emerald-400 transition-colors">Projects</Link>
                </li>
                <li>
                  <Link href="/skills" className="hover:text-emerald-400 transition-colors">Technical Skills</Link>
                </li>
                <li>
                  <Link href="/experience" className="hover:text-emerald-400 transition-colors">Experience</Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Explore</h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href="/education" className="hover:text-emerald-400 transition-colors">Education</Link>
                </li>
                <li>
                  <Link href="/achievements" className="hover:text-emerald-400 transition-colors">Achievements</Link>
                </li>
                <li>
                  <Link href="/blog" className="hover:text-emerald-400 transition-colors">Blog & Articles</Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-emerald-400 transition-colors">Contact</Link>
                </li>
                <li>
                  <Link href="/admin/login" className="hover:text-emerald-400 transition-colors inline-flex items-center gap-1">
                    Admin Portal <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Col 3: Direct Connect */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Connect & Inquiries</h4>
            <p className="text-xs text-slate-400">Feel free to reach out directly for engineering collaborations.</p>
            <div className="flex gap-2.5 pt-1">
              {profile?.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-emerald-300 hover:border-emerald-500/40 hover:bg-slate-800 transition-all"
                  aria-label="GitHub Profile"
                >
                  <GithubIcon className="h-4 w-4" />
                </a>
              )}
              {profile?.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-emerald-300 hover:border-emerald-500/40 hover:bg-slate-800 transition-all"
                  aria-label="LinkedIn Profile"
                >
                  <LinkedinIcon className="h-4 w-4" />
                </a>
              )}
              <Link
                href="/contact"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-emerald-300 hover:border-emerald-500/40 hover:bg-slate-800 transition-all"
                aria-label="Send Message"
              >
                <Mail className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800/40 flex flex-col items-center justify-between gap-3 text-xs text-slate-400 sm:flex-row">
          <p className="flex flex-wrap items-center justify-center gap-1.5 text-center sm:text-left">
            <span>© {new Date().getFullYear()}</span>
            <span className="text-slate-600">•</span>
            <span>Developed by</span>
            <Link
              href="/about"
              className="font-semibold text-white hover:text-emerald-300 transition-colors"
            >
              {profile?.name || "Md. Rifatul Islam"}
            </Link>
            <span className="text-slate-600 hidden sm:inline">•</span>
            <span className="text-slate-500 hidden sm:inline">All rights reserved.</span>
          </p>

          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span>Engineered with</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/90 border border-slate-800 px-3 py-1 font-medium text-slate-300 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-emerald-400 font-semibold">ASP.NET Core</span>
              <span className="text-slate-600">&</span>
              <span className="text-teal-300 font-semibold">Next.js</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
