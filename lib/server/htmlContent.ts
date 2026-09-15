import sanitizeHtml from "sanitize-html";

/**
 * Admin-authored CMS page content is real HTML now (About/Privacy/Terms/etc.), rendered
 * with dangerouslySetInnerHTML to every visitor — so it's sanitized on every write AND
 * again defensively on every read, in case a document was ever written by another path.
 */
const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "h2",
  "h3",
  "h4",
  "ul",
  "ol",
  "li",
  "a",
  "img",
  "blockquote",
  "hr",
  "span",
];

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ALLOWED_TAGS,
  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt"],
  },
  allowedSchemes: ["http", "https", "mailto"],
  // Relative /uploads/... URLs have no scheme, so allowedSchemes wouldn't apply to them
  // without this — this only relaxes the scheme check, not the tag/attribute allowlist.
  allowProtocolRelative: false,
  allowedSchemesByTag: { img: ["http", "https"] },
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer", target: "_blank" }),
  },
};

export function sanitizePageHtml(html: string): string {
  return sanitizeHtml(html, SANITIZE_OPTIONS);
}

/** Plain-text excerpt for meta descriptions and hero snippets — strips all markup. */
export function htmlToExcerpt(html: string, maxLen = 200): string {
  const text = sanitizeHtml(html.replace(/<\/(p|div|li|h[1-6]|blockquote)>/gi, " "), {
    allowedTags: [],
    allowedAttributes: {},
  })
    .replace(/\s+/g, " ")
    .trim();
  return text.length > maxLen ? `${text.slice(0, maxLen).trimEnd()}…` : text;
}
