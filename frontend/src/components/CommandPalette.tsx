"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  User,
  Briefcase,
  GraduationCap,
  FolderGit2,
  Cpu,
  Award,
  BookOpen,
  Mail,
  ExternalLink,
  Download,
  X,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";
import { Profile } from "@/types/api";
import { resolveMediaUrl } from "@/lib/api-client";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  profile: Profile | null;
}

export default function CommandPalette({ isOpen, onClose, profile }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) {
          onClose();
        }
      } else if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const navigationItems = [
    { label: "About Biography", icon: User, href: "/about", description: "Profile and biography" },
    { label: "Work Experience", icon: Briefcase, href: "/experience", description: "Professional timeline" },
    { label: "Education & Qualifications", icon: GraduationCap, href: "/education", description: "Academic qualifications & degrees" },
    { label: "Featured Projects", icon: FolderGit2, href: "/projects", description: "Published projects and repositories" },
    { label: "Skills & Tech Stack", icon: Cpu, href: "/skills", description: "Tools and technologies by category" },
    { label: "Achievements & Honors", icon: Award, href: "/achievements", description: "Published credentials and recognition" },
    { label: "Blog & Articles", icon: BookOpen, href: "/blog", description: "Published articles" },
    { label: "Get in Touch / Contact", icon: Mail, href: "/contact", description: "Direct message & inquiry form" },
  ];

  const actionItems = [
    ...(profile?.email
      ? [
          {
            label: `Send Email (${profile.email})`,
            icon: Mail,
            action: () => {
              window.location.assign(`mailto:${profile.email}`);
            },
            description: "Open default mail client",
          },
        ]
      : []),
    ...(profile?.resumeUrl?.trim() ? [{
      label: "Download Resume / CV",
      icon: Download,
      action: () => {
        const link = document.createElement("a");
        link.href = resolveMediaUrl(profile.resumeUrl);
        link.download = profile.name?.trim() ? `${profile.name.trim().replace(/\s+/g, "_")}_CV.pdf` : "CV.pdf";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      },
      description: "Download or view latest PDF resume",
    }] : []),
    ...(profile?.githubUrl
      ? [
          {
            label: "Visit GitHub Profile",
            icon: GithubIcon,
            action: () => {
              window.open(profile.githubUrl, "_blank");
            },
            description: "Explore open-source repositories",
          },
        ]
      : []),
    ...(profile?.linkedinUrl
      ? [
          {
            label: "Visit LinkedIn Profile",
            icon: LinkedinIcon,
            action: () => {
              window.open(profile.linkedinUrl, "_blank");
            },
            description: "Connect on LinkedIn network",
          },
        ]
      : []),
  ];

  const filteredNav = navigationItems.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase()) ||
    item.description.toLowerCase().includes(query.toLowerCase())
  );

  const filteredActions = actionItems.filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase()) ||
    item.description.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelectNav = (href: string) => {
    router.push(href);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-20 px-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="w-full max-w-xl rounded-2xl border border-slate-800 bg-[#070b14] shadow-2xl shadow-black/80 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-800/80 bg-slate-900/40">
          <Search className="h-4 w-4 text-emerald-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Type a command or search sections..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none font-mono"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-4">
          {/* Navigation Items */}
          {filteredNav.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                Navigation
              </div>
              <div className="space-y-1 mt-1">
                {filteredNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.href}
                      onClick={() => handleSelectNav(item.href)}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs hover:bg-slate-900 hover:text-white transition group border border-transparent hover:border-slate-800"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-slate-400 group-hover:text-emerald-400 group-hover:bg-emerald-500/10 border border-slate-800 group-hover:border-emerald-500/20 transition">
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-200 group-hover:text-emerald-300 font-mono">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-slate-500">{item.description}</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-600 group-hover:text-emerald-400">
                        Go →
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          {filteredActions.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                Quick Actions
              </div>
              <div className="space-y-1 mt-1">
                {filteredActions.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        item.action();
                        onClose();
                      }}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs hover:bg-slate-900 hover:text-white transition group border border-transparent hover:border-slate-800"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-slate-400 group-hover:text-emerald-400 group-hover:bg-emerald-500/10 border border-slate-800 group-hover:border-emerald-500/20 transition">
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-200 group-hover:text-emerald-300 font-mono">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-slate-500">{item.description}</div>
                        </div>
                      </div>
                      <ExternalLink className="h-3 w-3 text-slate-600 group-hover:text-emerald-400" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filteredNav.length === 0 && filteredActions.length === 0 && (
            <div className="p-8 text-center text-xs text-slate-500 font-mono">
              No matching commands found for &quot;{query}&quot;
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-800/80 bg-slate-950 text-[11px] font-mono text-slate-500">
          <span>Navigate with mouse or arrow keys</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}
