"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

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
    <div ref={containerRef} className="w-full relative" style={{ height: "400vh" }}>
      {/* Title Section */}
      <div className="fixed top-0 left-0 w-full h-screen flex flex-col items-center justify-start pt-32 pointer-events-none z-10">
        <div ref={titleRef} className="text-center font-sans tracking-tight text-white flex flex-col items-center">
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-light mb-2">Skyxis Pulse</h1>
          <h2 className="text-4xl sm:text-6xl md:text-8xl font-thin">Wireless Headphone</h2>
        </div>
      </div>

      {/* Feature 1 */}
      <div className="fixed top-0 left-0 w-full h-screen flex flex-col items-start justify-center pl-6 sm:pl-8 md:pl-24 pointer-events-none z-10">
        <div
          ref={feature1Ref}
          className="text-white max-w-[200px] sm:max-w-xs md:max-w-sm opacity-0 bg-black/10 backdrop-blur-sm p-4 rounded-2xl"
        >
          <h3 className="text-2xl sm:text-3xl md:text-5xl font-light mb-2 md:mb-4">Adaptive ANC</h3>
          <p className="text-sm sm:text-base md:text-xl font-thin text-gray-200">
            Real-time noise cancellation that perfectly adapts to your environment up to 50,000 times per second.
          </p>
        </div>
      </div>

      {/* Feature 2 */}
      <div className="fixed top-0 left-0 w-full h-screen flex flex-col items-end justify-center pr-6 sm:pr-8 md:pr-24 pointer-events-none z-10 text-right">
        <div
          ref={feature2Ref}
          className="text-white max-w-[200px] sm:max-w-xs md:max-w-sm opacity-0 bg-black/10 backdrop-blur-sm p-4 rounded-2xl"
        >
          <h3 className="text-2xl sm:text-3xl md:text-5xl font-light mb-2 md:mb-4">Spatial Audio</h3>
          <p className="text-sm sm:text-base md:text-xl font-thin text-gray-200">
            Immersive 3D audio with dynamic head tracking that puts you right in the center of the music.
          </p>
        </div>
      </div>
    </div>
  );
}
