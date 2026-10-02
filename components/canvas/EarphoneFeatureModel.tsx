"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF, PresentationControls, Center, ContactShadows, Float } from "@react-three/drei";
import * as THREE from "three";

function EarphoneMesh() {
  const { scene } = useGLTF("/base.glb");
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (ref.current) {
      // Gentle auto-rotation
      ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.22;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.25) * 0.08;
    }
  });

  return (
    <group ref={ref}>
      <Center>
        <primitive object={scene} />
      </Center>
    </group>
  );
}

export default function EarphoneFeatureModel() {
  return (
    <div className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing">
      <Canvas camera={{ position: [0, 0, 4.3], fov: 42 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={1.4} />
        <directionalLight position={[5, 8, 5]} intensity={2.2} />
        <directionalLight position={[-5, -4, -4]} intensity={1.1} />
        <pointLight position={[0, 3, 2]} intensity={1} />
        <spotLight position={[0, 5, 3]} intensity={1.2} angle={0.6} penumbra={0.8} />

        <PresentationControls
          global={false}
          snap={true}
          speed={1.5}
          zoom={1}
          rotation={[0, 0.25, 0]}
          polar={[-Math.PI / 4, Math.PI / 4]}
          azimuth={[-Math.PI / 2, Math.PI / 2]}
        >
          <Float speed={2} rotationIntensity={0.2} floatIntensity={0.3} floatingRange={[-0.05, 0.05]}>
            <EarphoneMesh />
          </Float>
        </PresentationControls>

        <ContactShadows position={[0, -1.25, 0]} opacity={0.32} scale={4.2} blur={2.4} far={3} color="#57422a" />
      </Canvas>
    </div>
  );
}

// Preload base model for smooth rendering
useGLTF.preload("/base.glb");
