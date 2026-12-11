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
    let previousScrollY = window.scrollY;
    let directionStartY = previousScrollY;
    let scrollDirection = 0;
    let resetBackToTop = true;
    let hasScrollUpdate = false;
    const updateProgress = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const distance = document.documentElement.scrollHeight - window.innerHeight;
        const scrollY = Math.max(0, Math.min(window.scrollY, distance));
        const delta = scrollY - previousScrollY;
        if (progress.current) progress.current.style.transform = `scaleX(${distance > 0 ? scrollY / distance : 0})`;

        if (resetBackToTop || scrollY <= 240) {
          setShowBackToTop(false);
          directionStartY = scrollY;
          scrollDirection = 0;
          resetBackToTop = false;
        } else if (hasScrollUpdate && delta !== 0) {
          const nextDirection = Math.sign(delta);
          if (nextDirection !== scrollDirection) {
            directionStartY = previousScrollY;
            scrollDirection = nextDirection;
          }
          // Accumulate small trackpad movements, but ignore tiny direction changes.
          const directionDistance = Math.abs(scrollY - directionStartY);
          if (directionDistance >= (scrollDirection > 0 ? 16 : 10)) {
            setShowBackToTop(scrollDirection > 0);
          }
        } else if (delta !== 0) {
          directionStartY = scrollY;
          scrollDirection = 0;
        }
        previousScrollY = scrollY;
        hasScrollUpdate = false;
        frame = 0;
      });
    };
    const handleScroll = () => {
      hasScrollUpdate = true;
      updateProgress();
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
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
        // Server-rendered content in view is already painted. Do not hide it
        // again when hydration or a streamed section attaches the effects.
        if (element.getBoundingClientRect().top < window.innerHeight) return;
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
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", updateProgress);
    };
  }, [pathname]);

  const scrollToTop = () => {
    setShowBackToTop(false);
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
