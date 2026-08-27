"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Headphones, Rotate3d, Zap } from "lucide-react";
import { ProductCategory, ProductImage } from "@/types/product";
import ProductModelViewer from "@/components/canvas/ProductModelViewer";

const CATEGORY_ICON = {
  Headphones: Headphones,
  Earbuds: Headphones,
  Accessories: Zap,
} as const;

const AUTOPLAY_MS = 4000;

interface ProductGalleryProps {
  images: ProductImage[];
  category: ProductCategory;
  modelPath?: string;
  productName: string;
  /** photo for the currently selected variant option, shown in place of the gallery when set */
  variantImage?: string;
}

type ActiveView = { type: "image"; index: number } | { type: "3d" } | { type: "variant" };

export default function ProductGallery({
  images,
  category,
  modelPath,
  productName,
  variantImage,
}: ProductGalleryProps) {
  const [active, setActive] = useState<ActiveView>(
    variantImage
      ? { type: "variant" }
      : images[0]?.src
        ? { type: "image", index: 0 }
        : modelPath
          ? { type: "3d" }
          : { type: "image", index: 0 }
  );
  const [paused, setPaused] = useState(false);
  const Icon = CATEGORY_ICON[category];
  const activeImage = active.type === "image" ? images[active.index] : undefined;

  // A variant with its own photo takes over the main view until the shopper picks something else.
  // (Adjusting state during render, not in an effect — React's documented pattern for "reset on prop change".)
  const [prevVariantImage, setPrevVariantImage] = useState(variantImage);
  if (variantImage !== prevVariantImage) {
    setPrevVariantImage(variantImage);
    if (variantImage) setActive({ type: "variant" });
  }

  // Auto-advance through the gallery images; pauses on hover/touch and once a variant photo or the 3D view is active.
  useEffect(() => {
    if (paused || active.type !== "image" || images.length < 2) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev.type === "image" ? { type: "image", index: (prev.index + 1) % images.length } : prev));
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, active.type, images.length]);

  // Manual prev/next — steps through the plain images, wrapping around; jumps in from the 3D/variant view too.
  function step(delta: number) {
    if (images.length < 2) return;
    const current = active.type === "image" ? active.index : 0;
    setActive({ type: "image", index: (current + delta + images.length) % images.length });
  }

  return (
    <div className="flex flex-col gap-4" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative w-full aspect-square rounded-[2rem] overflow-hidden bg-gray-50 shadow-sm">
        {active.type === "3d" && modelPath ? (
          <ProductModelViewer modelPath={modelPath} scale={1.4} position={[0, -0.1, 0]} />
        ) : active.type === "variant" && variantImage ? (
          <Image
            src={variantImage}
            alt={`${productName} — selected variant`}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            loading="eager"
            fetchPriority="high"
            className="object-cover"
          />
        ) : activeImage?.src ? (
          <Image
            src={activeImage.src}
            alt={activeImage.alt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            loading="eager"
            fetchPriority="high"
            className="object-cover"
          />
        ) : (
          <div className={`w-full h-full flex items-center justify-center ${activeImage?.color ?? "bg-gray-100"}`}>
            <Icon className="text-black/10" size={120} strokeWidth={1} aria-hidden="true" />
          </div>
        )}

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center justify-center w-9 h-9 rounded-full bg-white/80 backdrop-blur-md shadow-sm hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
            >
              <ChevronLeft size={20} className="text-gray-600" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center w-9 h-9 rounded-full bg-white/80 backdrop-blur-md shadow-sm hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6]"
            >
              <ChevronRight size={20} className="text-gray-600" strokeWidth={2} />
            </button>
          </>
        )}
      </div>

      <div
        className="flex items-center gap-3 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-1"
        role="tablist"
        aria-label={`${productName} views`}
      >
        {variantImage && (
          <button
            type="button"
            role="tab"
            aria-selected={active.type === "variant"}
            onClick={() => setActive({ type: "variant" })}
            className={`relative w-16 h-16 shrink-0 snap-start rounded-xl overflow-hidden border-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6] ${
              active.type === "variant" ? "border-[#3b82f6]" : "border-transparent"
            }`}
          >
            <Image src={variantImage} alt="Selected variant" fill sizes="64px" className="object-cover" />
          </button>
        )}
        {modelPath && (
          <button
            type="button"
            role="tab"
            aria-selected={active.type === "3d"}
            onClick={() => setActive({ type: "3d" })}
            className={`w-16 h-16 shrink-0 snap-start rounded-xl flex items-center justify-center border-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6] ${
              active.type === "3d" ? "border-[#3b82f6] bg-blue-50" : "border-transparent bg-gray-50 hover:bg-gray-100"
            }`}
          >
            <Rotate3d size={22} className="text-[#3b82f6]" strokeWidth={1.75} aria-hidden="true" />
            <span className="sr-only">3D view</span>
          </button>
        )}
        {images.map((image, index) => (
          <button
            key={index}
            type="button"
            role="tab"
            aria-selected={active.type === "image" && active.index === index}
            onClick={() => setActive({ type: "image", index })}
            className={`relative w-16 h-16 shrink-0 snap-start rounded-xl overflow-hidden flex items-center justify-center border-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6] ${
              image.src ? "" : image.color
            } ${active.type === "image" && active.index === index ? "border-[#3b82f6]" : "border-transparent"}`}
          >
            {image.src && <Image src={image.src} alt={image.alt} fill sizes="64px" className="object-cover" />}
            <span className="sr-only">{image.alt}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
