"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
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

  const name = profile?.name || "Md. Rifatul Islam";

  return (
    <footer className="relative z-10 w-full border-t border-slate-800/80 bg-[#040812] pt-14 pb-12 font-mono text-xs text-slate-400">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12 pb-10 border-b border-slate-800/80">
          {/* Col 1 */}
          <div className="md:col-span-6 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2 text-white font-bold text-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>{name}</span>
            </Link>
            <p className="text-slate-400 text-xs font-sans max-w-sm leading-relaxed">
              {profile?.shortBio || "Software Engineer specializing in scalable enterprise systems and modern web architecture."}
            </p>
            <div className="pt-2 flex items-center gap-3">
              {profile?.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-white transition"
                >
                  GitHub ↗
                </a>
              )}
              {profile?.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-slate-400 hover:text-white transition"
                >
                  LinkedIn ↗
                </a>
              )}
              <Link href="/admin/login" className="text-slate-400 hover:text-emerald-400 transition">
                CMS Portal ↗
              </Link>
            </div>
          </div>

          {/* Col 2 */}
          <div className="md:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-3">
                Index
              </div>
              <ul className="space-y-2">
                <li><Link href="/#about" className="hover:text-emerald-400 transition">About</Link></li>
                <li><Link href="/#experience" className="hover:text-emerald-400 transition">Experience</Link></li>
                <li><Link href="/#education" className="hover:text-emerald-400 transition">Education</Link></li>
                <li><Link href="/#projects" className="hover:text-emerald-400 transition">Projects</Link></li>
              </ul>
            </div>

            <div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-3">
                Explore
              </div>
              <ul className="space-y-2">
                <li><Link href="/#skills" className="hover:text-emerald-400 transition">Technical Skills</Link></li>
                <li><Link href="/#achievements" className="hover:text-emerald-400 transition">Achievements</Link></li>
                <li><Link href="/#writing" className="hover:text-emerald-400 transition">Blog & Notes</Link></li>
                <li><Link href="/#contact" className="hover:text-emerald-400 transition">Contact</Link></li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-3">
                Ecosystem
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                Built on ASP.NET Core Clean Architecture & Next.js.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400 text-center sm:text-left">
          <span>© {new Date().getFullYear()} {name} — crafted with care in Dhaka.</span>
          <span>Last updated 2026 · v2.0</span>
        </div>
      </div>
    </footer>
  );
}
