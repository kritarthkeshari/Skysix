"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { ProductImage } from "@/types/product";
import ProductModelViewer from "@/components/canvas/ProductModelViewer";

export type LightboxView = { type: "image"; index: number } | { type: "3d" } | { type: "variant" };

interface ImageLightboxProps {
  images: ProductImage[];
  modelPath?: string;
  variantImage?: string;
  productName: string;
  initial: LightboxView;
  onClose: () => void;
}

/** Full-screen zoomed view opened by clicking the gallery — Flipkart-style click-to-enlarge, 3D view included. */
export default function ImageLightbox({
  images,
  modelPath,
  variantImage,
  productName,
  initial,
  onClose,
}: ImageLightboxProps) {
  const [active, setActive] = useState<LightboxView>(initial);
  const [mounted, setMounted] = useState(false);

  /* eslint-disable-next-line react-hooks/set-state-in-effect -- standard portal-mount guard: document.body isn't available during SSR */
  useEffect(() => setMounted(true), []);

  function step(delta: number) {
    if (images.length < 2) return;
    setActive((prev) => {
      const current = prev.type === "image" ? prev.index : 0;
      return { type: "image", index: (current + delta + images.length) % images.length };
    });
  }

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    }
    document.addEventListener("keydown", handleKeyDown);
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.classList.add("lightbox-open");
    window.__lenis?.stop();
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      document.body.classList.remove("lightbox-open");
      window.__lenis?.start();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- step closes over stable images.length only
  }, [onClose]);

  const activeImage = active.type === "image" ? images[active.index] : undefined;

  // Portaled to <body>: rendered inline, an ancestor's `relative z-*` (the product page's own
  // section wrappers) traps this fixed overlay inside its stacking context, letting normal-flow
  // page content (e.g. the rating stars) paint above it despite z-80.
  if (!mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${productName} — enlarged view`}
      className="fixed inset-0 z-[9999] bg-black/30 backdrop-blur-2xl flex items-center justify-center"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute z-10 top-4 right-4 flex items-center justify-center w-11 h-11 rounded-full bg-black/25 backdrop-blur-sm hover:bg-black/40 text-white transition-colors focus-visible:outline-2 focus-visible:outline-white"
      >
        <X size={22} strokeWidth={1.75} />
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              step(-1);
            }}
            aria-label="Previous image"
            className="absolute z-10 left-4 top-1/2 -translate-y-1/2 flex items-center justify-center w-12 h-12 rounded-full bg-black/25 backdrop-blur-sm hover:bg-black/40 text-white transition-colors focus-visible:outline-2 focus-visible:outline-white"
          >
            <ChevronLeft size={24} strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              step(1);
            }}
            aria-label="Next image"
            className="absolute z-10 right-4 top-1/2 -translate-y-1/2 flex items-center justify-center w-12 h-12 rounded-full bg-black/25 backdrop-blur-sm hover:bg-black/40 text-white transition-colors focus-visible:outline-2 focus-visible:outline-white"
          >
            <ChevronRight size={24} strokeWidth={2} />
          </button>
        </>
      )}

      <div className="relative z-0 w-[90vw] h-[85vh] max-w-4xl" onClick={(e) => e.stopPropagation()}>
        {active.type === "3d" && modelPath ? (
          <ProductModelViewer modelPath={modelPath} scale={2} position={[0, -0.1, 0]} />
        ) : active.type === "variant" && variantImage ? (
          <Image
            src={variantImage}
            alt={`${productName} — selected variant`}
            fill
            sizes="90vw"
            className="object-contain"
          />
        ) : activeImage?.src ? (
          <Image src={activeImage.src} alt={activeImage.alt} fill sizes="90vw" className="object-contain" />
        ) : null}
      </div>
    </div>,
    document.body
  );
}
