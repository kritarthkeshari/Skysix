import Footer from "@/components/shared/Footer";
import Image from "next/image";
import Link from "next/link";
import { getAllPosts } from "@/lib/server/blog";

// Rendered on-demand rather than pre-generated: blog posts are admin-editable and
// Vercel's build environment shouldn't need live Mongo access to produce a deployable build.
export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await getAllPosts();

  return (
    <main className="relative w-full text-white pt-48 pb-16 min-h-screen">
      {/* Hero Section */}
      <div className="w-full flex flex-col items-center justify-center px-4 mb-24 relative z-20">
        <h1 className="text-[#1b5cb8] text-5xl md:text-7xl lg:text-[8rem] font-light leading-tight tracking-tight text-center">
          Insights
        </h1>
        <p className="text-gray-500 text-lg md:text-xl font-light mt-4 max-w-2xl text-center">
          News, stories, and engineering deep dives from the team at Skyxis.
        </p>
      </div>

      {/* Blog Grid */}
      <div className="w-full max-w-7xl mx-auto px-4 md:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 relative z-20 mb-32">
        {posts.map((post) => (
          <Link
            href={`/blog/${post.slug}`}
            key={post.slug}
            className="bg-white rounded-[2rem] p-6 shadow-sm hover:shadow-xl transition-shadow duration-300 flex flex-col group cursor-pointer"
          >
            {/* Cover Image */}
            <div className={`relative w-full aspect-[4/3] rounded-[1.5rem] ${post.color} mb-8 overflow-hidden`}>
              <Image
                src={post.image}
                alt={post.title}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            {/* Content */}
            <div className="flex flex-col flex-grow">
              <div className="flex items-center gap-4 mb-4">
                <span className="text-[#3b82f6] text-[10px] font-bold tracking-widest uppercase">{post.category}</span>
                <span className="text-gray-400 text-xs">
                  {new Date(post.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                </span>
              </div>
              <h3 className="text-2xl font-light text-[#1b5cb8] mb-3 group-hover:text-blue-600 transition-colors">
                {post.title}
              </h3>
              <p className="text-gray-500 text-sm font-light leading-relaxed">{post.excerpt}</p>
            </div>

            <div className="mt-8 text-[#3b82f6] text-sm font-medium flex items-center gap-2 group-hover:gap-3 transition-all">
              Read More
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </div>
          </Link>
        ))}
      </div>

      <Footer />
    </main>
  );
}
