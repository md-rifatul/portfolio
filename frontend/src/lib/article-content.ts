export interface ArticleHeading {
  id: string;
  text: string;
  level: number;
}

interface MarkdownBlock {
  type: "text" | "code";
  content: string;
  language?: string;
}

/** Keep navigation and rendered content on the same newline and fence rules. */
export function getMarkdownBlocks(content: string): MarkdownBlock[] {
  const normalized = content.replace(/\r\n?/g, "\n");
  const fence = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  const blocks: MarkdownBlock[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = fence.exec(normalized)) !== null) {
    const text = normalized.slice(lastIndex, match.index);
    if (text.trim()) blocks.push({ type: "text", content: text });
    blocks.push({ type: "code", content: match[2], language: match[1] || "code" });
    lastIndex = match.index + match[0].length;
  }

  const remaining = normalized.slice(lastIndex);
  if (remaining.trim()) blocks.push({ type: "text", content: remaining });
  return blocks;
}

/** These are the explicit and inferred headings supported by MarkdownRenderer. */
export function getMarkdownHeading(line: string): { text: string; level: number } | null {
  const trimmed = line.trim();
  const explicit = trimmed.match(/^(#{1,4}) (.*)$/);
  if (explicit) return { text: explicit[2], level: explicit[1].length };
  // Unsupported heading levels are skipped by the existing renderer.
  if (trimmed.startsWith("#")) return null;
  const isSectionTitle =
    (trimmed.endsWith("?") || (trimmed.endsWith(":") && trimmed.length < 50)) &&
    trimmed.length < 80 &&
    !trimmed.startsWith("-") &&
    !trimmed.startsWith("1.") &&
    !trimmed.startsWith("http");
  return isSectionTitle ? { text: trimmed, level: 3 } : null;
}

export function getArticleHeadings(content: string): ArticleHeading[] {
  const headings: ArticleHeading[] = [];
  for (const block of getMarkdownBlocks(content)) {
    if (block.type !== "text") continue;
    for (const line of block.content.split("\n")) {
      const heading = getMarkdownHeading(line);
      if (!heading) continue;
      headings.push({
        id: `article-section-${headings.length}`,
        text: heading.text
          .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
          .replace(/[`*_]/g, "")
          .trim(),
        level: Math.max(2, heading.level),
      });
    }
  }
  return headings;
}
