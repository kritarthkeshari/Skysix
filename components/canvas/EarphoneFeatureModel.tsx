"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, useGLTF, OrbitControls, PresentationControls } from "@react-three/drei";
import * as THREE from "three";

function EarphoneMesh() {
  const { scene } = useGLTF("/base.glb");
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (ref.current) {
      // Gentle auto-rotation
      ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  return (
    <group ref={ref} position={[0, -0.3, 0]} scale={1.2}>
      <primitive object={scene} />
    </group>
  );
}

export default function EarphoneFeatureModel() {
  return (
    <div className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing">
      <Canvas camera={{ position: [0, 0, 4], fov: 45 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={1.5} />
        <directionalLight position={[5, 10, 5]} intensity={2.5} />
        <directionalLight position={[-5, -10, -5]} intensity={1.5} />
        <pointLight position={[0, 2, 2]} intensity={1.2} />
        <PresentationControls
          global
          snap={true}
          rotation={[0, 0.3, 0]}
          polar={[-Math.PI / 3, Math.PI / 3]}
          azimuth={[-Math.PI / 1.4, Math.PI / 2]}
        >
          <EarphoneMesh />
        </PresentationControls>
      </Canvas>
    </div>
  );
}

// Reused twice on the homepage (FeatureCard #1 and #3), so preload once up front
// instead of re-fetching /base.glb the second time it scrolls into view.
useGLTF.preload("/base.glb");
