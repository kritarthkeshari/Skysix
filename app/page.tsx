import Link from "next/link";
import Scene from "@/components/canvas/Scene";
import ScrollContainer from "@/components/ScrollContainer";
import FeatureCard from "@/components/FeatureCard";
import Footer from "@/components/shared/Footer";
import BottomBar from "@/components/shared/BottomBar";
import EarphoneFeatureModel from "@/components/canvas/EarphoneFeatureModel";
import CustomerBenefits from "@/components/home/CustomerBenefits";
import CategoryShowcase from "@/components/home/CategoryShowcase";
import ProductShowcaseSection from "@/components/home/ProductShowcaseSection";
import PromotionalBanner from "@/components/home/PromotionalBanner";
import BrandStory from "@/components/home/BrandStory";
import Newsletter from "@/components/home/Newsletter";
import Testimonials from "@/components/home/Testimonials";
import {
  getBestSellers,
  getCategories,
  getFeaturedProducts,
  getNewArrivals,
  getDealsProducts,
} from "@/lib/server/products";
import { getActiveBanners } from "@/lib/server/banners";
import { getTopTestimonials, Testimonial } from "@/lib/server/testimonials";
import { getHomepageContent, FIELD_DEFAULTS, HomepageContentDoc } from "@/lib/server/models/HomepageContent";
import { Product, ProductCategory } from "@/types/product";

// Rendered on-demand rather than pre-generated: homepage content is admin-editable and
// Vercel's build environment shouldn't need live Mongo access to produce a deployable build.
export const dynamic = "force-dynamic";

// Bar heights (%) for the "Nothing less, nothing more" feature card's soundwave visual.
const SOUNDWAVE_BARS = [35, 60, 90, 50, 100, 65, 85, 45, 75, 55, 95, 40];

