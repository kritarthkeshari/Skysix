import { redirect } from "next/navigation";
import Link from "next/link";
import { Heart } from "lucide-react";
import Footer from "@/components/shared/Footer";
import SectionHeading from "@/components/shared/SectionHeading";
import EmptyState from "@/components/shared/EmptyState";
import ProductGrid from "@/components/product/ProductGrid";
import { getCurrentUser } from "@/lib/server/auth";
import { connectDB } from "@/lib/server/db";
import { Wishlist } from "@/lib/server/models/Wishlist";
import { Product } from "@/lib/server/models/Product";
import { serializeProduct } from "@/lib/server/serialize";

export default async function WishlistPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/wishlist");

  await connectDB();
  const wishlist = await Wishlist.findOne({ user: user._id });
  const slugs = wishlist?.productSlugs ?? [];
  const docs = slugs.length ? await Product.find({ slug: { $in: slugs }, status: "active" }) : [];
  const products = docs.map(serializeProduct);

  return (
    <main className="relative w-full text-white pt-48 pb-16 min-h-screen">
      <SectionHeading title="Your Wishlist" description="Products you've saved for later." />

      <div className="w-full max-w-7xl mx-auto px-4 md:px-12 relative z-20">
        {products.length === 0 ? (
          <div className="bg-white rounded-[2rem] shadow-sm">
            <EmptyState
              icon={Heart}
              title="Your wishlist is empty"
              description="Tap the heart on any product to save it here."
              action={
                <Link
                  href="/products"
                  className="bg-[#1b5cb8] hover:bg-[#3b82f6] text-white text-sm font-medium px-6 py-2.5 rounded-full transition-colors"
                >
                  Browse Products
                </Link>
              }
            />
          </div>
        ) : (
          <ProductGrid products={products} wishlistMode />
        )}
      </div>

      <Footer />
    </main>
  );
}
