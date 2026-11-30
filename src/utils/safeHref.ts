/**
 * A link's `href`, or undefined unless it's a web address. Bookmarks can be
 * `javascript:` bookmarklets, and shortlinks accept any text.
 */
export const safeHref = (url: string | undefined) => {
  if (!url) return undefined;

  const trimmed = url.trim();

  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.href
      : undefined;
  } catch {
    return undefined;
  }
};