export default async function Home() {
  let featured: Product[] = [];
  let newArrivals: Product[] = [];
  let bestSellers: Product[] = [];
  let deals: Product[] = [];
  let categories: ProductCategory[] = [];
  let banners: Awaited<ReturnType<typeof getActiveBanners>> = [];
  let testimonials: Testimonial[] = [];
  let content: HomepageContentDoc = { _id: "home", ...FIELD_DEFAULTS } as unknown as HomepageContentDoc;
  try {
    [featured, newArrivals, bestSellers, deals, categories, banners, testimonials, content] = await Promise.all([
      getFeaturedProducts(),
      getNewArrivals(),
      getBestSellers(),
      getDealsProducts(),
      getCategories(),
      getActiveBanners(),
      getTopTestimonials(),
      getHomepageContent(),
    ]);
  } catch (err) {
    console.error("Database unavailable on homepage load, using defaults:", (err as Error)?.message || err);
  }

  const heroTitleLines = content.heroTitle.split("\n");
  const statementLines = content.statementText.split("\n");

  return (
  return (
    <main className="relative w-full selection:bg-blue-500 selection:text-white bg-[#f8fbff]">
      <div className="relative z-10 w-full pt-[72px]">
        {/* NEW HERO SECTION */}
        <div className="relative w-full bg-gradient-to-br from-[#cbe4ff] to-[#e8f2ff] overflow-hidden">
          <div className="absolute right-0 top-0 w-1/2 h-full bg-[#b5d6ff]/40 rounded-l-[10rem] blur-3xl" />
          
          <div className="max-w-[1400px] mx-auto px-4 md:px-8 pt-12 pb-32 md:pb-40 flex flex-col md:flex-row items-center relative z-10">
            {/* Left Content */}
            <div className="w-full md:w-1/2 flex flex-col items-start text-left z-20">
              <div className="bg-white/60 text-[#1a4a98] text-[10px] sm:text-xs font-bold px-3 py-1.5 rounded-full mb-6 tracking-wider uppercase flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#1a4a98]" /> Shop by category
              </div>
              <h1 className="text-5xl sm:text-6xl md:text-[5.5rem] font-extrabold text-gray-900 leading-[1.05] tracking-tight mb-4 md:mb-6">
                Find your <span className="text-[#1a4a98]">perfect fit</span>
              </h1>
              <p className="text-gray-600 text-lg md:text-xl font-medium mb-8 md:mb-10 max-w-lg">
                Everything you need to hear the world the way it was meant to sound.
              </p>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full sm:w-auto">
                <Link href="/products" className="bg-[#1a4a98] hover:bg-blue-800 text-white font-bold py-3.5 px-8 rounded-full flex items-center justify-center gap-2 transition-colors w-full sm:w-auto">
                  Shop Now <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                </Link>
                <Link href="/categories" className="bg-white hover:bg-gray-50 text-[#1a4a98] font-bold py-3.5 px-8 rounded-full border border-blue-200 flex items-center justify-center gap-2 transition-colors w-full sm:w-auto shadow-sm">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                  View All Categories
                </Link>
              </div>
            </div>
            {/* Right Image */}
            <div className="w-full md:w-1/2 mt-12 md:mt-0 relative flex justify-center md:justify-end z-10">
               <img src="/assets/hero-podium.jpg" alt="Headphones and Earbuds" className="w-[110%] max-w-none md:w-[130%] object-contain md:-mr-24 mix-blend-multiply rounded-[3rem] pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Category Cards (Overlapping) */}
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 relative z-20 -mt-20 md:-mt-28">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1 */}
            <Link href="/products?category=accessories" className="bg-[#fff7ed] rounded-[2rem] p-6 md:p-8 flex items-center justify-between group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden relative min-h-[180px] border border-orange-100">
              <div className="z-10 w-[60%]">
                <div className="text-orange-500 mb-3"><svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg></div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Accessories</h3>
                <p className="text-sm text-gray-600 mb-5">Cables, cases, chargers and more.</p>
                <div className="w-10 h-10 rounded-full bg-orange-200/50 flex items-center justify-center text-gray-900 group-hover:bg-orange-200 transition-colors"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg></div>
              </div>
              <div className="absolute -right-8 top-1/2 -translate-y-1/2 w-[55%] opacity-50 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500">
                <img src="/assets/hero-podium.jpg" className="w-full h-full object-cover mix-blend-multiply rounded-full" alt="" />
              </div>
            </Link>
            {/* Card 2 */}
            <Link href="/products?category=earbuds" className="bg-[#f0fdf4] rounded-[2rem] p-6 md:p-8 flex items-center justify-between group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden relative min-h-[180px] border border-green-100">
              <div className="z-10 w-[60%]">
                <div className="text-green-500 mb-3"><svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg></div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Earbuds</h3>
                <p className="text-sm text-gray-600 mb-5">Compact design. Powerful sound.</p>
                <div className="w-10 h-10 rounded-full bg-green-200/50 flex items-center justify-center text-gray-900 group-hover:bg-green-200 transition-colors"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg></div>
              </div>
              <div className="absolute -right-8 top-1/2 -translate-y-1/2 w-[55%] opacity-50 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500">
                <img src="/assets/hero-podium.jpg" className="w-full h-full object-cover mix-blend-multiply rounded-full" alt="" />
              </div>
            </Link>
            {/* Card 3 */}
            <Link href="/products?category=headphones" className="bg-[#eff6ff] rounded-[2rem] p-6 md:p-8 flex items-center justify-between group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden relative min-h-[180px] border border-blue-100">
              <div className="z-10 w-[60%]">
                <div className="text-[#1a4a98] mb-3"><svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg></div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Headphones</h3>
                <p className="text-sm text-gray-600 mb-5">Immersive audio for every moment.</p>
                <div className="w-10 h-10 rounded-full bg-blue-200/50 flex items-center justify-center text-gray-900 group-hover:bg-blue-200 transition-colors"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg></div>
              </div>
              <div className="absolute -right-8 top-1/2 -translate-y-1/2 w-[55%] opacity-50 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500">
                <img src="/assets/hero-podium.jpg" className="w-full h-full object-cover mix-blend-multiply rounded-full" alt="" />
              </div>
            </Link>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-12 mb-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="text-[#1a4a98]"><svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg></div>
              <div><h4 className="font-bold text-gray-900 text-sm md:text-base mb-0.5">Free Shipping</h4><p className="text-xs md:text-sm text-gray-500">On all orders over ₹999</p></div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-[#1a4a98]"><svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg></div>
              <div><h4 className="font-bold text-gray-900 text-sm md:text-base mb-0.5">Secure Payment</h4><p className="text-xs md:text-sm text-gray-500">100% secure transactions</p></div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-[#1a4a98]"><svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg></div>
              <div><h4 className="font-bold text-gray-900 text-sm md:text-base mb-0.5">Easy Returns</h4><p className="text-xs md:text-sm text-gray-500">7 days hassle free returns</p></div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-[#1a4a98]"><svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" /></svg></div>
              <div><h4 className="font-bold text-gray-900 text-sm md:text-base mb-0.5">24/7 Support</h4><p className="text-xs md:text-sm text-gray-500">We're always here to help</p></div>
            </div>
          </div>
        </div>

        <CustomerBenefits benefits={content.benefits} />

        <CategoryShowcase categories={categories} />

        <ProductShowcaseSection
          eyebrow="Featured"
          title="Fan favorites, front and center"
          description="The pieces our listeners reach for most."
          products={featured}
        />

        {content.showPromoBanner && <PromotionalBanner banners={banners} />}

        {content.showDeals && deals.length > 0 && (
          <ProductShowcaseSection
            eyebrow="Deals"
            title="Prices that won't last"
            description="Limited-time savings on select gear."
            products={deals}
          />
        )}

        {content.showNewArrivals && (
          <ProductShowcaseSection
            eyebrow="New Arrivals"
            title="Just landed"
            description="The latest additions to the Skyxis lineup."
            products={newArrivals}
          />
        )}

        {/* Silence Your World */}
        <div className="w-full flex items-center justify-center py-24 md:py-48 px-4 relative z-20">
          <h2 className="font-serif text-[#1b5cb8] text-5xl sm:text-6xl md:text-[8rem] lg:text-[10rem] font-light tracking-tight text-center">
            Silence your world.
          </h2>
        </div>

        {content.showBestSellers && (
          <ProductShowcaseSection
            eyebrow="Best Sellers"
            title="Loved by thousands"
            description="What everyone keeps coming back for."
            products={bestSellers}
          />
        )}

        {content.showTestimonials && <Testimonials testimonials={testimonials} />}

        <BrandStory heading={content.brandStoryHeading} text={content.brandStoryText} stats={content.brandStoryStats} />

        {content.showNewsletter && <Newsletter />}

        <Footer />
      </div>
      <BottomBar />
    </main>
  );
}
