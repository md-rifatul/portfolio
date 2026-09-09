"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X, Sparkles } from "lucide-react";

interface ProjectSliderProps {
  images: string[];
  title: string;
}

export default function ProjectSlider({ images, title }: ProjectSliderProps) {
  const cleanImages = images.filter((img) => img && img.trim() !== "");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (cleanImages.length <= 1 || isPaused) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % cleanImages.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [cleanImages.length, isPaused]);

  if (cleanImages.length === 0) return null;

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % cleanImages.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + cleanImages.length) % cleanImages.length);
  };

  return (
    <div className="relative mb-10">
      {/* Main Slider Display */}
      <div
        className="relative rounded-3xl overflow-hidden border border-slate-800/80 bg-slate-950 shadow-2xl group h-80 sm:h-[480px] transition-all select-none"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Stacked Images for Smooth Crossfade & Zoom */}
        {cleanImages.map((img, i) => (
          <div
            key={img + i}
            className={`absolute inset-0 transition-all duration-700 ease-in-out ${
              i === currentIndex
                ? "opacity-100 scale-100 z-10"
                : "opacity-0 scale-105 pointer-events-none z-0"
            }`}
          >
            <img
              src={img}
              alt={`${title} screenshot ${i + 1}`}
              className="w-full h-full object-cover transition-transform duration-700 ease-out"
              loading={i === 0 ? "eager" : "lazy"}
            />
          </div>
        ))}

        {/* Gradient backdrop */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30 pointer-events-none z-10" />

        {/* Counter Badge */}
        {cleanImages.length > 1 && (
          <div className="absolute top-4 right-4 rounded-full bg-slate-950/80 px-3.5 py-1 text-xs font-semibold text-emerald-300 border border-slate-800/80 backdrop-blur-md shadow-md">
            {currentIndex + 1} / {cleanImages.length}
          </div>
        )}

        {/* Zoom Lightbox Trigger */}
        <button
          onClick={() => setLightboxOpen(true)}
          className="absolute top-4 left-4 rounded-xl bg-slate-950/80 p-2.5 text-slate-300 hover:text-white border border-slate-800/80 backdrop-blur-md transition-all shadow-md opacity-90 group-hover:opacity-100 hover:scale-105"
          title="Full Screen Preview"
          aria-label="Full Screen Preview"
        >
          <Maximize2 className="h-4 w-4" />
        </button>

        {/* Navigation Arrows */}
        {cleanImages.length > 1 && (
          <>
            <button
              onClick={prevSlide}
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-2xl bg-slate-950/80 p-3 text-white border border-slate-800/80 hover:bg-emerald-500 hover:text-slate-950 transition-all shadow-xl opacity-0 group-hover:opacity-100 hover:scale-105 backdrop-blur-md"
              aria-label="Previous screenshot"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              onClick={nextSlide}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-2xl bg-slate-950/80 p-3 text-white border border-slate-800/80 hover:bg-emerald-500 hover:text-slate-950 transition-all shadow-xl opacity-0 group-hover:opacity-100 hover:scale-105 backdrop-blur-md"
              aria-label="Next screenshot"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Bottom Pagination Dots */}
        {cleanImages.length > 1 && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full bg-slate-950/80 px-3.5 py-1.5 backdrop-blur-md border border-slate-800/80 shadow-md">
            {cleanImages.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Jump to slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === currentIndex ? "w-6 bg-emerald-400" : "w-2 bg-slate-600 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Thumbnail Strip */}
      {cleanImages.length > 1 && (
        <div className="flex gap-3 mt-4 overflow-x-auto pb-2 scrollbar-none">
          {cleanImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`relative flex-shrink-0 h-16 w-24 rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                idx === currentIndex
                  ? "border-emerald-400 shadow-md shadow-emerald-500/20 scale-105"
                  : "border-slate-800/80 opacity-60 hover:opacity-100"
              }`}
            >
              <img src={img} alt={`Thumb ${idx + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox Zoom Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-4 sm:p-8 backdrop-blur-xl">
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-6 right-6 rounded-2xl bg-slate-900/90 p-3 text-slate-300 hover:text-white border border-slate-800 transition-all hover:scale-105"
            aria-label="Close Preview"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={cleanImages[currentIndex]}
            alt={title}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl border border-slate-800 shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
