"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ShieldCheck, Sparkles, Leaf, Users, Award, Heart, Zap, Globe, LucideIcon } from "lucide-react";

const VALUE_ICONS: Record<string, { icon: LucideIcon; color: string }> = {
  shield: { icon: ShieldCheck, color: "#3b82f6" },
  sparkles: { icon: Sparkles, color: "#8b5cf6" },
  leaf: { icon: Leaf, color: "#10b981" },
  users: { icon: Users, color: "#f59e0b" },
  award: { icon: Award, color: "#ec4899" },
  heart: { icon: Heart, color: "#ef4444" },
  zap: { icon: Zap, color: "#eab308" },
  globe: { icon: Globe, color: "#06b6d4" },
};

export interface AboutValue {
  icon: string;
  title: string;
  description: string;
}

export interface AboutStoryBlock {
  image: string;
  alt: string;
  heading: string;
  text: string;
}

export default function AboutContent({
  title,
  intro,
  missionHeading,
  storyBlocks,
  values,
}: {
  title: string;
  intro: string;
  missionHeading: string;
  storyBlocks: AboutStoryBlock[];
  values: AboutValue[];
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const targets = rootRef.current?.querySelectorAll<HTMLElement>(".reveal") ?? [];

    const triggers = Array.from(targets).map((el) =>
      gsap.fromTo(
        el,
        { opacity: 0, y: 36 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 88%" },
        }
      )
    );

    return () => {
      triggers.forEach((t) => t.scrollTrigger?.kill());
    };
  }, [storyBlocks.length, values.length]);

  return (
    <div ref={rootRef}>
      {/* Hero — title/intro are admin-editable via Admin > CMS Pages > about */}
      <div className="reveal w-full flex flex-col items-center justify-center px-4 mb-24 md:mb-32 relative z-20">
        <h1 className="text-[#1b5cb8] text-5xl md:text-7xl lg:text-[8rem] font-light leading-tight tracking-tight text-center max-w-5xl">
          {title}
        </h1>
        <p className="text-gray-500 text-lg md:text-xl font-light mt-8 max-w-2xl text-center leading-relaxed">
          {intro}
        </p>
      </div>

      {/* Story Blocks — alternating image/content rows, admin-editable via Admin > About Page */}
      {storyBlocks.length > 0 && (
        <div className="w-full max-w-6xl mx-auto px-4 md:px-12 mb-24 md:mb-32 relative z-20 flex flex-col gap-16 md:gap-24">
          {storyBlocks.map((block, i) => {
            const imageOnRight = i % 2 === 0;
            return (
              <div key={i} className="reveal grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10 items-center">
                <div
                  className={`relative aspect-[4/3] rounded-2xl md:rounded-[1.75rem] overflow-hidden bg-gray-100 md:col-span-1 ${imageOnRight ? "md:order-2" : "md:order-1"}`}
                >
                  <Image
                    src={block.image}
                    alt={block.alt}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className={`md:col-span-2 ${imageOnRight ? "md:order-1" : "md:order-2"}`}>
                  <h3 className="text-2xl md:text-3xl font-light text-gray-800 leading-tight mb-4">{block.heading}</h3>
                  <div
                    className="rich-content text-gray-500 font-light leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: block.text }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Mission Section */}
      <div className="reveal w-full max-w-5xl mx-auto px-4 md:px-12 mb-24 md:mb-32 relative z-20">
        <div className="bg-white/40 backdrop-blur-3xl rounded-[3rem] p-8 md:p-16 border border-white/50 shadow-sm">
          <h2 className="text-[#1b5cb8] text-sm font-bold tracking-widest uppercase mb-4">Our Mission</h2>
          <div
            className="rich-content text-2xl md:text-4xl lg:text-5xl font-light text-gray-800 leading-tight"
            dangerouslySetInnerHTML={{ __html: missionHeading }}
          />
        </div>
      </div>

      {/* Values Grid — admin-editable via Admin > About Page */}
      {values.length > 0 && (
        <div className="w-full max-w-7xl mx-auto px-4 md:px-12 mb-24 md:mb-32 relative z-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
            {values.map((value, i) => {
              const { icon: Icon, color } = VALUE_ICONS[value.icon] ?? VALUE_ICONS.sparkles;
              return (
                <div
                  key={i}
                  className="reveal group bg-white rounded-[2rem] p-8 md:p-12 shadow-sm hover:shadow-lg transition-shadow duration-300"
                >
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110"
                    style={{ backgroundColor: `${color}1a`, color }}
                  >
                    <Icon size={22} strokeWidth={1.75} />
                  </div>
                  <h4 className="text-2xl font-light text-[#1b5cb8] mb-4">{value.title}</h4>
                  <div
                    className="rich-content text-gray-500 font-light leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: value.description }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
