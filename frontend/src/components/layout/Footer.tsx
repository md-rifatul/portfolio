"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, MoveUpRight } from "lucide-react";
import { portfolioService } from "@/services/portfolioService";
import { Profile } from "@/types/api";

const footerLinks = [
  { label: "About", href: "/#about" },
  { label: "Experience", href: "/#experience" },
  { label: "Education", href: "/#education" },
  { label: "Projects", href: "/#projects" },
  { label: "Skills", href: "/#skills" },
  { label: "Achievements", href: "/#achievements" },
  { label: "Writing", href: "/#writing" },
  { label: "Contact", href: "/#contact" },
];

export default function Footer() {
  const pathname = usePathname();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    portfolioService.getProfile().then(setProfile).catch(() => {});
  }, []);

  if (pathname?.startsWith("/admin")) return null;

  const name = profile?.name || "Md. Rifatul Islam";
  const socials = [
    { label: "GitHub", href: profile?.githubUrl },
    { label: "LinkedIn", href: profile?.linkedinUrl },
    { label: "Website", href: profile?.websiteUrl },
    { label: "X / Twitter", href: profile?.twitterUrl },
    { label: "Facebook", href: profile?.facebookUrl },
  ].filter((social): social is { label: string; href: string } => Boolean(social.href));

  return (
    <footer className="relative z-10 border-t border-[#353a30] bg-[#20241d] text-[#edece1]">
      <div className="mx-auto max-w-[1320px] px-5 pb-6 pt-12 sm:px-8 sm:pt-16 lg:px-12">
        <div className="grid gap-12 border-b border-white/10 pb-10 md:grid-cols-12 md:gap-8 md:pb-14">
          <div className="md:col-span-5">
            <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#bdcb9e]">
              Have a project in mind?
            </p>
            <h2 className="max-w-md text-3xl font-medium tracking-[-0.055em] sm:text-4xl">
              Let&apos;s build something <span className="font-editorial text-[#cce879]">thoughtful.</span>
            </h2>
            <Link
              href="/contact"
              className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#cce879] px-5 text-xs font-semibold text-[#20241d] transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#d8f18f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eaf4c8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#20241d]"
            >
              Get in touch <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            {profile?.email && (
              <a
                href={`mailto:${profile.email}`}
                className="mt-4 block w-fit text-sm text-[#c5c9b9] underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-[#cce879] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cce879]"
              >
                {profile.email}
              </a>
            )}
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7 md:pl-8">
            <div>
              <h3 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#aab09b]">
                Explore
              </h3>
              <ul className="space-y-2.5">
                {footerLinks.slice(0, 4).map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-[#e0e1d6] transition-colors hover:text-[#cce879] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cce879]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#aab09b]">
                More
              </h3>
              <ul className="space-y-2.5">
                {footerLinks.slice(4).map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-[#e0e1d6] transition-colors hover:text-[#cce879] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cce879]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href="/admin/login"
                    className="text-sm text-[#aab09b] transition-colors hover:text-[#cce879] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cce879]"
                  >
                    CMS portal
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#aab09b]">
                Elsewhere
              </h3>
              {socials.length > 0 ? (
                <ul className="space-y-2.5">
                  {socials.map((social) => (
                    <li key={social.label}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sm text-[#e0e1d6] transition-colors hover:text-[#cce879] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cce879]"
                      >
                        {social.label}
                        <MoveUpRight className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="max-w-40 text-sm leading-relaxed text-[#aab09b]">
                  Find me through the contact page.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-5 text-[11px] text-[#aab09b] sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {name}</span>
          <Link
            href="/#top"
            className="inline-flex w-fit items-center gap-1.5 transition-colors hover:text-[#cce879] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cce879]"
          >
            Back to top <ArrowUpRight className="h-3 w-3 -rotate-45" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
