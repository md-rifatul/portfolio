/** A draft may still use a removed cover in its gallery or inline content. */
export function getPreservedMediaUrls(candidates: string[], remainingUrls: (string | undefined)[], inlineContent: (string | undefined)[] = []): string[] {
  const preserved = remainingUrls.filter((url): url is string => Boolean(url?.trim()));
  for (const content of inlineContent) {
    if (!content) continue;
    for (const candidate of candidates) {
      if (candidate && content.includes(candidate)) preserved.push(candidate);
    }
    // Include transformed Cloudinary references as well as links to local uploads.
    preserved.push(...(content.match(/(?:https?:\/\/|\/uploads\/)[^\s<>"')\]]+/gu) || []));
  }
  return [...new Set(preserved.map(url => url.trim()))];
}
