"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Command, Menu, X } from "lucide-react";
import { portfolioService } from "@/services/portfolioService";
import { Profile } from "@/types/api";
import CommandPalette from "@/components/CommandPalette";

const navItems = [
  { label: "About", href: "/about", hash: "/#about" },
  { label: "Experience", href: "/experience", hash: "/#experience" },
  { label: "Education", href: "/education", hash: "/#education" },
  { label: "Projects", href: "/projects", hash: "/#projects" },
  { label: "Skills", href: "/skills", hash: "/#skills" },
  { label: "Achievements", href: "/achievements", hash: "/#achievements" },
  { label: "Writing", href: "/blog", hash: "/#writing" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [mobileOpenAtPath, setMobileOpenAtPath] = useState<string | null>(null);
  const mobileOpen = mobileOpenAtPath === pathname;
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstMenuLinkRef = useRef<HTMLAnchorElement>(null);
  const mobileDialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    portfolioService.getProfile().then(setProfile).catch(() => {});
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    firstMenuLinkRef.current?.focus();

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpenAtPath(null);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key === "Tab") {
        const focusableItems = mobileDialogRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled])',
        );
        if (!focusableItems?.length) return;

        const firstItem = focusableItems[0];
        const lastItem = focusableItems[focusableItems.length - 1];
        if (event.shiftKey && document.activeElement === firstItem) {
          event.preventDefault();
          lastItem.focus();
        } else if (!event.shiftKey && document.activeElement === lastItem) {
          event.preventDefault();
          firstItem.focus();
        }
      }
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileOpen]);

  if (pathname?.startsWith("/admin")) return null;

  const name = profile?.name || "Md. Rifatul Islam";
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
  const homeHref = (href: string, hash: string) => (pathname === "/" ? hash : href);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-5 lg:px-8">
        <div className="pointer-events-auto mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-3 rounded-full border border-[#dcd9cc] bg-[#f4f2e9]/95 px-3 shadow-[0_12px_40px_-22px_rgba(28,33,22,0.45)] backdrop-blur-xl sm:h-16 sm:px-5">
          <Link
            href="/"
            className="group flex min-w-0 items-center gap-2.5 rounded-full text-[#20241d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#97b94d] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4f2e9]"
            title={name}
            aria-label={`${name}, home`}
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#20241d] text-[11px] font-semibold tracking-[0.08em] text-[#eff5d2] transition-colors duration-200 group-hover:bg-[#78983c]">
              {initials || "RI"}
            </span>
            <span className="hidden max-w-[11rem] truncate text-sm font-semibold tracking-[-0.035em] sm:block">
              {name}
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-0.5 lg:flex">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={homeHref(item.href, item.hash)}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-full px-2.5 py-2 text-[11px] font-medium transition-colors duration-200 xl:px-3 xl:text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88a844] ${
                    isActive
                      ? "bg-[#e6e9d7] text-[#364424]"
                      : "text-[#686d5e] hover:bg-[#eae9df] hover:text-[#20241d]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCommandOpen(true)}
              className="hidden h-11 items-center gap-2 rounded-full border border-[#dedccf] bg-white/60 px-3 text-[#53584c] transition-colors hover:border-[#bbc69c] hover:bg-white hover:text-[#20241d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88a844] sm:flex"
              title="Search and quick actions (⌘K)"
              aria-label="Open search and quick actions"
            >
              <Command className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-[10px] font-medium">⌘K</span>
            </button>

            <Link
              href={pathname === "/" ? "/#contact" : "/contact"}
              className="hidden h-11 items-center gap-1.5 rounded-full bg-[#cce879] px-4 text-xs font-semibold text-[#20241d] transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#d8f18f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d8736] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4f2e9] sm:inline-flex"
            >
              Let&apos;s talk <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileOpenAtPath((openPath) => openPath === pathname ? null : pathname)}
              className="grid h-11 w-11 place-items-center rounded-full border border-[#dedccf] bg-white/60 text-[#30352a] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88a844] lg:hidden"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
            >
              {mobileOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          ref={mobileDialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="fixed inset-0 z-40 flex flex-col justify-between bg-[#f4f2e9] px-5 pb-7 pt-24 text-[#20241d] lg:hidden sm:px-8 sm:pt-28"
        >
          <nav aria-label="Mobile navigation" className="mx-auto w-full max-w-lg">
            <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#858a78]">
              Navigate
            </p>
            <div className="grid gap-1">
              {navItems.map((item, index) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    ref={index === 0 ? firstMenuLinkRef : undefined}
                    href={homeHref(item.href, item.hash)}
                    onClick={() => setMobileOpenAtPath(null)}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex min-h-12 items-center justify-between rounded-xl px-3 text-base font-medium tracking-[-0.03em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88a844] ${
                      isActive ? "bg-[#e6e9d7] text-[#364424]" : "text-[#51564a] hover:bg-[#ebe9df] hover:text-[#20241d]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-4 w-4 text-[#858a78]" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </nav>

          <div className="mx-auto w-full max-w-lg border-t border-[#dfddcf] pt-5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpenAtPath(null);
                  setIsCommandOpen(true);
                }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#d9d7ca] px-4 text-xs font-medium text-[#4d5345] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#88a844]"
              >
                <Command className="h-3.5 w-3.5" aria-hidden="true" /> Search
              </button>
              <Link
                href={pathname === "/" ? "/#contact" : "/contact"}
                onClick={() => setMobileOpenAtPath(null)}
                className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-[#cce879] px-4 text-xs font-semibold text-[#20241d] transition-colors hover:bg-[#d8f18f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6d8736]"
              >
                Contact <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}

      <CommandPalette
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        profile={profile}
      />
    </>
  );
}
