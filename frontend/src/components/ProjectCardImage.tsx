"use client";

import { useState, type MouseEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { resolveMediaUrl } from "@/lib/api-client";

interface ProjectCardImageProps {
  thumbnailUrl?: string;
  imageUrls?: string[];
  title: string;
  autoPlayInterval?: number;
}

export default function ProjectCardImage({ thumbnailUrl, imageUrls = [], title }: ProjectCardImageProps) {
  const images = [...new Set([thumbnailUrl, ...imageUrls].filter((url): url is string => Boolean(url?.trim())))];
  const [index, setIndex] = useState(0);
  const [failedUrl, setFailedUrl] = useState("");
  const currentImage = images[index % Math.max(images.length, 1)];
  if (!currentImage) return null;
  const changeImage = (direction: number, event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIndex((current) => (current + direction + images.length) % images.length);
  };

  return (
    <div className={currentImage !== failedUrl ? "project-card-preview relative aspect-[16/10] w-full overflow-hidden bg-[#f0eee9]" : "relative w-full border-b border-stone-200 bg-stone-50 px-5 py-7 text-center text-sm text-stone-600"}>
      {currentImage && currentImage !== failedUrl ? (
        // CMS images can come from arbitrary storage providers; reserve space and load only the selected screenshot.
        // eslint-disable-next-line @next/next/no-img-element
        <img key={currentImage} src={resolveMediaUrl(currentImage)} alt={title + " — screenshot " + (index + 1)} width={960} height={600} loading="lazy" decoding="async" onError={() => setFailedUrl(currentImage)} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]" />
      ) : (
        <p role="status">This screenshot could not be loaded.</p>
      )}
      {images.length > 1 && (
        <div className={`${currentImage !== failedUrl ? "absolute bottom-3 right-3" : "relative mx-auto mt-3 w-fit"} flex items-center gap-1 rounded-full border border-black/5 bg-white/95 p-1 text-[#202522] shadow-sm`}>
          <button type="button" onClick={(event) => changeImage(-1, event)} aria-label={"Previous screenshot of " + title} className="grid h-9 w-9 cursor-pointer place-items-center rounded-full hover:bg-[#f3eee8]"><ChevronLeft size={16} /></button>
          <span className="min-w-9 text-center font-mono text-[10px]" aria-live="polite">{index + 1} / {images.length}</span>
          <button type="button" onClick={(event) => changeImage(1, event)} aria-label={"Next screenshot of " + title} className="grid h-9 w-9 cursor-pointer place-items-center rounded-full hover:bg-[#f3eee8]"><ChevronRight size={16} /></button>
        </div>
      )}
    </div>
  );
}
