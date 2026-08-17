import Link from "next/link";

export default function BrandStory() {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 md:px-12 py-16 md:py-24 relative z-20">
      <div className="bg-white/40 backdrop-blur-3xl rounded-[3rem] p-8 md:p-16 border border-white/50 shadow-sm flex flex-col items-start">
        <h2 className="text-[#1b5cb8] text-sm font-bold tracking-widest uppercase mb-4">Our Story</h2>
        <h3 className="font-serif text-2xl md:text-4xl lg:text-5xl font-light text-gray-800 leading-tight mb-6">
          Founded in 2026 on a simple idea: audio technology should feel invisible, not intrusive.
        </h3>
        <p className="text-gray-500 font-light leading-relaxed max-w-2xl mb-8">
          Every Skyxis product is engineered in-house, from the driver tuning to the ANC firmware — so the sound, the
          fit, and the feel all come from one team with one standard.
        </p>
        <Link
          href="/about"
          className="text-[#1b5cb8] hover:text-[#3b82f6] font-medium text-sm border-b border-[#1b5cb8] pb-1 transition-colors"
        >
          Learn more about Skyxis
        </Link>
      </div>
    </div>
  );
}
