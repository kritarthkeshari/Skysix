"use client";

import { useEffect, useRef, useState } from "react";
import { ProductCategory, ProductHighlight } from "@/types/product";

// Product photography isn't shot to one common scale — an over-ear headphone frame and a
// charger brick fill very different amounts of the same box. Nudge by category so every
// highlight image reads as a similar visual weight without touching the source assets.
const CATEGORY_IMAGE_SCALE: Record<ProductCategory, number> = {
  Headphones: 0.9,
  Earbuds: 0.8,
  Accessories: 1.05,
};

function FeatureCard({
  highlight,
  imageScale,
  hero = false,
  index,
  visible,
}: {
  highlight: ProductHighlight;
  imageScale: number;
  hero?: boolean;
  index: number;
  visible: boolean;
}) {
  return (
    <div
      style={{ transitionDelay: visible ? `${Math.min(index, 5) * 90}ms` : "0ms" }}
      className={`group h-full flex flex-col bg-white rounded-[2rem] shadow-sm overflow-hidden transition-all duration-700 ease-out motion-reduce:transition-none motion-reduce:translate-y-0 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      }`}
    >
      <div className="flex-1 min-h-0 flex items-center justify-center bg-gray-50 p-6 md:p-8 overflow-hidden">
        <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none">
          {/* eslint-disable-next-line @next/next/no-img-element -- gif support needs a plain img, next/image re-encodes gifs to a static frame */}
          <img
            src={highlight.media}
            alt={highlight.title}
            loading="lazy"
            style={{ transform: `scale(${imageScale})` }}
            className="w-full h-full object-contain"
          />
        </div>
      </div>
      <div className={`border-t border-gray-100 ${hero ? "px-6 py-6 md:px-8 md:py-7" : "px-6 py-5 md:px-7 md:py-6"}`}>
        <h3 className={`font-semibold text-gray-900 mb-1 ${hero ? "text-base md:text-lg" : "text-sm md:text-base"}`}>
          {highlight.title}
        </h3>
        <p className={`text-gray-500 leading-relaxed ${hero ? "text-sm md:text-base" : "text-xs md:text-sm"}`}>
          {highlight.description}
        </p>
      </div>
    </div>
  );
}

export default function ProductHighlights({
  highlights,
  category,
}: {
  highlights: ProductHighlight[];
  category: ProductCategory;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  if (highlights.length === 0) return null;

  const imageScale = CATEGORY_IMAGE_SCALE[category] ?? 1;
  const [hero, ...rest] = highlights;
  const supportPair = rest.slice(0, 2);
  const extra = rest.slice(2);

  return (
    <section ref={sectionRef} className="py-20 md:py-28 border-t border-gray-100">
      <h2 className="text-center text-[clamp(1.5rem,2.8vw,2.25rem)] font-medium text-[#1b5cb8] mb-12 md:mb-16">
        Product Highlights
      </h2>

      {supportPair.length === 2 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-2 gap-6 lg:gap-8">
          <div className="lg:col-span-7 lg:row-span-2">
            <FeatureCard highlight={hero} imageScale={imageScale} hero index={0} visible={visible} />
          </div>
          <div className="lg:col-span-5 lg:row-start-1">
            <FeatureCard highlight={supportPair[0]} imageScale={imageScale} index={1} visible={visible} />
          </div>
          <div className="lg:col-span-5 lg:row-start-2">
            <FeatureCard highlight={supportPair[1]} imageScale={imageScale} index={2} visible={visible} />
          </div>
        </div>
      ) : supportPair.length === 1 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <div className="lg:col-span-7">
            <FeatureCard highlight={hero} imageScale={imageScale} hero index={0} visible={visible} />
          </div>
          <div className="lg:col-span-5">
            <FeatureCard highlight={supportPair[0]} imageScale={imageScale} index={1} visible={visible} />
          </div>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto">
          <FeatureCard highlight={hero} imageScale={imageScale} hero index={0} visible={visible} />
        </div>
      )}

      {extra.length > 0 && (
        <div className="mt-6 lg:mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-8">
          {extra.map((highlight, i) => (
            <div key={highlight.title + i} className="h-72">
              <FeatureCard highlight={highlight} imageScale={imageScale} index={i + 3} visible={visible} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
