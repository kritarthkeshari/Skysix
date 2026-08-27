"use client";

import { useEffect, useState } from "react";
import { Tag, Check, Copy } from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import { formatPrice } from "@/lib/format";

interface Offer {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number;
}

function describe(offer: Offer): string {
  const amount =
    offer.discountType === "percentage" ? `${offer.discountValue}% off` : `${formatPrice(offer.discountValue)} off`;
  const cap =
    offer.discountType === "percentage" && offer.maxDiscount ? ` up to ${formatPrice(offer.maxDiscount)}` : "";
  const min = offer.minOrderAmount > 0 ? ` on orders above ${formatPrice(offer.minOrderAmount)}` : "";
  return `${amount}${cap}${min}`;
}

/** "Available offers" block — pulls active coupons that apply to this product/category from the admin coupon list. */
export default function ProductOffers({ slug, category }: { slug: string; category: string }) {
  const [offers, setOffers] = useState<Offer[] | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ offers: Offer[] }>(
      `/api/coupons/for-product?slug=${encodeURIComponent(slug)}&category=${encodeURIComponent(category)}`
    )
      .then((data) => setOffers(data.offers))
      .catch(() => setOffers([]));
  }, [slug, category]);

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      // clipboard unavailable: nothing more we can do here
    }
  }

  if (!offers?.length) return null;

  return (
    <div className="mt-8">
      <span className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
        <Tag size={16} className="text-[#3b82f6]" strokeWidth={1.75} aria-hidden="true" />
        Available Offers
      </span>
      <div className="flex flex-col gap-2">
        {offers.map((offer) => (
          <div
            key={offer.code}
            className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-blue-200 bg-blue-50/50 px-4 py-3"
          >
            <p className="text-sm text-gray-600">
              <span className="font-semibold text-[#1b5cb8]">{offer.code}</span> — {describe(offer)}
            </p>
            <button
              type="button"
              onClick={() => copyCode(offer.code)}
              className="inline-flex items-center gap-1 shrink-0 text-xs font-medium text-[#1b5cb8] hover:text-[#3b82f6] focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
            >
              {copiedCode === offer.code ? (
                <>
                  <Check size={14} strokeWidth={2} /> Copied
                </>
              ) : (
                <>
                  <Copy size={14} strokeWidth={1.75} /> Copy
                </>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
