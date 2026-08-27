"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PackageCheck, RotateCcw, Truck, Share2, Check, ShieldCheck } from "lucide-react";
import { Product } from "@/types/product";
import { useCart } from "@/components/cart/CartProvider";
import { getEffectivePrice, getStockStatus, resolveVariantImage, resolveVariantLabels } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import PriceDisplay from "@/components/product/PriceDisplay";
import QuantitySelector from "@/components/product/QuantitySelector";
import ProductGallery from "@/components/product/ProductGallery";
import RatingStars from "@/components/shared/RatingStars";
import WishlistButton from "@/components/product/WishlistButton";
import QuickProductHighlights from "@/components/product/QuickProductHighlights";
import ProductOffers from "@/components/product/ProductOffers";

const BADGE_STYLES: Record<NonNullable<Product["badge"]>, string> = {
  New: "text-[#3b82f6] bg-blue-50",
  Bestseller: "text-[#f59e0b] bg-amber-50",
  "Limited Edition": "text-[#8b5cf6] bg-purple-50",
};

export default function ProductDetailView({ product, preview = false }: { product: Product; preview?: boolean }) {
  const router = useRouter();
  const { addItem } = useCart();
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const group of product.variants) {
      if (group.options[0]) initial[group.name] = group.options[0].value;
    }
    return initial;
  });
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [shared, setShared] = useState(false);

  async function handleShare() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const shareData = { title: product.name, text: product.shortDescription, url };
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // user cancelled the native share sheet — fall through to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShared(true);
      window.setTimeout(() => setShared(false), 2000);
    } catch {
      // clipboard unavailable: nothing more we can do here
    }
  }

  const stockStatus = getStockStatus(product.stock);
  const outOfStock = !stockStatus.inStock;

  const effectivePrice = useMemo(() => getEffectivePrice(product, selectedVariants), [product, selectedVariants]);
  const variantImage = useMemo(() => resolveVariantImage(product, selectedVariants), [product, selectedVariants]);

  function handleAddToCart() {
    if (preview) return;
    addItem(product, quantity, resolveVariantLabels(product, selectedVariants), effectivePrice);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2000);
  }

  function handleBuyNow() {
    if (preview) return;
    addItem(product, quantity, resolveVariantLabels(product, selectedVariants), effectivePrice);
    router.push("/checkout");
  }

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 lg:items-start">
        <div className="lg:sticky lg:top-24">
          <ProductGallery
            images={product.images}
            category={product.category}
            modelPath={product.modelPath}
            productName={product.name}
            variantImage={variantImage}
          />
        </div>

        <div className="flex flex-col">
          <div className="flex items-start justify-between gap-4">
            {product.badge ? (
              <span
                className={`self-start ${BADGE_STYLES[product.badge]} text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full mb-4`}
              >
                {product.badge}
              </span>
            ) : (
              <span />
            )}
            {preview ? (
              <span className="self-start text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full bg-amber-50 text-amber-600">
                Preview
              </span>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share this product"
                  className="flex items-center justify-center w-11 h-11 rounded-full bg-white/80 backdrop-blur-md shadow-sm hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
                >
                  {shared ? (
                    <Check size={18} className="text-[#10b981]" strokeWidth={2} />
                  ) : (
                    <Share2 size={18} className="text-gray-500" strokeWidth={1.75} />
                  )}
                </button>
                <WishlistButton productId={product.id} productName={product.name} size={20} className="w-11 h-11" />
              </div>
            )}
          </div>

          <h1 className="text-[#1b5cb8] text-3xl md:text-5xl font-light leading-tight mb-1">{product.name}</h1>
          <p className="text-xs text-gray-400 mb-3">SKU: {product.sku}</p>

          <a
            href="#reviews"
            className="self-start mb-4 hover:underline underline-offset-4 rounded focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
          >
            <RatingStars rating={product.rating} reviewCount={product.reviewCount} size={16} />
          </a>

          <p className="text-gray-500 font-light leading-relaxed mb-6">{product.description}</p>

          <PriceDisplay price={effectivePrice} originalPrice={product.originalPrice} size="lg" />

          <p className={`mt-4 text-sm font-medium ${stockStatus.colorClass}`}>{stockStatus.label}</p>

          {!preview && <ProductOffers slug={product.slug} category={product.category} />}

          {product.variants.map((group) => (
            <div key={group.name} className="mt-6">
              <span className="block text-sm font-medium text-gray-700 mb-3">{group.name}</span>
              <div className="flex flex-wrap gap-2" role="group" aria-label={group.name}>
                {group.options.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selectedVariants[group.name] === option.value}
                    onClick={() => setSelectedVariants((prev) => ({ ...prev, [group.name]: option.value }))}
                    className={`flex flex-col items-center gap-2 w-24 p-3 rounded-2xl border-2 text-center transition-colors ${
                      selectedVariants[group.name] === option.value
                        ? "border-[#1b5cb8] bg-blue-50"
                        : "border-gray-200 hover:border-[#3b82f6]"
                    }`}
                  >
                    {option.image && (
                      // eslint-disable-next-line @next/next/no-img-element -- swatch thumbnail, next/image overhead not worth it
                      <img src={option.image} alt="" className="w-14 h-14 rounded-xl object-cover" />
                    )}
                    <span className="text-xs font-medium text-gray-700 leading-tight">
                      {option.label}
                      {option.priceDelta ? ` (+${formatPrice(option.priceDelta)})` : ""}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="mt-8 flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">Quantity</span>
            <QuantitySelector quantity={quantity} onChange={setQuantity} max={product.stock} />
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={outOfStock || preview}
              onClick={handleAddToCart}
              className="flex-1 bg-white border-2 border-[#1b5cb8] text-[#1b5cb8] hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed font-medium py-3.5 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-[#1b5cb8]"
            >
              {justAdded ? "Added to Cart ✓" : "Add to Cart"}
            </button>
            <button
              type="button"
              disabled={outOfStock || preview}
              onClick={handleBuyNow}
              className="flex-1 bg-[#1b5cb8] hover:bg-[#3b82f6] text-white disabled:bg-gray-300 disabled:cursor-not-allowed font-medium py-3.5 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b5cb8]"
            >
              Buy Now
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {product.warranty && (
              <div className="flex items-start gap-3 bg-gray-50 rounded-2xl p-4 sm:col-span-2">
                <ShieldCheck
                  size={20}
                  className="text-[#3b82f6] shrink-0 mt-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-medium text-gray-800">Warranty</p>
                  <p className="text-xs text-gray-500 mt-0.5">{product.warranty}</p>
                </div>
              </div>
            )}
            <Link
              href="/policies/shipping"
              className="flex items-start gap-3 bg-gray-50 hover:bg-gray-100 rounded-2xl p-4 transition-colors"
            >
              <Truck size={20} className="text-[#3b82f6] shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-gray-800">Delivery</p>
                <p className="text-xs text-gray-500 mt-0.5">{product.deliveryEstimate} &middot; Shipping policy</p>
              </div>
            </Link>
            <Link
              href="/policies/return"
              className="flex items-start gap-3 bg-gray-50 hover:bg-gray-100 rounded-2xl p-4 transition-colors"
            >
              <RotateCcw size={20} className="text-[#3b82f6] shrink-0 mt-0.5" strokeWidth={1.75} aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-gray-800">Returns</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  30-day free returns &amp; exchanges &middot; Return policy
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-12">
        <QuickProductHighlights images={product.highlightImages} />
      </div>

      <div className="pt-12 border-t border-gray-100 max-w-2xl mx-auto w-full">
        <h2 className="flex items-center gap-2 text-lg font-medium text-gray-800 mb-4">
          <PackageCheck size={20} className="text-[#3b82f6]" strokeWidth={1.75} aria-hidden="true" />
          Specifications
        </h2>
        <div className="flex flex-col">
          {product.specs.map((spec) => (
            <div
              key={spec.label}
              className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0"
            >
              <span className="text-gray-500 text-sm">{spec.label}</span>
              <span className="text-gray-800 text-sm font-medium text-right max-w-[55%]">{spec.value}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
