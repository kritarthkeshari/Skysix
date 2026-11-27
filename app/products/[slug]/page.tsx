import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Footer from "@/components/shared/Footer";
import ProductDetailView from "@/components/product/ProductDetailView";
import ReviewsSection from "@/components/product/ReviewsSection";
import RelatedProducts from "@/components/product/RelatedProducts";
import FrequentlyBoughtTogether from "@/components/product/FrequentlyBoughtTogether";
import { getProductBySlug, getRelatedProducts, getFrequentlyBoughtTogether } from "@/lib/server/products";
import { SITE_URL } from "@/lib/site";

// Rendered on-demand rather than pre-generated: the catalogue is admin-editable and
// Vercel's build environment shouldn't need live Mongo access to produce a deployable build.
export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/products/[slug]">) {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found | Skyxis" };
  return {
    title: product.seoTitle || `${product.name} | Skyxis`,
    description: product.seoDescription || product.shortDescription,
    keywords: product.seoKeywords || undefined,
    alternates: { canonical: `/products/${slug}` },
    openGraph: {
      title: product.seoTitle || product.name,
      description: product.seoDescription || product.shortDescription,
      images: product.images[0]?.src ? [{ url: product.images[0].src }] : undefined,
    },
  };
}

export default async function ProductDetailPage(props: PageProps<"/products/[slug]">) {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);

  if (!product) notFound();

  const related = await getRelatedProducts(product);
  const frequentlyBoughtTogether = await getFrequentlyBoughtTogether(product);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    sku: product.slug,
    brand: { "@type": "Brand", name: product.brand },
    image: product.images.filter((i) => i.src).map((i) => `${SITE_URL}${i.src}`),
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/products/${product.slug}`,
      priceCurrency: "INR",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    ...(product.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.reviewCount,
          },
        }
      : {}),
  };

  return (
    <main className="relative w-full text-white pt-40 pb-16 min-h-screen">
      <script
        type="application/ld+json"
        // Escape "<" so an admin-authored field containing "</script>" can't break out of this tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <div className="w-full max-w-7xl mx-auto px-4 md:px-12 relative z-20">
        <Link
          href="/products"
          className="inline-flex items-center gap-3 bg-white px-5 py-2.5 rounded-full shadow-sm hover:shadow-md transition-shadow group mb-10"
        >
          <span className="text-gray-700 text-sm font-medium">Back to Shop</span>
          <div className="w-6 h-6 rounded-full bg-[#8fbbf5] flex items-center justify-center text-white group-hover:bg-[#3b82f6] transition-colors">
            <ArrowLeft size={14} strokeWidth={2.5} />
          </div>
        </Link>

        <div className="bg-white rounded-[2rem] p-6 md:p-12 shadow-sm">
          <ProductDetailView product={product} />
          <FrequentlyBoughtTogether products={frequentlyBoughtTogether} />
        </div>

        <div className="bg-white rounded-[2rem] p-6 md:p-12 shadow-sm mt-8">
          <ReviewsSection
            productId={product.id}
            catalogRating={product.rating}
            catalogReviewCount={product.reviewCount}
          />
        </div>

        <RelatedProducts products={related} />
      </div>

      <Footer />
    </main>
  );
}
