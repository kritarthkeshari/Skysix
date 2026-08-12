import Footer from "@/components/shared/Footer";
import React from "react";
import { getPageBySlug } from "@/lib/server/pages";

const FALLBACK_TITLE = "Designing the sound of silence.";
const FALLBACK_INTRO =
  "Founded in 2026, Skyxis emerged from a simple realization: the world is too loud, and the technology designed to quiet it was too complex. We set out to build audio tools that feel invisible.";

// Rendered on-demand rather than pre-generated: this is a CMS page and Vercel's build
// environment shouldn't need live Mongo access to produce a deployable build.
export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const page = await getPageBySlug("about");
  return {
    title: page?.seoTitle || "About | Skyxis",
    description: page?.seoDescription || page?.paragraphs[0] || FALLBACK_INTRO,
    alternates: { canonical: "/about" },
  };
}

export default async function AboutPage() {
  const page = await getPageBySlug("about");
  const title = page?.title || FALLBACK_TITLE;
  const intro = page?.paragraphs[0] || FALLBACK_INTRO;

  return (
    <main className="relative w-full text-white pt-48 pb-16 min-h-screen">
      {/* Hero Section — title/intro are admin-editable via Admin > CMS Pages > about */}
      <div className="w-full flex flex-col items-center justify-center px-4 mb-32 relative z-20">
        <h1 className="text-[#1b5cb8] text-5xl md:text-7xl lg:text-[8rem] font-light leading-tight tracking-tight text-center max-w-5xl">
          {title}
        </h1>
        <p className="text-gray-500 text-lg md:text-xl font-light mt-8 max-w-2xl text-center leading-relaxed">
          {intro}
        </p>
      </div>

      {/* Mission Section */}
      <div className="w-full max-w-5xl mx-auto px-4 md:px-12 mb-32 relative z-20">
        <div className="bg-white/40 backdrop-blur-3xl rounded-[3rem] p-8 md:p-16 border border-white/50 shadow-sm">
          <h2 className="text-[#1b5cb8] text-sm font-bold tracking-widest uppercase mb-4">Our Mission</h2>
          <h3 className="text-2xl md:text-4xl lg:text-5xl font-light text-gray-800 leading-tight">
            To seamlessly integrate uncompromising acoustic engineering with effortless, human-centric design.
          </h3>
        </div>
      </div>

      {/* Values Grid */}
      <div className="w-full max-w-7xl mx-auto px-4 md:px-12 mb-32 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
          {/* Value 1 */}
          <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-sm hover:shadow-lg transition-shadow duration-300">
            <div className="w-12 h-12 rounded-full bg-[#3b82f6]/10 flex items-center justify-center mb-6">
              <div className="w-4 h-4 bg-[#3b82f6] rounded-full" />
            </div>
            <h4 className="text-2xl font-light text-[#1b5cb8] mb-4">Uncompromising Quality</h4>
            <p className="text-gray-500 font-light leading-relaxed">
              We source the highest-grade materials and custom-tune every driver to ensure studio-grade audio
              reproduction, no matter where you are.
            </p>
          </div>

          {/* Value 2 */}
          <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-sm hover:shadow-lg transition-shadow duration-300">
            <div className="w-12 h-12 rounded-full bg-[#8b5cf6]/10 flex items-center justify-center mb-6">
              <div className="w-4 h-4 bg-[#8b5cf6] rounded-full" />
            </div>
            <h4 className="text-2xl font-light text-[#1b5cb8] mb-4">Invisible Technology</h4>
            <p className="text-gray-500 font-light leading-relaxed">
              Technology should serve the user, not the other way around. Our Adaptive ANC and Multipoint systems work
              autonomously so you never have to think about them.
            </p>
          </div>

          {/* Value 3 */}
          <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-sm hover:shadow-lg transition-shadow duration-300">
            <div className="w-12 h-12 rounded-full bg-[#10b981]/10 flex items-center justify-center mb-6">
              <div className="w-4 h-4 bg-[#10b981] rounded-full" />
            </div>
            <h4 className="text-2xl font-light text-[#1b5cb8] mb-4">Sustainable Future</h4>
            <p className="text-gray-500 font-light leading-relaxed">
              From our easily replaceable battery architectures to our recycled aluminum chassis, we design our products
              to last a lifetime, not a season.
            </p>
          </div>

          {/* Value 4 */}
          <div className="bg-white rounded-[2rem] p-8 md:p-12 shadow-sm hover:shadow-lg transition-shadow duration-300">
            <div className="w-12 h-12 rounded-full bg-[#f59e0b]/10 flex items-center justify-center mb-6">
              <div className="w-4 h-4 bg-[#f59e0b] rounded-full" />
            </div>
            <h4 className="text-2xl font-light text-[#1b5cb8] mb-4">Human-Centric</h4>
            <p className="text-gray-500 font-light leading-relaxed">
              Every curve, button, and ear pad is meticulously crafted through thousands of hours of ergonomic testing
              to feel like an extension of yourself.
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}
