"use client";

import React, { useState } from "react";
import { Check, Copy, Terminal, ExternalLink, Info, AlertTriangle, Lightbulb, CheckCircle2 } from "lucide-react";
import { getArticleHeadings, getMarkdownBlocks, getMarkdownHeading } from "@/lib/article-content";

interface MarkdownRendererProps {
  content: string;
  article?: boolean;
}

export default function MarkdownRenderer({ content, article = false }: MarkdownRendererProps) {
  if (!content) return null;
  const articleHeadings = article ? getArticleHeadings(content) : [];
  let headingIndex = 0;
  const headingAttributes = () => article ? { id: articleHeadings[headingIndex++]?.id, "data-article-heading": true } : {};
  const MainHeading = article ? "h2" : "h1";

  const renderFormattedText = (text: string) => {
    const lines = text.split("\n");
    const elements: React.ReactNode[] = [];
    let inList: { type: "ul" | "ol"; items: string[] } | null = null;
    let inTable: string[] | null = null;
    let inBlockquote: string[] | null = null;

    const flushList = () => {
      if (!inList) return;
      if (inList.type === "ul") {
        elements.push(
          <div key={`ul-${elements.length}`} className="markdown-list my-6 space-y-2.5 bg-white border border-stone-200 rounded-2xl p-5 shadow-sm">
            {inList.items.map((item, idx) => (
              <div key={idx} className="flex items-start gap-3 text-stone-800 text-sm sm:text-base leading-relaxed">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-50 border border-orange-200 text-[#b75a2b] mt-0.5 shadow-sm">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </span>
                <span className="pt-0.5">{renderInlineStyles(item)}</span>
              </div>
            ))}
          </div>
        );
      } else {
        elements.push(
          <div key={`ol-${elements.length}`} className="markdown-list my-6 space-y-2.5 bg-white border border-stone-200 rounded-2xl p-5 shadow-sm">
            {inList.items.map((item, idx) => (
              <div key={idx} className="flex items-start gap-3 text-stone-800 text-sm sm:text-base leading-relaxed">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-[#e97935] to-[#e97935] text-slate-950 text-[11px] font-mono font-semibold mt-0.5 shadow-sm">
                  {idx + 1}
                </span>
                <span className="pt-0.5">{renderInlineStyles(item)}</span>
              </div>
            ))}
          </div>
        );
      }
      inList = null;
    };

    const flushTable = () => {
      if (!inTable || inTable.length === 0) return;
      const rows = inTable
        .map((r) =>
          r
            .trim()
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((c) => c.trim())
        )
        .filter((r) => r.length > 0 && !r.every((c) => c.match(/^:?-+:?$/)));

      if (rows.length > 0) {
        const header = rows[0];
        const bodyRows = rows.slice(1);

        elements.push(
          <div key={`table-${elements.length}`} className="markdown-table-scroll my-8 overflow-x-auto rounded-2xl border border-stone-200 bg-[#faf8f5] shadow-sm" tabIndex={0} role="region" aria-label="Scrollable article table">
            <table className="w-full text-left text-xs sm:text-sm text-stone-700 divide-y divide-stone-200">
              <thead className="bg-white font-mono text-[#b75a2b] uppercase tracking-wider text-[11px]">
                <tr>
                  {header.map((col, cIdx) => (
                    <th key={cIdx} className="px-5 py-3.5 font-bold">
                      {renderInlineStyles(col)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 font-normal">
                {bodyRows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-white transition-colors">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-5 py-3.5">
                        {renderInlineStyles(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      inTable = null;
    };

    const flushBlockquote = () => {
      if (!inBlockquote || inBlockquote.length === 0) return;
      const quoteText = inBlockquote.join("\n");
      const isTip = quoteText.toLowerCase().includes("[!tip]");
      const isImportant = quoteText.toLowerCase().includes("[!important]") || quoteText.toLowerCase().includes("[!warning]");

      const cleanedText = quoteText.replace(/\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/gi, "").trim();

      elements.push(
        <div
          key={`quote-${elements.length}`}
          className={`markdown-callout my-7 rounded-2xl p-5 sm:p-6 border text-sm sm:text-base leading-relaxed flex items-start gap-4 shadow-sm ${
            isTip
              ? "bg-orange-50 border-orange-200 text-[#b75a2b]"
              : isImportant
              ? "bg-orange-50 border-amber-500/40 text-amber-900"
              : "bg-white border-stone-200 text-stone-800"
          }`}
        >
          {isTip ? (
            <Lightbulb className="h-5 w-5 text-[#b75a2b] shrink-0 mt-0.5" />
          ) : isImportant ? (
            <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
          ) : (
            <Info className="h-5 w-5 text-[#b75a2b] shrink-0 mt-0.5" />
          )}
          <div className="flex-1 whitespace-pre-line leading-relaxed font-normal">{renderInlineStyles(cleanedText)}</div>
        </div>
      );
      inBlockquote = null;
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      // Horizontal rule
      if (trimmed.match(/^(---|___|\*\*\*)$/)) {
        flushList();
        flushTable();
        flushBlockquote();
        elements.push(
          <div key={`hr-${i}`} className="my-10 flex items-center justify-center">
            <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-slate-700 to-transparent" />
          </div>
        );
        continue;
      }

      // Explicit Headings (#, ##, ###)
      if (trimmed.startsWith("#")) {
        flushList();
        flushTable();
        flushBlockquote();
        if (trimmed.startsWith("#### ")) {
          elements.push(
            <h4 key={`h4-${i}`} {...headingAttributes()} className="text-base sm:text-lg font-bold text-[#202522] mt-8 mb-3 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#e97935]" />
              <span>{renderInlineStyles(trimmed.replace(/^####\s+/, ""))}</span>
            </h4>
          );
        } else if (trimmed.startsWith("### ")) {
          elements.push(
            <h3 key={`h3-${i}`} {...headingAttributes()} className="text-lg sm:text-xl font-bold text-[#202522] mt-10 mb-3 tracking-tight border-b border-stone-200 pb-2.5 flex items-center gap-2">
              <span className="h-2.5 w-1 bg-[#e97935] rounded-full" />
              <span>{renderInlineStyles(trimmed.replace(/^###\s+/, ""))}</span>
            </h3>
          );
        } else if (trimmed.startsWith("## ")) {
          elements.push(
            <h2 key={`h2-${i}`} {...headingAttributes()} className="text-xl sm:text-2xl lg:text-3xl font-semibold text-[#202522] mt-12 mb-4 tracking-tight flex items-center gap-3">
              <span className="inline-block w-3 h-7 bg-gradient-to-b from-[#e97935] to-[#e97935] rounded-full" />
              <span>{renderInlineStyles(trimmed.replace(/^##\s+/, ""))}</span>
            </h2>
          );
        } else if (trimmed.startsWith("# ")) {
          elements.push(
            <MainHeading key={`h1-${i}`} {...headingAttributes()} className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#202522] mt-12 mb-5 tracking-tight">
              {renderInlineStyles(trimmed.replace(/^#\s+/, ""))}
            </MainHeading>
          );
        }
        continue;
      }

      // Implicit Headings: Questions or Short Section Titles (e.g. "What is Clean Architecture?", "Core Principles:")
      const isQuestionOrSectionTitle = getMarkdownHeading(trimmed) !== null;

      if (isQuestionOrSectionTitle) {
        flushList();
        flushTable();
        flushBlockquote();
        elements.push(
          <h3 key={`auto-h3-${i}`} {...headingAttributes()} className="text-lg sm:text-xl font-bold text-[#202522] mt-10 mb-3 tracking-tight border-b border-stone-200 pb-2.5 flex items-center gap-2.5">
            <span className="h-2.5 w-1 bg-[#e97935] rounded-full shrink-0" />
            <span>{renderInlineStyles(trimmed)}</span>
          </h3>
        );
        continue;
      }

      // Blockquotes
      if (trimmed.startsWith(">")) {
        flushList();
        flushTable();
        if (!inBlockquote) inBlockquote = [];
        inBlockquote.push(trimmed.replace(/^>\s?/, ""));
        continue;
      } else if (inBlockquote) {
        flushBlockquote();
      }

      // Tables
      if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
        flushList();
        flushBlockquote();
        if (!inTable) inTable = [];
        inTable.push(trimmed);
        continue;
      } else if (inTable) {
        flushTable();
      }

      // Unordered Lists
      if (trimmed.match(/^[-*]\s+/)) {
        flushTable();
        flushBlockquote();
        if (!inList || inList.type !== "ul") {
          flushList();
          inList = { type: "ul", items: [] };
        }
        inList.items.push(trimmed.replace(/^[-*]\s+/, ""));
        continue;
      }

      // Ordered Lists
      if (trimmed.match(/^\d+\.\s+/)) {
        flushTable();
        flushBlockquote();
        if (!inList || inList.type !== "ol") {
          flushList();
          inList = { type: "ol", items: [] };
        }
        inList.items.push(trimmed.replace(/^\d+\.\s+/, ""));
        continue;
      }

      // Regular line
      flushList();
      flushTable();
      flushBlockquote();

      if (trimmed.length > 0) {
        elements.push(
          <p key={`p-${i}`} className="text-stone-700 text-sm sm:text-base leading-relaxed sm:leading-8 my-4 font-normal">
            {renderInlineStyles(line)}
          </p>
        );
      }
    }

    flushList();
    flushTable();
    flushBlockquote();

    return elements;
  };

  // Helper for inline bold, italic, inline code, and links
  const renderInlineStyles = (text: string): React.ReactNode => {
    const parts = text.split(/(`[^`]+`)/g);

    return parts.map((part, pIdx) => {
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code
            key={pIdx}
            className="rounded-md bg-white border border-orange-200 px-2 py-0.5 font-mono text-xs text-[#b75a2b] font-semibold"
          >
            {part.slice(1, -1)}
          </code>
        );
      }

      const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
      const tokens = part.split(tokenRegex);

      return tokens.map((token, tIdx) => {
        const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (linkMatch) {
          return (
            <a
              key={tIdx}
              href={linkMatch[2]}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#b75a2b] hover:text-[#b75a2b] font-semibold underline underline-offset-4 decoration-emerald-500/40 inline-flex items-center gap-1 transition-colors"
            >
              <span>{linkMatch[1]}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          );
        }

        const boldMatch = token.match(/^\*\*([^*]+)\*\*$/);
        if (boldMatch) {
          return (
            <strong key={tIdx} className="font-bold text-[#202522]">
              {boldMatch[1]}
            </strong>
          );
        }

        const italicMatch = token.match(/^\*([^*]+)\*$/);
        if (italicMatch) {
          return (
            <em key={tIdx} className="italic text-stone-800">
              {italicMatch[1]}
            </em>
          );
        }

        return token;
      });
    });
  };

  // Parser for code blocks ```lang ... ```
  const renderBlocks = () => {
    return getMarkdownBlocks(content).map((block, index) => block.type === "code" ? (
      <CodeBlock key={`code-${index}`} language={block.language || "code"} code={block.content} />
    ) : (
      <div key={`text-${index}`} className="space-y-1">{renderFormattedText(block.content)}</div>
    ));
  };

  return <div className={article ? "article-markdown space-y-4" : "space-y-4"}>{renderBlocks()}</div>;
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopyFailed(false);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  };

  return (
    <div className="markdown-code-block my-8 rounded-2xl border border-slate-800 bg-[#050811] shadow-2xl overflow-hidden font-mono text-xs">
      {/* Code Header Bar */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
            <div className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
            <div className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-2 flex items-center gap-1.5">
            <Terminal className="h-3 w-3 text-emerald-400" />
            <span>{language || "code"}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-800 px-3 py-1 text-[11px] font-medium text-slate-400 hover:text-white hover:border-slate-700 transition cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-400 font-semibold">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3 text-slate-500" />
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>

      {/* Code Content */}
      {copyFailed && <p role="status" className="px-4 py-2 text-xs text-slate-200">Copy is unavailable. Select the code below to copy it.</p>}
      <div className="markdown-code-scroll p-4 sm:p-6 overflow-x-auto leading-relaxed text-slate-200 bg-[#040711]" tabIndex={0} role="region" aria-label={`${language} code example`}>
        <pre className="font-mono text-xs sm:text-sm">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}
