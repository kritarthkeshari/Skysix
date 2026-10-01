"use client";

import { useRef, useState, useEffect } from "react";
import { Group } from "three";
import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { useGLTF, Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// A reusable Tooltip component that we can animate
const Tooltip = ({
  children,
  title,
  position,
}: {
  children?: React.ReactNode;
  title: string;
  position: [number, number, number];
}) => (
  <Html position={position} center className="opacity-0 tooltip-element pointer-events-none">
    <div className="flex items-center gap-4 w-max">
      {/* Blue Dot */}
      <div className="relative flex items-center justify-center">
        <div className="absolute w-6 h-6 bg-blue-500/30 rounded-full animate-ping" />
        <div className="relative w-3 h-3 bg-blue-500 rounded-full border border-white" />
      </div>
      {/* Line & Pill */}
      <div className="flex items-center">
        <div className="w-12 h-px bg-blue-300" />
        <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-lg text-blue-900 text-sm font-medium shadow-lg">
          {title}
        </div>
      </div>
    </div>
  </Html>
);

export default function HeadphoneModel() {
  const outerGroup = useRef<Group>(null);
  const innerGroup = useRef<Group>(null);
  const { scene } = useGLTF("/headphone.glb");
  const [scale, setScale] = useState(1.2);
  const [tooltipPos, setTooltipPos] = useState({ left: -1.2, right: 1.2 });
  const mousePos = useRef({ x: 0, y: 0 });
  const timelineRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setScale(0.9); // Increased from 0.6 to 0.9 (1.5x bigger)
        setTooltipPos({ left: -0.9, right: 0.9 });
      } else {
        setScale(1.2);
        setTooltipPos({ left: -1.2, right: 1.2 });
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      // Normalize to -1 to 1
      mousePos.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mousePos.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    handleResize(); // Initial check
    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  // Mouse Parallax Effect
  useFrame(() => {
    if (!innerGroup.current) return;

    // Target rotation based on mouse position (max rotation ~15 degrees)
    const targetX = (mousePos.current.y * Math.PI) / 12;
    const targetY = (mousePos.current.x * Math.PI) / 12;

    // Smoothly interpolate current rotation towards target
    innerGroup.current.rotation.x = THREE.MathUtils.lerp(innerGroup.current.rotation.x, targetX, 0.1);
    innerGroup.current.rotation.y = THREE.MathUtils.lerp(innerGroup.current.rotation.y, targetY, 0.1);
  });

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    if (!outerGroup.current) return;

    // Reset initial rotation to face slightly right
    outerGroup.current.rotation.set(0, -Math.PI / 4, 0);

    // R3F's <Html> portals .tooltip-element into the DOM on its own frame
    // loop, outside React's commit — not guaranteed to exist yet this tick.
    const raf = requestAnimationFrame(() => {
      if (!outerGroup.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: "#hero-scroll-container",
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });

      // Phase 1: Rotate to side profile
      tl.to(outerGroup.current!.rotation, {
        y: -Math.PI / 2,
        duration: 1,
        ease: "power1.inOut",
      });

      // Phase 2: Fade in tooltips
      tl.to(".tooltip-element", {
        opacity: 1,
        duration: 0.5,
        ease: "none",
      });

      // Keep it there for a bit
      tl.to(outerGroup.current!.rotation, {
        y: -Math.PI / 2 - 0.2, // slight drift
        duration: 1,
        ease: "none",
      });

      // Phase 3: Fade out tooltips and rotate to back
      tl.to(".tooltip-element", {
        opacity: 0,
        duration: 0.5,
        ease: "none",
      });

      tl.to(outerGroup.current!.rotation, {
        y: -Math.PI,
        duration: 1,
        ease: "power1.inOut",
      });

      timelineRef.current = tl;
    });

    return () => {
      cancelAnimationFrame(raf);
      timelineRef.current?.kill();
    };
  }, []);

  return (
    <group ref={outerGroup} dispose={null} scale={scale} position={[0, -0.6, 0]}>
      <group ref={innerGroup}>
        <primitive object={scene} />

        {/* Tooltips attached to 3D space */}
        <Tooltip position={[tooltipPos.left, 0, 0]} title="High-Res Audio Protocol" />
        <Tooltip position={[tooltipPos.right, -0.4, 0]} title="Dual Drivers" />
      </group>
    </group>
  );
}

useGLTF.preload("/headphone.glb");
