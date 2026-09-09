"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Download,
  ExternalLink,
  FileText,
  CheckCircle2,
  Eye,
  Briefcase,
  Code2,
  FolderGit2,
  Award,
  GraduationCap,
  Mail,
  Phone,
  Layers,
  Sparkles,
  ExternalLink as LinkIcon
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/Icons";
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
  const [activeTab, setActiveTab] = useState<"document" | "pdf">("document");
  const [isDownloading, setIsDownloading] = useState(false);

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

  // Use local /cv.pdf as the primary rock-solid asset, fallback to resolved resumeUrl if external
  const isExternalUrl = resumeUrl && (resumeUrl.startsWith("http://") || resumeUrl.startsWith("https://")) && !resumeUrl.includes("onrender.com");
  const pdfUrl = isExternalUrl ? resumeUrl : "/cv.pdf";
  const filename = `${name.replace(/[^a-zA-Z0-9]/g, "_")}_CV.pdf`;

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const response = await fetch(pdfUrl);
      if (!response.ok) throw new Error("Fetch failed");
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      // Fallback
      const link = document.createElement("a");
      link.href = pdfUrl;
      link.download = filename;
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/90 backdrop-blur-xl p-2 sm:p-4 md:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col w-full max-w-5xl h-[92vh] max-h-[1050px] bg-slate-900 border border-slate-700/80 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-slate-900/95 border-b border-slate-800 backdrop-blur-md z-10">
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
                  <CheckCircle2 className="h-2.5 w-2.5" /> Verified
                </span>
              </div>
              <p className="text-[11px] font-mono text-slate-400">
                Full Stack &bull; ASP.NET Core & Next.js Engineer
              </p>
            </div>
          </div>

          {/* Tab Selector & Actions */}
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-xl bg-slate-950/70 p-1 border border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab("document")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition ${
                  activeTab === "document"
                    ? "bg-emerald-500 text-slate-950 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Sparkles className="h-3 w-3" />
                <span>Interactive View</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("pdf")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition ${
                  activeTab === "pdf"
                    ? "bg-emerald-500 text-slate-950 shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <FileText className="h-3 w-3" />
                <span>PDF Embed</span>
              </button>
            </div>

            {/* Download Button */}
            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 px-4 py-2 text-xs font-mono font-bold text-slate-950 transition shadow-md shadow-emerald-500/20 hover:scale-[1.02] cursor-pointer disabled:opacity-50"
              title="Download PDF directly to your device"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isDownloading ? "Downloading..." : "Download PDF"}</span>
            </button>

            {/* Open Tab */}
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-mono font-semibold text-slate-200 hover:text-white hover:border-slate-600 transition"
              title="Open raw PDF file"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-slate-400 hover:text-white hover:border-slate-600 transition cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="relative flex-1 w-full h-full bg-slate-950 overflow-y-auto p-3 sm:p-6 scrollbar-thin scrollbar-thumb-slate-800">
          {activeTab === "document" ? (
            /* Interactive Clean Document View */
            <div className="max-w-4xl mx-auto bg-slate-900/90 border border-slate-800/90 rounded-2xl sm:rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 text-slate-200">
              {/* CV Header */}
              <div className="border-b border-slate-800 pb-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                      MD. RIFATUL ISLAM
                    </h1>
                    <p className="text-emerald-400 font-mono text-sm font-semibold mt-1">
                      Software Engineer &bull; ASP.NET Core & Full-Stack Specialist
                    </p>
                  </div>
                  <button
                    onClick={handleDownload}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2.5 text-xs font-mono font-bold text-slate-950 transition shadow-lg shadow-emerald-500/20"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download Official PDF</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-4 sm:gap-6 mt-4 pt-4 border-t border-slate-800/60 text-xs font-mono text-slate-400">
                  <a
                    href="mailto:rifatul.ism@gmail.com"
                    className="flex items-center gap-1.5 hover:text-emerald-400 transition"
                  >
                    <Mail className="h-3.5 w-3.5 text-emerald-400" />
                    <span>rifatul.ism@gmail.com</span>
                  </a>
                  <a
                    href="tel:+8801518691104"
                    className="flex items-center gap-1.5 hover:text-emerald-400 transition"
                  >
                    <Phone className="h-3.5 w-3.5 text-emerald-400" />
                    <span>+880 1518691104</span>
                  </a>
                  <a
                    href="https://github.com/md-rifatul"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 hover:text-emerald-400 transition"
                  >
                    <GithubIcon className="h-3.5 w-3.5 text-emerald-400" />
                    <span>github.com/md-rifatul</span>
                  </a>
                  <a
                    href="https://linkedin.com/in/rifatul-ism"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 hover:text-emerald-400 transition"
                  >
                    <LinkedinIcon className="h-3.5 w-3.5 text-emerald-400" />
                    <span>linkedin.com/in/rifatul-ism</span>
                  </a>
                </div>
              </div>

              {/* Technical Skills */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold font-mono text-emerald-400 uppercase tracking-wider">
                  <Code2 className="h-4 w-4" /> Technical Skills
                </div>
                <div className="grid gap-3 sm:grid-cols-2 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                    <span className="font-bold text-white block mb-1">Languages</span>
                    <span className="text-slate-300">C#, C++, C, Java, Python, JavaScript, HTML, CSS</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                    <span className="font-bold text-white block mb-1">Frameworks & Libraries</span>
                    <span className="text-slate-300">ASP.NET Core, ASP.NET Core MVC, Entity Framework Core, nUnit, Moq, Tailwind CSS</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                    <span className="font-bold text-white block mb-1">Databases</span>
                    <span className="text-slate-300">Microsoft SQL Server, PostgreSQL, MySQL, Firebase</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                    <span className="font-bold text-white block mb-1">Architecture & Concepts</span>
                    <span className="text-slate-300">OOP, Clean Architecture, Onion Architecture, Repository Pattern, Service Layer, IOC, SOLID, REST API, JWT</span>
                  </div>
                </div>
              </div>

              {/* Experience */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold font-mono text-emerald-400 uppercase tracking-wider">
                  <Briefcase className="h-4 w-4" /> Experience
                </div>
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-white text-sm">Brain Station 23</h4>
                      <p className="text-xs text-emerald-400 font-mono">Participant – Geeky Solutions Learnathon 3.0</p>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">
                      Jan 2025 &ndash; Apr 2025
                    </span>
                  </div>
                  <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-300 pt-2 leading-relaxed">
                    <li>Contributed to Team Binary Brains&apos; .NET Stack Championship win at Learnathon 3.0 by engineering Amar Tech, an e-commerce platform.</li>
                    <li>Engineered core e-commerce workflows including Shopping Cart, Checkout, Order Management, and Stripe Payment Gateway Integration.</li>
                    <li>Designed the database schema and implemented business logic following Clean Architecture and Repository Pattern, achieving 93% code coverage through unit testing.</li>
                  </ul>
                </div>
              </div>

              {/* Projects */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold font-mono text-emerald-400 uppercase tracking-wider">
                  <FolderGit2 className="h-4 w-4" /> Featured Projects
                </div>
                <div className="space-y-3">
                  {/* Project 1 */}
                  <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-white text-sm">Assignment Desk &ndash; Assignment Management System</h4>
                        <p className="text-xs text-emerald-400 font-mono">.NET 8 + Next.js</p>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">
                        Aug 2026
                      </span>
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-xs text-slate-300 pt-1 leading-relaxed">
                      <li>Full-stack assignment management platform with dedicated dashboards and role-based access for Admin, Teacher, and Student users.</li>
                      <li>Backend built with ASP.NET Core Web API (.NET 8), Clean Architecture, EF Core, PostgreSQL, Repository Pattern, JWT Authentication, and Serilog.</li>
                      <li>Frontend developed with Next.js 14, TypeScript, React Context, protected routes, and responsive CSS.</li>
                    </ul>
                  </div>

                  {/* Project 2 */}
                  <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-white text-sm">Amar Tech &ndash; E-commerce Website</h4>
                        <p className="text-xs text-emerald-400 font-mono">ASP.NET Core MVC</p>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">
                        Jan 2025 &ndash; Apr 2025
                      </span>
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-xs text-slate-300 pt-1 leading-relaxed">
                      <li>Modular e-commerce platform with Clean Architecture separating domain, application, infrastructure, and presentation layers.</li>
                      <li>Implemented scalable data access and business logic using Entity Framework Core, Repository patterns, and Stripe Payment Gateway.</li>
                    </ul>
                  </div>

                  {/* Project 3 */}
                  <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-white text-sm">Inventory Management System</h4>
                        <p className="text-xs text-emerald-400 font-mono">ASP.NET Core Razor Pages</p>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400 bg-slate-900 px-2.5 py-1 rounded-md border border-slate-800">
                        Jan 2026 &ndash; Mar 2026
                      </span>
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-xs text-slate-300 pt-1 leading-relaxed">
                      <li>Comprehensive inventory system covering Products, Categories, Suppliers, Purchase Orders, and Sales Orders with EF Core and Service Layer.</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Achievements & Education */}
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold font-mono text-emerald-400 uppercase tracking-wider">
                    <Award className="h-4 w-4" /> Achievements
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2 text-xs text-slate-300">
                    <p className="leading-relaxed">
                      &bull; <strong className="text-white">1st Place</strong> in &ldquo;Full Stack Web Development with ASP.NET Core&rdquo; course (99.5% in assignments, 100% in live test).
                    </p>
                    <p className="leading-relaxed">
                      &bull; <strong className="text-white">Ranked 6th</strong> out of 80 participants in BUBT Inter-University Programming Contest 2022.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold font-mono text-emerald-400 uppercase tracking-wider">
                    <GraduationCap className="h-4 w-4" /> Education
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1 text-xs">
                    <h4 className="font-bold text-white">Bangladesh University of Business and Technology (BUBT)</h4>
                    <p className="text-emerald-400 font-mono">B.Sc. in Computer Science and Engineering</p>
                    <div className="flex justify-between items-center text-slate-400 text-[11px] pt-2 border-t border-slate-800/60 font-mono">
                      <span>Dec 2021 &ndash; Dec 2025</span>
                      <span className="text-white font-bold">CGPA: 3.29 / 4.00</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* PDF Embed Mode */
            <div className="w-full h-full min-h-[600px] flex flex-col bg-white rounded-2xl overflow-hidden shadow-2xl">
              <iframe
                src={`${pdfUrl}#toolbar=1&navpanes=0&scrollbar=1&view=FitH`}
                className="w-full h-full flex-1 border-0"
                title="Curriculum Vitae PDF"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-2.5 bg-slate-900/95 border-t border-slate-800 text-[11px] font-mono text-slate-400 flex items-center justify-between">
          <span>Official CV &bull; Md. Rifatul Islam</span>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-emerald-400 transition cursor-pointer"
          >
            Close Viewer [Esc]
          </button>
        </div>
      </div>
    </div>
  );
};
