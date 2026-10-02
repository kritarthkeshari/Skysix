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
    <main className="relative w-full text-white selection:bg-blue-500 selection:text-white">
      {/* Main Scrollable Content */}
      <div className="relative z-10 w-full">
        {/* We use a client component to handle the scroll-linked text animations */}
        <ScrollContainer />

        {/* Hero CTA */}
        <div className="w-full flex flex-col items-center justify-center text-center px-4 pt-16 pb-8 md:pt-24 md:pb-12 relative z-20 pointer-events-none">
          <h1 className="font-serif text-white text-4xl sm:text-5xl md:text-7xl font-semibold leading-tight max-w-4xl drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)]">
            {heroTitleLines.map((line, i) => (
              <span key={i}>
                {line}
                {i < heroTitleLines.length - 1 && <br className="hidden sm:block" />}
              </span>
            ))}
          </h1>
          <p className="text-white/95 font-medium text-lg md:text-2xl mt-6 max-w-2xl drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
            {content.heroSubtitle}
          </p>
          <div className="pointer-events-auto">
            <Link
              href="/products"
              className="mt-8 inline-block bg-white text-blue-600 hover:bg-gray-100 font-bold px-10 py-4 rounded-full transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] hover:-translate-y-1"
            >
              Shop Now
            </Link>
          </div>
        </div>

        {/* Typographic Statement */}
        <div className="w-full flex items-center justify-center pt-4 pb-16 md:pt-6 md:pb-24 px-4 relative z-20 pointer-events-none">
          <div className="bg-white/30 backdrop-blur-2xl border border-white/50 p-8 md:p-16 rounded-[2.5rem] shadow-[0_8px_32px_rgba(0,0,0,0.08)] max-w-5xl text-center">
            <h2 className="text-[#1a4a98] text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-semibold leading-tight drop-shadow-sm">
              {statementLines.map((line, i) => (
                <span key={i}>
                  {line}
                  {i < statementLines.length - 1 && <br />}
                </span>
              ))}
            </h2>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="relative z-20 flex flex-col gap-8 pb-16 md:pb-32">
          <FeatureCard
            title={
              <>
                One headphone
                <br />
                for everything.
              </>
            }
            description="From iPhones to Samsung and other Android devices. From MacBook Pro to PC laptops. Seamlessly connect to all your devices without pairing anxiety."
            tags={["ONE FOR ALL", "DUAL CONNECT", "BLUETOOTH 5.3"]}
            imagePlaceholderColor="bg-gradient-to-b from-[#f7f3ec] via-[#eee4d6] to-[#e4d6c2]"
            imageOverlay={
              <>
                {/* Subtle soft backdrop glow for studio product feel */}
                <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-white/60 blur-3xl pointer-events-none" />

                <EarphoneFeatureModel />

                {/* Compatibility Badge in Top Right */}
                <div className="absolute top-4 right-4 sm:top-6 sm:right-6 md:top-8 md:right-8 bg-white/90 backdrop-blur-md px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.06)] border border-white/70 flex flex-col gap-1 pointer-events-none z-10">
                  <span className="text-gray-400 text-[10px] sm:text-xs font-semibold tracking-wider uppercase">
                    Universal Compatibility
                  </span>
                  <div className="flex items-center gap-3 sm:gap-4 font-bold text-gray-800 text-xs sm:text-sm">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Apple
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Samsung
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Google & PC
                    </span>
                  </div>
                </div>

                {/* Subtle 3D Interaction Hint in Bottom Left */}
                <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 md:bottom-8 md:left-8 bg-white/80 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-sm border border-white/60 flex items-center gap-2 pointer-events-none text-gray-600 text-xs font-medium z-10">
                  <svg
                    className="w-3.5 h-3.5 text-[#1b5cb8] animate-pulse"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
                    />
                  </svg>
                  <span>Interactive 3D • Drag to rotate</span>
                </div>
              </>
            }
          />

          <FeatureCard
            title={
              <>
                Connect to
                <br />
                devices
                <br />
                simultaneously.
              </>
            }
            description="Say goodbye to constantly repairing. With intelligent multipoint Bluetooth, instantly switch between your phone and laptop without missing a beat."
            tags={["MULTIPOINT", "SEAMLESS SWITCHING", "NO LATENCY"]}
            imagePlaceholderColor="bg-[#e2d5c4]"
            imageOverlay={
              <div className="absolute inset-0 flex flex-col items-end justify-center pr-8 md:pr-12 text-white/50 font-black text-6xl sm:text-7xl md:text-8xl lg:text-[9rem] leading-none select-none">
                <span className="tracking-tighter mix-blend-overlay">PHONE</span>
                <span className="tracking-tighter mix-blend-overlay">LAPTOP</span>
              </div>
            }
          />

          <FeatureCard
            title={
              <>
                Nothing less,
                <br />
                nothing more.
              </>
            }
            description="Adaptive ANC communicates with your environment in real time to cancel exactly what you need to. Nothing less, nothing more."
            tags={["ADAPTIVE ANC", "TRANSPARENCY", "REAL-TIME SENSING"]}
            imagePlaceholderColor="bg-[#d5e2f2]"
            imageOverlay={
              <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
                <div className="absolute w-56 h-56 md:w-80 md:h-80 bg-[#3b82f6]/20 rounded-full blur-3xl" />
                <div className="relative flex items-end gap-1.5 sm:gap-2 md:gap-3 h-24 sm:h-32 md:h-44">
                  {SOUNDWAVE_BARS.map((heightPct, i) => (
                    <span
                      key={i}
                      className="w-2 sm:w-2.5 md:w-3 rounded-full bg-[#3b82f6]"
                      style={{
                        height: `${heightPct}%`,
                        animation: `soundwave 1.4s ease-in-out ${i * 0.09}s infinite alternate`,
                      }}
                    />
                  ))}
                </div>
                <style>{`@keyframes soundwave { 0% { transform: scaleY(0.35); opacity: 0.55; } 100% { transform: scaleY(1); opacity: 1; } }`}</style>
              </div>
            }
          />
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
