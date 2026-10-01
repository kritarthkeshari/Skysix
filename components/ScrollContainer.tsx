"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Scene from "./canvas/Scene";

export default function ScrollContainer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const feature1Ref = useRef<HTMLDivElement>(null);
  const feature2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    if (!containerRef.current || !titleRef.current || !feature1Ref.current || !feature2Ref.current) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
      },
    });

    // Fade out title
    tl.to(titleRef.current, { opacity: 0, y: -50, duration: 15 });

    // Fade in Feature 1, hold so it's actually readable, then fade out
    tl.fromTo(feature1Ref.current, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 15 });
    tl.to(feature1Ref.current, { opacity: 1, y: 0, duration: 15 });
    tl.to(feature1Ref.current, { opacity: 0, y: -50, duration: 15 });

    // Fade in Feature 2, hold, then fade out
    tl.fromTo(feature2Ref.current, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 15 });
    tl.to(feature2Ref.current, { opacity: 1, y: 0, duration: 15 });
    tl.to(feature2Ref.current, { opacity: 0, y: -50, duration: 15 });

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <div ref={containerRef} id="hero-scroll-container" className="w-full relative z-0" style={{ height: "400vh" }}>
      <div className="sticky top-0 left-0 w-full h-screen overflow-hidden z-0">
        {/* The 3D Scene is now encapsulated here and will scroll away naturally! */}
        <Scene />

        {/* Title Section */}
        <div className="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-start pt-32 pointer-events-none z-10">
          <div ref={titleRef} className="text-center font-sans tracking-tight text-white flex flex-col items-center">
            <h1 className="text-4xl sm:text-6xl md:text-8xl font-light mb-2">Skyxis Pulse</h1>
            <h2 className="text-4xl sm:text-6xl md:text-8xl font-thin">Wireless Headphone</h2>
          </div>
        </div>

        {/* Feature 1 */}
        <div className="absolute top-0 left-0 w-full h-full flex flex-col items-start justify-center pl-6 sm:pl-8 md:pl-24 pointer-events-none z-10">
          <div
            ref={feature1Ref}
            className="text-white max-w-[280px] sm:max-w-sm md:max-w-md opacity-0 bg-white/20 backdrop-blur-2xl border border-white/40 p-6 md:p-10 rounded-[2rem] shadow-[0_8px_32px_rgba(0,0,0,0.1)]"
          >
            <h3 className="text-3xl sm:text-4xl md:text-5xl font-semibold mb-3 md:mb-5 drop-shadow-md text-[#1a4a98]">Adaptive ANC</h3>
            <p className="text-base sm:text-lg md:text-xl font-medium text-white/95 drop-shadow-sm">
              Real-time noise cancellation that perfectly adapts to your environment up to 50,000 times per second.
            </p>
          </div>
        </div>

        {/* Feature 2 */}
        <div className="absolute top-0 left-0 w-full h-full flex flex-col items-end justify-center pr-6 sm:pr-8 md:pr-24 pointer-events-none z-10 text-right">
          <div
            ref={feature2Ref}
            className="text-white max-w-[280px] sm:max-w-sm md:max-w-md opacity-0 bg-white/20 backdrop-blur-2xl border border-white/40 p-6 md:p-10 rounded-[2rem] shadow-[0_8px_32px_rgba(0,0,0,0.1)]"
          >
            <h3 className="text-3xl sm:text-4xl md:text-5xl font-semibold mb-3 md:mb-5 drop-shadow-md text-[#1a4a98]">Spatial Audio</h3>
            <p className="text-base sm:text-lg md:text-xl font-medium text-white/95 drop-shadow-sm">
              Immersive 3D audio with dynamic head tracking that puts you right in the center of the music.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
