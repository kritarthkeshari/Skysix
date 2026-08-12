import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Footer from "@/components/shared/Footer";
import { getPageBySlug } from "@/lib/server/pages";

const POLICY_SLUGS = [
  "shipping",
  "return",
  "privacy-policy",
  "terms-conditions",
  "battery-replacement",
  "warranty-information",
];

// Rendered on-demand rather than pre-generated: CMS pages are admin-editable and
// Vercel's build environment shouldn't need live Mongo access to produce a deployable build.
export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/policies/[slug]">) {
  const { slug } = await props.params;
  const page = await getPageBySlug(slug);
  if (!page) return { title: "Not found | Skyxis" };
  return {
    title: page.seoTitle || `${page.title} | Skyxis`,
    description: page.seoDescription,
    alternates: { canonical: `/policies/${slug}` },
  };
}

export default async function PolicyPage(props: PageProps<"/policies/[slug]">) {
  const { slug } = await props.params;
  const page = await getPageBySlug(slug);

  if (!page || !POLICY_SLUGS.includes(slug)) notFound();

  return (
    <main className="relative w-full text-white pt-40 pb-16 min-h-screen">
      <div className="w-full max-w-2xl mx-auto px-4 relative z-20">
        <Link
          href="/support"
          className="inline-flex items-center gap-3 bg-white px-5 py-2.5 rounded-full shadow-sm hover:shadow-md transition-shadow group mb-10"
        >
          <span className="text-gray-700 text-sm font-medium">Back to Support</span>
          <div className="w-6 h-6 rounded-full bg-[#8fbbf5] flex items-center justify-center text-white group-hover:bg-[#3b82f6] transition-colors">
            <ArrowLeft size={14} strokeWidth={2.5} />
          </div>
        </Link>

        <div className="bg-white rounded-[2rem] p-6 md:p-12 shadow-sm">
          <h1 className="text-[#1b5cb8] text-3xl md:text-5xl font-light leading-tight mb-8">{page.title}</h1>
          <div className="flex flex-col gap-5">
            {page.paragraphs.map((paragraph, i) => (
              <p key={i} className="text-gray-600 font-light leading-relaxed text-base md:text-lg">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
