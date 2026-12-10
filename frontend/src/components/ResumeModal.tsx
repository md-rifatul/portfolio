"use client";

import { useEffect, useRef } from "react";
import { X, Download, ExternalLink, FileText } from "lucide-react";
import { resolveMediaUrl } from "@/lib/api-client";

interface ResumeModalProps { isOpen: boolean; onClose: () => void; resumeUrl?: string; name?: string; }

export function ResumeModal({ isOpen, onClose, resumeUrl, name }: ResumeModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pdfUrl = resumeUrl?.trim() ? resolveMediaUrl(resumeUrl) : "";

  useEffect(() => {
    const element = dialog.current;
    if (!element || !isOpen || !pdfUrl) return;
    element.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { element.close(); document.body.style.overflow = previousOverflow; };
  }, [isOpen, pdfUrl]);

  if (!isOpen || !pdfUrl) return null;
  return (
    <dialog ref={dialog} aria-labelledby="resume-title" onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }} className="resume-dialog fixed inset-0 m-auto h-[90dvh] max-h-[1000px] w-[calc(100%-24px)] max-w-5xl overflow-hidden rounded-2xl border border-stone-200 bg-[#faf8f5] p-0 text-[#202522] shadow-2xl backdrop:bg-[#202522]/70">
      <div className="flex h-full min-h-0 flex-col">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-white p-4 sm:p-5">
          <div className="flex min-w-0 items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#fff0e5] text-[#b24c1e]"><FileText size={19} /></span><div className="min-w-0"><h2 id="resume-title" className="!m-0 !text-base !font-semibold">{name?.trim() || "Résumé"}</h2><p className="!m-0 text-xs text-stone-500">Curriculum vitae</p></div></div>
          <div className="flex items-center gap-2">
            <a href={pdfUrl} download target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#202522] px-3 text-xs font-medium text-white"><Download size={15} /><span>Download CV</span></a>
            <a href={pdfUrl} target="_blank" rel="noopener noreferrer" aria-label="Open CV in a new tab" className="grid h-10 w-10 place-items-center rounded-lg border border-stone-200 bg-white"><ExternalLink size={16} /></a>
            <button autoFocus type="button" onClick={onClose} aria-label="Close CV preview" className="grid h-10 w-10 cursor-pointer place-items-center rounded-lg border border-stone-200 bg-white hover:bg-stone-100"><X size={18} /></button>
          </div>
        </div>
        <div className="min-h-0 flex-1 p-2 sm:p-4"><object data={pdfUrl} type="application/pdf" title={name?.trim() ? name + " curriculum vitae" : "Curriculum vitae"} className="h-full w-full rounded-lg bg-white"><div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center"><FileText size={40} className="text-[#c35c27]" /><p>Your browser can open the CV in a separate tab.</p><a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-[#202522] px-5 py-3 text-sm text-white">Open CV <ExternalLink className="ml-2 inline" size={15} /></a></div></object></div>
      </div>
    </dialog>
  );
}
