"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";

export default function PortfolioEffects() {
  const pathname = usePathname();
  const progress = useRef<HTMLDivElement>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    if (pathname.startsWith("/admin")) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const updateProgress = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const distance = document.documentElement.scrollHeight - window.innerHeight;
        if (progress.current) progress.current.style.transform = `scaleX(${distance > 0 ? Math.min(1, window.scrollY / distance) : 0})`;
        setShowBackToTop(window.scrollY > 240);
        frame = 0;
      });
    };
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();

    const seen = new WeakSet<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!reducedMotion.matches) {
          const index = Array.from(entry.target.parentElement?.children || []).indexOf(entry.target);
          entry.target.animate(
            [{ opacity: 0, transform: "translateY(22px)" }, { opacity: 1, transform: "translateY(0)" }],
            { duration: 700, delay: Math.min(index * 65, 195), easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" },
          );
        }
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.08 });
    const observeContent = () => {
      document.querySelectorAll(".reveal").forEach(element => {
        if (seen.has(element)) return;
        seen.add(element);
        observer.observe(element);
      });
      updateProgress();
    };
    observeContent();
    const mutations = new MutationObserver(observeContent);
    mutations.observe(document.getElementById("main-content") || document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [pathname]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return pathname.startsWith("/admin") ? null : <>
    <div className="reading-progress" ref={progress} aria-hidden="true" />
    <button
      type="button"
      className={`back-to-top${showBackToTop ? " is-visible" : ""}`}
      onClick={scrollToTop}
      disabled={!showBackToTop}
      aria-hidden={!showBackToTop}
      aria-label="Back to top"
      title="Back to top"
    >
      <ArrowUp size={21} strokeWidth={2} aria-hidden="true" />
    </button>
  </>;
}
