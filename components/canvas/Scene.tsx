"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Preload, Html } from "@react-three/drei";
import HeadphoneModel from "./HeadphoneModel";

// Shown in place of the model/HDRI while both stream in, so the hero never shows a
// hard blank canvas — sized as a centered spinner rather than a full skeleton since
// the canvas is `fixed` (out of document flow), so it can't cause layout shift either way.
function SceneFallback() {
  return (
    <Html center>
      <div className="w-10 h-10 rounded-full border-2 border-white/25 border-t-white/80 animate-spin" />
    </Html>
  );
}

export default function Scene() {
  return (
    <div className="absolute top-0 left-0 w-full h-full z-0 pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        dpr={[1, 1.5]}
      >
        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 8, 5]} intensity={2.5} />
        <directionalLight position={[-5, 5, -5]} intensity={1.5} />
        <directionalLight position={[0, -5, 2]} intensity={0.8} />
        <pointLight position={[0, 2, 3]} intensity={1.5} />
        <Suspense fallback={<SceneFallback />}>
          <HeadphoneModel />
        </Suspense>
        <Preload all />
      </Canvas>
    </div>
  );
}
