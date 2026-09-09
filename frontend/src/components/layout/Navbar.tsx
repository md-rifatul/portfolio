"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, Sparkles, Command } from "lucide-react";
import { portfolioService } from "@/services/portfolioService";
import { Profile } from "@/types/api";
import CommandPalette from "@/components/CommandPalette";

const navItems = [
  { num: "01", label: "About", href: "/about", hash: "/#about" },
  { num: "02", label: "Work", href: "/experience", hash: "/#experience" },
  { num: "03", label: "Edu", href: "/education", hash: "/#education" },
  { num: "04", label: "Projects", href: "/projects", hash: "/#projects" },
  { num: "05", label: "Skills", href: "/skills", hash: "/#skills" },
  { num: "06", label: "Achievements", href: "/achievements", hash: "/#achievements" },
  { num: "07", label: "Writing", href: "/blog", hash: "/#writing" },
  { num: "08", label: "Contact", href: "/contact", hash: "/#contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  useEffect(() => {
    portfolioService
      .getProfile()
      .then(setProfile)
      .catch(() => {});
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Hide public navbar on admin pages
  if (pathname?.startsWith("/admin")) return null;

  // Derive initials from profile name
  const initials = profile?.name
    ? profile.name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join("")
    : "RI";

  return (
    <>
      <header className="fixed top-4 left-0 right-0 z-50 flex justify-center pointer-events-none px-3 sm:px-4">
        <div className="pointer-events-auto flex items-center gap-1 sm:gap-2 rounded-full border border-slate-800/80 bg-[#070b14]/85 backdrop-blur-xl px-2.5 py-1.5 shadow-2xl shadow-black/80">
          {/* Logo / Initials */}
          <Link
            href="/"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono text-xs font-bold hover:scale-105 hover:bg-emerald-500 hover:text-slate-950 transition-all duration-200"
            title={profile?.name || "Portfolio"}
          >
            {initials}
          </Link>

          <div className="hidden md:block w-[1px] h-4 bg-slate-800 mx-1" />

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={pathname === "/" ? item.hash : item.href}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono rounded-full transition-all duration-200 ${
                    isActive
                      ? "bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/80"
                  }`}
                >
                  <span className={`text-[10px] ${isActive ? "opacity-80" : "text-emerald-400/80"}`}>
                    {item.num}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="w-[1px] h-4 bg-slate-800 mx-1" />

          {/* Command Palette Trigger */}
          <button
            onClick={() => setIsCommandOpen(true)}
            className="flex items-center gap-1.5 rounded-full bg-slate-900/90 border border-slate-800 px-2.5 py-1.5 text-xs font-mono text-slate-300 hover:text-white hover:border-emerald-500/40 hover:bg-slate-800 transition shadow-sm"
            title="Search & Quick Actions (⌘K)"
          >
            <Command className="h-3 w-3 text-emerald-400" />
            <span className="hidden sm:inline text-[10px] text-slate-400">⌘K</span>
          </button>

          {/* Mobile hamburger trigger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-slate-950/90 backdrop-blur-2xl pt-24 px-6 pb-8 flex flex-col justify-between md:hidden animate-in fade-in duration-200">
          <div className="space-y-2">
            <div className="text-[11px] font-mono text-emerald-400 uppercase tracking-widest px-3 mb-3">
              Navigation Menu
            </div>
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={pathname === "/" ? item.hash : item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-mono transition ${
                    isActive
                      ? "bg-emerald-500 text-slate-950 font-bold"
                      : "text-slate-300 hover:bg-slate-900 hover:text-white border border-slate-900"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className={`text-xs ${isActive ? "text-slate-900 font-bold" : "text-emerald-400"}`}>
                      {item.num}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  <span className="text-xs">→</span>
                </Link>
              );
            })}
          </div>

          <div className="space-y-3 pt-6 border-t border-slate-800/80">
            <button
              onClick={() => {
                setMobileOpen(false);
                setIsCommandOpen(true);
              }}
              className="w-full flex items-center justify-center gap-2 rounded-2xl border border-slate-800 bg-slate-900 py-3 text-xs font-mono text-slate-200"
            >
              <Command className="h-3.5 w-3.5 text-emerald-400" />
              <span>Search & Quick Jump (⌘K)</span>
            </button>

            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-xs font-mono font-bold text-slate-950 shadow-lg shadow-emerald-500/20"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Get in Touch</span>
            </Link>
          </div>
        </div>
      )}

      {/* Command Palette Modal */}
      <CommandPalette
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        profile={profile}
      />
    </>
  );
}
