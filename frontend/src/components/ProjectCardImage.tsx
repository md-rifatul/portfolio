"use client";

import { useState, useEffect, useCallback } from "react";
import { Code2, Images, ChevronLeft, ChevronRight } from "lucide-react";

interface ProjectCardImageProps {
  thumbnailUrl?: string;
  imageUrls?: string[];
  title: string;
  autoPlayInterval?: number;
}

export default function ProjectCardImage({
  thumbnailUrl,
  imageUrls = [],
  title,
  autoPlayInterval = 3200,
}: ProjectCardImageProps) {
  const images = [thumbnailUrl, ...imageUrls].filter(
    (img): img is string => !!img && img.trim() !== ""
  );
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  const nextSlide = useCallback((e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const prevSlide = useCallback((e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  const goToSlide = (slideIndex: number, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    setIndex(slideIndex);
  };

  // Automatic slide animation even when not hovered; pauses briefly when user hovers or interacts
  useEffect(() => {
    if (images.length <= 1 || isPaused || reducedMotion) return;

    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, autoPlayInterval);

    return () => clearInterval(interval);
  }, [images.length, isPaused, reducedMotion, autoPlayInterval]);

  if (images.length === 0) {
    return (
      <div className="project-preview-empty">
        <div className="project-preview-icon">
          <Code2 className="h-8 w-8 text-slate-500" />
        </div>
        <span>Project preview unavailable</span>
      </div>
    );
  }

  return (
    <div
      className="relative h-60 sm:h-64 w-full overflow-hidden bg-slate-950 select-none group/slider"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Stacked Images for Smooth Crossfade & Subtle Zoom Animation */}
      {images.map((img, i) => (
        <div
          key={img + i}
          className={`absolute inset-0 transition-all duration-700 ease-in-out ${
            i === index
              ? "opacity-100 scale-100 z-10"
              : "opacity-0 scale-105 pointer-events-none z-0"
          }`}
        >
          <img
            src={img}
            alt={`${title} - preview ${i + 1}`}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            loading={i === 0 ? "eager" : "lazy"}
          />
        </div>
      ))}

      {/* Ambient gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-transparent to-black/30 pointer-events-none z-10" />

      {/* Counter Badge */}
      {images.length > 1 && (
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1 rounded-full bg-slate-950/80 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 border border-slate-800/80 backdrop-blur-md shadow-md">
          <Images className="h-3 w-3" />
          <span>
            {index + 1}/{images.length}
          </span>
        </div>
      )}

      {/* Prev / Next controls on hover */}
      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous screenshot"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 rounded-full bg-slate-950/80 p-3.5 text-slate-300 hover:text-white hover:bg-emerald-500 hover:text-slate-950 border border-slate-800/80 backdrop-blur-md transition-all duration-200 opacity-100 sm:opacity-0 sm:group-hover/slider:opacity-100 sm:focus-visible:opacity-100 hover:scale-110 shadow-lg"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next screenshot"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 rounded-full bg-slate-950/80 p-3.5 text-slate-300 hover:text-white hover:bg-emerald-500 hover:text-slate-950 border border-slate-800/80 backdrop-blur-md transition-all duration-200 opacity-100 sm:opacity-0 sm:group-hover/slider:opacity-100 sm:focus-visible:opacity-100 hover:scale-110 shadow-lg"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </>
      )}

      {/* Bottom Animated Pagination Indicator Pills */}
      {images.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 rounded-full bg-slate-950/80 px-3 py-1.5 backdrop-blur-md border border-slate-800/80 shadow-md">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={(e) => goToSlide(i, e)}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === index
                  ? "w-5 bg-gradient-to-r from-emerald-400 to-teal-300 shadow-sm shadow-emerald-500/50"
                  : "w-1.5 bg-slate-600 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
