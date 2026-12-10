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
    <div className="project-card-gallery">
      <div className={currentImage !== failedUrl ? "project-card-preview project-image-wrap relative aspect-[16/10] w-full overflow-hidden bg-[#f0eee9]" : "relative w-full border-b border-stone-200 bg-stone-50 px-5 py-7 text-center text-sm text-stone-600"}>
        {currentImage !== failedUrl ? (
          // CMS images can come from arbitrary storage providers; reserve space and load only the selected screenshot.
          // eslint-disable-next-line @next/next/no-img-element
          <img key={currentImage} src={resolveMediaUrl(currentImage)} alt={title + " — screenshot " + (index + 1)} width={960} height={600} loading="lazy" decoding="async" onError={() => setFailedUrl(currentImage)} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]" />
        ) : (
          <p role="status">This screenshot could not be loaded.</p>
        )}
      </div>
      {images.length > 1 && (
        <div className="project-gallery-controls" role="group" aria-label={"Screenshots of " + title}>
          <button type="button" onClick={(event) => changeImage(-1, event)} aria-label={"Previous screenshot of " + title}><ChevronLeft size={16} /></button>
          <span aria-live="polite">{index + 1} / {images.length}</span>
          <button type="button" onClick={(event) => changeImage(1, event)} aria-label={"Next screenshot of " + title}><ChevronRight size={16} /></button>
        </div>
      )}
    </div>
  );
}
