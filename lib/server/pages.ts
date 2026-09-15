import { connectDB } from "@/lib/server/db";
import { Page } from "@/lib/server/models/Page";
import { sanitizePageHtml, htmlToExcerpt } from "@/lib/server/htmlContent";

export interface CmsPage {
  slug: string;
  title: string;
  /** Sanitized HTML, safe to render with dangerouslySetInnerHTML. */
  content: string;
  /** Plain-text excerpt derived from content, for meta descriptions and hero snippets. */
  excerpt: string;
  seoTitle?: string;
  seoDescription?: string;
}

function toCmsPage(d: {
  slug: string;
  title: string;
  content: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
}): CmsPage {
  const content = sanitizePageHtml(d.content);
  return {
    slug: d.slug,
    title: d.title,
    content,
    excerpt: htmlToExcerpt(content),
    seoTitle: d.seoTitle ?? undefined,
    seoDescription: d.seoDescription ?? undefined,
  };
}

export async function getAllPages(): Promise<CmsPage[]> {
  await connectDB();
  const docs = await Page.find().sort({ title: 1 });
  return docs.map(toCmsPage);
}

export async function getPageBySlug(slug: string): Promise<CmsPage | undefined> {
  await connectDB();
  const doc = await Page.findOne({ slug });
  if (!doc) return undefined;
  return toCmsPage(doc);
}
