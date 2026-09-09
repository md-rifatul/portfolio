"use client";

import React, { useEffect } from "react";
import { X, Download, ExternalLink, FileText, CheckCircle2 } from "lucide-react";
import { resolveMediaUrl } from "@/lib/api-client";

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  resumeUrl?: string;
  name?: string;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({
  isOpen,
  onClose,
  resumeUrl,
  name = "Md. Rifatul Islam",
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Decide the best accessible URL (fallback to public /cv.pdf if not supplied or invalid)
  const resolvedUrl = resumeUrl ? resolveMediaUrl(resumeUrl) : "/cv.pdf";
  const filename = `${name.replace(/[^a-zA-Z0-9]/g, "_")}_CV.pdf`;

  const handleDirectDownload = async () => {
    try {
      const res = await fetch(resolvedUrl);
      if (!res.ok) throw new Error("Failed to fetch");
      const blob = await res.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      // Fallback direct link download
      const a = document.createElement("a");
      a.href = resolvedUrl;
      a.download = filename;
      a.target = "_blank";
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-2 sm:p-4 md:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col w-full max-w-5xl h-[92vh] max-h-[1000px] bg-slate-900 border border-slate-700/80 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-slate-900/90 border-b border-slate-800 backdrop-blur-md z-10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white truncate">
                  {name} &mdash; Curriculum Vitae
                </h3>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-mono font-medium text-emerald-400">
                  <CheckCircle2 className="h-2.5 w-2.5" /> PDF Preview
                </span>
              </div>
              <p className="text-[11px] font-mono text-slate-400">
                Official Resume &bull; Software Engineer
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Download Button */}
            <button
              onClick={handleDirectDownload}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-mono font-bold text-slate-950 transition-all shadow-md shadow-emerald-500/20 hover:scale-[1.02] cursor-pointer"
              title="Download PDF"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </button>

            {/* Open in New Tab */}
            <a
              href={resolvedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-mono font-semibold text-slate-200 hover:text-white hover:border-slate-600 transition cursor-pointer"
              title="Open PDF in new window"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open Tab</span>
            </a>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-slate-400 hover:text-white hover:border-slate-600 transition cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Modal Body / PDF Viewer */}
        <div className="relative flex-1 w-full h-full bg-slate-950 overflow-hidden">
          <object
            data={resolvedUrl}
            type="application/pdf"
            className="w-full h-full"
          >
            {/* Fallback iframe */}
            <iframe
              src={`${resolvedUrl}#toolbar=1&navpanes=0&scrollbar=1`}
              className="w-full h-full border-0"
              title="Curriculum Vitae"
            >
              {/* Fallback if iframe fails */}
              <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                <FileText className="h-16 w-16 text-emerald-400 mb-4 animate-bounce" />
                <h4 className="text-lg font-bold text-white mb-2">Resume Preview</h4>
                <p className="text-sm text-slate-400 max-w-md mb-6">
                  Your browser does not support embedded PDF viewing. You can download the file or open it directly in a new tab.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={handleDirectDownload}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-2.5 text-xs font-mono font-bold text-slate-950 transition"
                  >
                    <Download className="h-4 w-4" /> Download PDF
                  </button>
                  <a
                    href={resolvedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-xs font-mono font-semibold text-slate-200 hover:text-white"
                  >
                    <ExternalLink className="h-4 w-4" /> Open in New Tab
                  </a>
                </div>
              </div>
            </iframe>
          </object>
        </div>

        {/* Footer info bar */}
        <div className="px-4 py-2 bg-slate-900/95 border-t border-slate-800/80 text-[11px] font-mono text-slate-400 flex items-center justify-between">
          <span>Tip: You can zoom, print, or download this PDF directly from the viewer controls.</span>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-emerald-400 transition"
          >
            Close Viewer
          </button>
        </div>
      </div>
    </div>
  );
};
