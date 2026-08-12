import Link from "next/link";

interface BannerData {
  id: string;
  image: string;
  title: string;
  subtitle?: string;
  ctaText?: string;
  ctaUrl?: string;
}

/** Renders the admin's first active banner (Admin > Banners) when one exists, falling back to the default promo. */
export default function PromotionalBanner({ banners = [] }: { banners?: BannerData[] }) {
  const banner = banners[0];

  if (banner) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 md:px-12 py-8 relative z-20">
        <div
          className="rounded-[2rem] px-8 md:px-16 py-10 md:py-14 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative bg-[#1b5cb8] bg-cover bg-center"
          style={
            banner.image
              ? {
                  backgroundImage: `linear-gradient(to right, rgba(27,92,184,0.85), rgba(27,92,184,0.6)), url(${banner.image})`,
                }
              : undefined
          }
        >
          <div className="relative z-10 text-center md:text-left">
            <span className="text-white/70 text-xs font-bold tracking-widest uppercase">Limited Time</span>
            <h3 className="text-white text-2xl md:text-4xl font-light mt-2">{banner.title}</h3>
            {banner.subtitle && <p className="text-white/70 font-light mt-2">{banner.subtitle}</p>}
          </div>
          {banner.ctaText && (
            <Link
              href={banner.ctaUrl || "/products"}
              className="relative z-10 shrink-0 bg-white text-[#1b5cb8] hover:bg-blue-50 font-medium px-8 py-3.5 rounded-full transition-colors whitespace-nowrap"
            >
              {banner.ctaText}
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-12 py-8 relative z-20">
      <div className="bg-[#1b5cb8] rounded-[2rem] px-8 md:px-16 py-10 md:py-14 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute -left-10 -bottom-16 w-48 h-48 bg-[#8b5cf6]/20 rounded-full blur-2xl" />
        <div className="relative z-10 text-center md:text-left">
          <span className="text-white/70 text-xs font-bold tracking-widest uppercase">Limited Time</span>
          <h3 className="text-white text-2xl md:text-4xl font-light mt-2">Get 15% off your first order</h3>
          <p className="text-white/70 font-light mt-2">Use code WELCOME15 at checkout.</p>
        </div>
        <Link
          href="/products"
          className="relative z-10 shrink-0 bg-white text-[#1b5cb8] hover:bg-blue-50 font-medium px-8 py-3.5 rounded-full transition-colors whitespace-nowrap"
        >
          Shop Now
        </Link>
      </div>
    </div>
  );
}
