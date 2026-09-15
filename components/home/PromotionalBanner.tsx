import Link from "next/link";
import { CreditCard, Headphones, MessageCircle, Truck } from "lucide-react";
import FallbackImage from "@/components/shared/FallbackImage";

interface BannerData {
  id: string;
  image: string;
  title: string;
  subtitle?: string;
  ctaText?: string;
  ctaUrl?: string;
}

const TRUST_ITEMS = [
  { icon: Truck, label: "Free Shipping" },
  { icon: CreditCard, label: "Secure Payment" },
  { icon: MessageCircle, label: "24/7 Support" },
];

/** Renders the admin's first active banner (Admin > Banners) when one exists, falling back to the default promo. */
export default function PromotionalBanner({ banners = [] }: { banners?: BannerData[] }) {
  const banner = banners[0];
  const title = banner?.title || "Get 15% off your first order";
  const subtitle =
    banner?.subtitle || "Use code WELCOME15 at checkout and start your audio journey with premium sound.";
  const ctaText = banner?.ctaText || "Shop Now";
  const ctaUrl = banner?.ctaUrl || "/products";

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-12 py-8 relative z-20">
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1b5cb8] to-[#3b82f6] px-6 sm:px-10 md:px-16 py-10 md:py-14 flex flex-col md:flex-row items-center gap-10 md:gap-6">
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-white/10 rounded-full blur-2xl" aria-hidden="true" />
        <div
          className="absolute -left-10 -bottom-16 w-48 h-48 bg-[#8b5cf6]/20 rounded-full blur-2xl"
          aria-hidden="true"
        />

        {/* Text content */}
        <div className="relative z-10 flex-1 text-center md:text-left max-w-lg">
          <span className="inline-block bg-white/15 text-white text-[10px] md:text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full mb-4">
            Limited Time Offer
          </span>
          <h3 className="text-white text-2xl sm:text-3xl md:text-4xl font-light leading-tight">{title}</h3>
          <p className="text-white/70 font-light mt-3">{subtitle}</p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-6 gap-y-2 mt-6">
            {TRUST_ITEMS.map(({ icon: Icon, label }) => (
              <span key={label} className="flex items-center gap-2 text-white/80 text-xs md:text-sm">
                <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                {label}
              </span>
            ))}
          </div>

          <Link
            href={ctaUrl}
            className="mt-8 inline-block bg-white text-[#1b5cb8] hover:bg-blue-50 font-medium px-8 py-3.5 rounded-full transition-colors whitespace-nowrap"
          >
            {ctaText} &rarr;
          </Link>
        </div>

        {/* Product image, anchored to the right, never overlapping the text */}
        <div className="relative z-10 shrink-0 w-40 h-40 sm:w-52 sm:h-52 md:w-64 md:h-64 flex items-center justify-center">
          {banner?.image ? (
            <FallbackImage
              src={banner.image}
              alt={title}
              className="w-full h-full object-contain drop-shadow-2xl"
              iconSize={48}
            />
          ) : (
            <>
              <div className="absolute inset-0 bg-white/10 rounded-full blur-xl" aria-hidden="true" />
              <Headphones size={96} strokeWidth={1} className="relative text-white/80" aria-hidden="true" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
