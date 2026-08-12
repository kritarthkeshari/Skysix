import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { getAllProducts } from "@/lib/server/products";
import { getAllPages } from "@/lib/server/pages";
import { getAllPosts } from "@/lib/blog";

// Rendered on-demand rather than at build time: same reasoning as the DB-backed pages —
// Vercel's build environment shouldn't need live Mongo access to produce a deployable build.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, pages] = await Promise.all([getAllProducts(), getAllPages()]);
  const posts = getAllPosts();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/products`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/support`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/wishlist`, changeFrequency: "monthly", priority: 0.2 },
    { url: `${SITE_URL}/cart`, changeFrequency: "monthly", priority: 0.2 },
  ];

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${SITE_URL}/products/${p.slug}`,
    lastModified: new Date(p.createdAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const pageRoutes: MetadataRoute.Sitemap = pages
    .filter((p) => p.slug !== "about")
    .map((p) => ({ url: `${SITE_URL}/policies/${p.slug}`, changeFrequency: "yearly", priority: 0.3 }));

  const postRoutes: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  return [...staticRoutes, ...productRoutes, ...pageRoutes, ...postRoutes];
}
