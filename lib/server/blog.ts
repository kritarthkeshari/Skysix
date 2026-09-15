import { connectDB } from "@/lib/server/db";
import { BlogPost } from "@/lib/server/models/BlogPost";
import { sanitizePageHtml } from "@/lib/server/htmlContent";

export interface BlogPostSummary {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  category: string;
  color: string;
  image: string;
}

export interface BlogPostFull extends BlogPostSummary {
  /** Sanitized HTML, safe to render with dangerouslySetInnerHTML. */
  content: string;
}

function toSummary(doc: {
  slug: string;
  title: string;
  excerpt: string;
  date: Date;
  category: string;
  color: string;
  image: string;
}): BlogPostSummary {
  return {
    slug: doc.slug,
    title: doc.title,
    excerpt: doc.excerpt,
    date: doc.date.toISOString(),
    category: doc.category,
    color: doc.color,
    image: doc.image,
  };
}

export async function getAllPosts(): Promise<BlogPostSummary[]> {
  await connectDB();
  const docs = await BlogPost.find().sort({ date: -1 }).lean();
  return docs.map(toSummary);
}

export async function getPostBySlug(slug: string): Promise<BlogPostFull | undefined> {
  await connectDB();
  const doc = await BlogPost.findOne({ slug }).lean();
  if (!doc) return undefined;
  return { ...toSummary(doc), content: sanitizePageHtml(doc.content) };
}
