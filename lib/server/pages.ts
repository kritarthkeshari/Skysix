import { connectDB } from "@/lib/server/db";
import { Page } from "@/lib/server/models/Page";

export interface CmsPage {
  slug: string;
  title: string;
  /** Paragraphs, split on blank lines — matches how the admin editor's textarea is authored. */
  paragraphs: string[];
  seoTitle?: string;
  seoDescription?: string;
}

function toParagraphs(content: string): string[] {
  return content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export async function getAllPages(): Promise<CmsPage[]> {
  await connectDB();
  const docs = await Page.find().sort({ title: 1 });
  return docs.map((d) => ({
    slug: d.slug,
    title: d.title,
    paragraphs: toParagraphs(d.content),
    seoTitle: d.seoTitle ?? undefined,
    seoDescription: d.seoDescription ?? undefined,
  }));
}

export async function getPageBySlug(slug: string): Promise<CmsPage | undefined> {
  await connectDB();
  const doc = await Page.findOne({ slug });
  if (!doc) return undefined;
  return {
    slug: doc.slug,
    title: doc.title,
    paragraphs: toParagraphs(doc.content),
    seoTitle: doc.seoTitle ?? undefined,
    seoDescription: doc.seoDescription ?? undefined,
  };
}
