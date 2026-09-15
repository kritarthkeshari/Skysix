import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Footer from "@/components/shared/Footer";
import { getPostBySlug } from "@/lib/server/blog";

// Rendered on-demand rather than pre-generated: blog posts are admin-editable and
// Vercel's build environment shouldn't need live Mongo access to produce a deployable build.
export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Post not found | Skyxis" };
  return { title: `${post.title} | Skyxis`, description: post.excerpt };
}

export default async function BlogPostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = await getPostBySlug(slug);

  if (!post) notFound();

  return (
    <main className="relative w-full text-white pt-40 pb-16 min-h-screen">
      <div className="w-full max-w-3xl mx-auto px-4 relative z-20">
        <Link
          href="/blog"
          className="inline-flex items-center gap-3 bg-white px-5 py-2.5 rounded-full shadow-sm hover:shadow-md transition-shadow group mb-10"
        >
          <span className="text-gray-700 text-sm font-medium">Back to Insights</span>
          <div className="w-6 h-6 rounded-full bg-[#8fbbf5] flex items-center justify-center text-white group-hover:bg-[#3b82f6] transition-colors">
            <ArrowLeft size={14} strokeWidth={2.5} />
          </div>
        </Link>

        <div className="bg-white rounded-[2rem] p-6 md:p-12 shadow-sm">
          <div className={`relative w-full aspect-[16/9] rounded-[1.5rem] ${post.color} mb-10 overflow-hidden`}>
            <Image
              src={post.image}
              alt={post.title}
              fill
              sizes="(min-width: 768px) 900px, 100vw"
              loading="eager"
              fetchPriority="high"
              className="object-cover"
            />
          </div>

          <div className="flex items-center gap-4 mb-4">
            <span className="text-[#3b82f6] text-[10px] font-bold tracking-widest uppercase">{post.category}</span>
            <span className="text-gray-400 text-xs">
              {new Date(post.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
            </span>
          </div>

          <h1 className="text-[#1b5cb8] text-3xl md:text-5xl font-light leading-tight mb-8">{post.title}</h1>

          {/* Sanitized server-side (lib/server/htmlContent.ts) before storage and again on every read. */}
          <div className="cms-content" dangerouslySetInnerHTML={{ __html: post.content }} />
        </div>
      </div>

      <Footer />
    </main>
  );
}
