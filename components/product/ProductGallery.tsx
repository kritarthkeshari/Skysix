"use client";

import { useState } from "react";
import Image from "next/image";
import { Headphones, Rotate3d, Zap } from "lucide-react";
import { ProductCategory, ProductImage } from "@/types/product";
import ProductModelViewer from "@/components/canvas/ProductModelViewer";

const CATEGORY_ICON = {
  Headphones: Headphones,
  Earbuds: Headphones,
  Accessories: Zap,
} as const;

interface ProductGalleryProps {
  images: ProductImage[];
  category: ProductCategory;
  modelPath?: string;
  productName: string;
}

type ActiveView = { type: "image"; index: number } | { type: "3d" };

export default function ProductGallery({ images, category, modelPath, productName }: ProductGalleryProps) {
  const [active, setActive] = useState<ActiveView>(
    images[0]?.src ? { type: "image", index: 0 } : modelPath ? { type: "3d" } : { type: "image", index: 0 }
  );
  const Icon = CATEGORY_ICON[category];
  const activeImage = active.type === "image" ? images[active.index] : undefined;

  return (
    <div className="flex flex-col gap-4">
      <div className="relative w-full aspect-square rounded-[2rem] overflow-hidden bg-gray-50 shadow-sm">
        {active.type === "3d" && modelPath ? (
          <ProductModelViewer modelPath={modelPath} scale={1.4} position={[0, -0.1, 0]} />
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
      </div>

      <div className="flex items-center gap-3 flex-wrap" role="tablist" aria-label={`${productName} views`}>
        {modelPath && (
          <button
            type="button"
            role="tab"
            aria-selected={active.type === "3d"}
            onClick={() => setActive({ type: "3d" })}
            className={`w-16 h-16 rounded-xl flex items-center justify-center border-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6] ${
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
            className={`relative w-16 h-16 rounded-xl overflow-hidden flex items-center justify-center border-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#3b82f6] ${
              image.src ? "" : image.color
            } ${active.type === "image" && active.index === index ? "border-[#3b82f6]" : "border-transparent"}`}
          >
            {image.src && (
              <Image src={image.src} alt={image.alt} fill sizes="64px" className="object-cover" />
            )}
            <span className="sr-only">{image.alt}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
