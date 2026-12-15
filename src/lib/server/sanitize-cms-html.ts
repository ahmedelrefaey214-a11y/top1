import sanitizeHtml from "sanitize-html";
import { normalizeInternalHref } from "@/lib/seo/internal-href";

/** Server-only CMS HTML sanitizer — keep out of the client bundle. */
const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "ul",
  "ol",
  "li",
  "a",
  "h2",
  "h3",
  "h4",
  "blockquote",
  "code",
  "pre",
  "span",
  "bdi",
  "div",
  "img",
  "figure",
  "figcaption",
  "hr",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
];

const ALLOWED_ATTR: Record<string, string[]> = {
  a: ["href", "title", "target", "rel", "id", "class"],
  img: ["src", "alt", "title", "width", "height", "loading", "class"],
  bdi: ["dir"],
  span: ["id", "class", "title", "dir"],
  "*": ["id", "class", "title"],
};

export function sanitizeCmsHtml(html: string): string {
  if (!html) return "";

  return sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: ALLOWED_ATTR,
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: {
      img: ["http", "https"],
      a: ["http", "https", "mailto", "tel"],
    },
    allowProtocolRelative: false,
    disallowedTagsMode: "discard",
    transformTags: {
      a: (_tagName, attribs) => ({
        tagName: "a",
        attribs: {
          ...attribs,
          ...(attribs.href ? { href: normalizeInternalHref(attribs.href) } : {}),
          rel: "noopener noreferrer",
        },
      }),
      // The page template owns the only <h1>; body headings start at h2.
      h1: "h2",
    },
  });
}
