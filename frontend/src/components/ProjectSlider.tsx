"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { resolveMediaUrl } from "@/lib/api-client";

interface ProjectSliderProps { images: string[]; title: string; }

export default function ProjectSlider({ images, title }: ProjectSliderProps) {
  const cleanImages = [...new Set(images.filter((image) => image?.trim()))];
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = cleanImages[index % Math.max(cleanImages.length, 1)];

  useEffect(() => {
    const element = dialog.current;
    if (!expanded || !element) return;
    element.showModal();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { element.close(); document.body.style.overflow = oldOverflow; };
  }, [expanded]);

  if (!current) return null;
  const move = (delta: number) => setIndex((previous) => (previous + delta + cleanImages.length) % cleanImages.length);
  const controls = cleanImages.length > 1 ? <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full border border-black/5 bg-white/95 p-1.5 text-[#202522] shadow-sm"><button type="button" onClick={() => move(-1)} aria-label="Previous screenshot" className="grid h-10 w-10 cursor-pointer place-items-center rounded-full hover:bg-stone-100"><ChevronLeft size={18} /></button><span className="min-w-12 text-center font-mono text-xs" aria-live="polite">{index + 1} / {cleanImages.length}</span><button type="button" onClick={() => move(1)} aria-label="Next screenshot" className="grid h-10 w-10 cursor-pointer place-items-center rounded-full hover:bg-stone-100"><ChevronRight size={18} /></button></div> : null;

  return (
    <div className="mb-10">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-stone-200 bg-[#f0eee9] sm:aspect-[16/9]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={current} src={resolveMediaUrl(current)} alt={title + " — screenshot " + (index + 1)} width={1440} height={900} decoding="async" fetchPriority="high" className="h-full w-full object-contain" />
        <button type="button" onClick={() => setExpanded(true)} aria-label="Expand screenshot" className="absolute right-4 top-4 grid h-11 w-11 cursor-pointer place-items-center rounded-xl border border-black/5 bg-white/95 text-[#202522] shadow-sm hover:bg-stone-100"><Maximize2 size={18} /></button>
        {controls}
      </div>
      {cleanImages.length > 1 && <div className="mt-4 flex gap-2 overflow-x-auto p-1" aria-label="Screenshot selection">{cleanImages.map((image, imageIndex) => <button key={image} type="button" onClick={() => setIndex(imageIndex)} aria-label={"Show screenshot " + (imageIndex + 1)} aria-pressed={index === imageIndex} className={"h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 " + (index === imageIndex ? "border-[#e97935]" : "border-transparent opacity-60 hover:opacity-100")}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={resolveMediaUrl(image)} width={96} height={64} loading="lazy" decoding="async" alt="" className="h-full w-full object-cover" />
      </button>)}</div>}
      {expanded && <dialog ref={dialog} onCancel={() => setExpanded(false)} onClick={(event) => { if (event.target === event.currentTarget) setExpanded(false); }} className="fixed inset-0 m-auto h-[92dvh] w-[96vw] max-w-none border-0 bg-transparent p-4 backdrop:bg-[#202522]/90" aria-label={title + " screenshot preview"}>
        <div className="relative flex h-full items-center justify-center" onKeyDown={(event) => { if (event.key === "ArrowLeft") move(-1); if (event.key === "ArrowRight") move(1); }}>
          <button autoFocus type="button" onClick={() => setExpanded(false)} aria-label="Close screenshot preview" className="absolute right-0 top-0 z-10 grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white text-[#202522]"><X size={20} /></button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={resolveMediaUrl(current)} alt={title + " — screenshot " + (index + 1)} className="max-h-full max-w-full object-contain" />
          {controls}
        </div>
      </dialog>}
    </div>
  );
}
