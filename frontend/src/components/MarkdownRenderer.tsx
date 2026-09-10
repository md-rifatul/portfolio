"use client";

import React, { useState } from "react";
import { Check, Copy, Terminal, ExternalLink, Info, AlertTriangle, Lightbulb } from "lucide-react";

interface MarkdownRendererProps {
  content: string;
}

export default function MarkdownRenderer({ content }: MarkdownRendererProps) {
  if (!content) return null;

  // Split by code blocks first
  const renderFormattedText = (text: string) => {
    // Process markdown line by line and in blocks
    const lines = text.split("\n");
    const elements: React.ReactNode[] = [];
    let inList: { type: "ul" | "ol"; items: string[] } | null = null;
    let inTable: string[] | null = null;
    let inBlockquote: string[] | null = null;

    const flushList = () => {
      if (!inList) return;
      if (inList.type === "ul") {
        elements.push(
          <ul key={`ul-${elements.length}`} className="my-4 space-y-2 pl-2">
            {inList.items.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-slate-300 text-sm sm:text-base leading-relaxed">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                <span>{renderInlineStyles(item)}</span>
              </li>
            ))}
          </ul>
        );
      } else {
        elements.push(
          <ol key={`ol-${elements.length}`} className="my-4 space-y-2 pl-2 counter-reset-list">
            {inList.items.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-slate-300 text-sm sm:text-base leading-relaxed">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-mono font-bold text-emerald-400 mt-0.5">
                  {idx + 1}
                </span>
                <span className="pt-0.5">{renderInlineStyles(item)}</span>
              </li>
            ))}
          </ol>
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
        .filter((r) => r.length > 0 && !r.every((c) => c.match(/^-+$/)));

      if (rows.length > 0) {
        const header = rows[0];
        const bodyRows = rows.slice(1);

        elements.push(
          <div key={`table-${elements.length}`} className="my-6 overflow-x-auto rounded-2xl border border-slate-800 bg-[#070b14] shadow-xl">
            <table className="w-full text-left text-xs sm:text-sm text-slate-300 divide-y divide-slate-800">
              <thead className="bg-slate-900/80 font-mono text-emerald-400 uppercase tracking-wider text-[11px]">
                <tr>
                  {header.map((col, cIdx) => (
                    <th key={cIdx} className="px-4 py-3.5 font-bold">
                      {renderInlineStyles(col)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-normal">
                {bodyRows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-900/40 transition-colors">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-4 py-3">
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
          className={`my-6 rounded-2xl p-5 border text-sm sm:text-base leading-relaxed flex items-start gap-3.5 shadow-lg ${
            isTip
              ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-200"
              : isImportant
              ? "bg-amber-950/20 border-amber-500/30 text-amber-200"
              : "bg-slate-900/60 border-slate-700/70 text-slate-300"
          }`}
        >
          {isTip ? (
            <Lightbulb className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          ) : isImportant ? (
            <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          ) : (
            <Info className="h-5 w-5 text-teal-400 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 whitespace-pre-line">{renderInlineStyles(cleanedText)}</div>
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
          <div key={`hr-${i}`} className="my-8 flex items-center justify-center">
            <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-slate-700 to-transparent" />
          </div>
        );
        continue;
      }

      // Headings
      if (trimmed.startsWith("#")) {
        flushList();
        flushTable();
        flushBlockquote();
        if (trimmed.startsWith("#### ")) {
          elements.push(
            <h4 key={`h4-${i}`} className="text-base sm:text-lg font-bold text-white mt-8 mb-3 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>{renderInlineStyles(trimmed.replace(/^####\s+/, ""))}</span>
            </h4>
          );
        } else if (trimmed.startsWith("### ")) {
          elements.push(
            <h3 key={`h3-${i}`} className="text-lg sm:text-xl font-bold text-white mt-9 mb-3.5 tracking-tight border-b border-slate-800/80 pb-2">
              {renderInlineStyles(trimmed.replace(/^###\s+/, ""))}
            </h3>
          );
        } else if (trimmed.startsWith("## ")) {
          elements.push(
            <h2 key={`h2-${i}`} className="text-xl sm:text-2xl lg:text-3xl font-black text-white mt-12 mb-4 tracking-tight flex items-center gap-3">
              <span className="inline-block w-2.5 h-6 bg-emerald-500 rounded-full" />
              <span>{renderInlineStyles(trimmed.replace(/^##\s+/, ""))}</span>
            </h2>
          );
        } else if (trimmed.startsWith("# ")) {
          elements.push(
            <h1 key={`h1-${i}`} className="text-2xl sm:text-3xl lg:text-4xl font-black text-white mt-12 mb-5 tracking-tight">
              {renderInlineStyles(trimmed.replace(/^#\s+/, ""))}
            </h1>
          );
        }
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
          <p key={`p-${i}`} className="text-slate-300 text-sm sm:text-base leading-relaxed my-3 font-normal">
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
    // Handle inline code `code`
    const parts = text.split(/(`[^`]+`)/g);

    return parts.map((part, pIdx) => {
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code
            key={pIdx}
            className="rounded-md bg-slate-900 border border-emerald-500/20 px-1.5 py-0.5 font-mono text-xs text-emerald-300 font-semibold"
          >
            {part.slice(1, -1)}
          </code>
        );
      }

      // Handle Bold **bold** and *italic* and links [text](url)
      // Format markdown links [text](url)
      const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
      const boldRegex = /\*\*([^*]+)\*\*/g;
      const italicRegex = /(?<!\*)\*([^*]+)\*(?!\*)/g;

      // Replace bold and italic
      const styledElements: React.ReactNode[] = [];
      let lastIdx = 0;

      // Match links first
      let match;
      const subParts = [];
      let tempText = part;

      // Simple tokenizer for bold and link
      const tokenRegex = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
      const tokens = tempText.split(tokenRegex);

      return tokens.map((token, tIdx) => {
        // Check link
        const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (linkMatch) {
          return (
            <a
              key={tIdx}
              href={linkMatch[2]}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 hover:text-emerald-300 font-semibold underline underline-offset-4 decoration-emerald-500/40 inline-flex items-center gap-1 transition-colors"
            >
              <span>{linkMatch[1]}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          );
        }

        // Check bold
        const boldMatch = token.match(/^\*\*([^*]+)\*\*$/);
        if (boldMatch) {
          return (
            <strong key={tIdx} className="font-bold text-white">
              {boldMatch[1]}
            </strong>
          );
        }

        // Check italic
        const italicMatch = token.match(/^\*([^*]+)\*$/);
        if (italicMatch) {
          return (
            <em key={tIdx} className="italic text-slate-200">
              {italicMatch[1]}
            </em>
          );
        }

        return token;
      });
    });
  };

  // Main Parser for code blocks ```lang ... ```
  const renderBlocks = () => {
    // Split by code blocks ```lang ... ```
    const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
    const blocks: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      const matchIndex = match.index;
      const textBefore = content.substring(lastIndex, matchIndex);

      if (textBefore.trim()) {
        blocks.push(
          <div key={`text-${lastIndex}`} className="space-y-1">
            {renderFormattedText(textBefore)}
          </div>
        );
      }

      const lang = match[1] || "code";
      const code = match[2];

      blocks.push(<CodeBlock key={`code-${matchIndex}`} language={lang} code={code} />);

      lastIndex = matchIndex + match[0].length;
    }

    const textRemaining = content.substring(lastIndex);
    if (textRemaining.trim()) {
      blocks.push(
        <div key={`text-end`} className="space-y-1">
          {renderFormattedText(textRemaining)}
        </div>
      );
    }

    return blocks;
  };

  return <div className="space-y-4">{renderBlocks()}</div>;
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-6 rounded-2xl border border-slate-800 bg-[#050811] shadow-2xl overflow-hidden font-mono text-xs">
      {/* Code Header Bar */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-4 py-2.5">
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
          className="flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-400 hover:text-white hover:border-slate-700 transition"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-400">Copied!</span>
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
      <div className="p-4 sm:p-5 overflow-x-auto leading-relaxed text-slate-200">
        <pre className="font-mono text-xs sm:text-sm">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}
