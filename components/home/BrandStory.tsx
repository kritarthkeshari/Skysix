import Link from "next/link";

const STATS = [
  { value: "2026", label: "Year founded" },
  { value: "100%", label: "Engineered in-house" },
  { value: "1", label: "Team, one standard" },
];

export default function BrandStory() {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 md:px-12 py-16 md:py-24 relative z-20">
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-2">
        <div className="p-8 sm:p-10 md:p-12 lg:p-14 flex flex-col justify-center">
          <span className="text-[#1b5cb8] text-xs font-bold tracking-widest uppercase mb-4">Our Story</span>
          <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl font-light text-gray-800 leading-tight mb-5">
            Founded in 2026 on a simple idea: audio technology should feel invisible, not intrusive.
          </h3>
          <p className="text-gray-500 font-light leading-relaxed mb-8 max-w-xl">
            Every Skyxis product is engineered in-house, from the driver tuning to the ANC firmware — so the sound, the
            fit, and the feel all come from one team with one standard.
          </p>
          <Link
            href="/about"
            className="inline-flex w-fit items-center gap-2 text-[#1b5cb8] hover:text-[#3b82f6] font-medium text-sm border-b border-[#1b5cb8] pb-1 transition-colors"
          >
            Learn more about Skyxis
          </Link>
        </div>
        <div className="bg-[#1b5cb8] p-8 sm:p-10 md:p-12 lg:p-14 flex flex-col justify-center gap-6 text-white">
          {STATS.map((stat, i) => (
            <div key={stat.label}>
              {i > 0 && <div className="h-px bg-white/20 mb-6" />}
              <p className="text-4xl md:text-5xl font-light">{stat.value}</p>
              <p className="text-blue-100 text-sm font-light mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
