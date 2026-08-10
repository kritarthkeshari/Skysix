"use client";

import { useRef, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, useGLTF, PresentationControls } from "@react-three/drei";
import * as THREE from "three";

interface MeshProps {
  modelPath: string;
  scale?: number;
  position?: [number, number, number];
}

function DynamicMesh({ modelPath, scale = 1, position = [0, 0, 0] }: MeshProps) {
  const { scene } = useGLTF(modelPath);
  const ref = useRef<THREE.Group>(null);
  const [currentScale, setCurrentScale] = useState(scale);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setCurrentScale(scale * 0.9); // Scale down on mobile (increased from 0.6 to 0.9)
      } else {
        setCurrentScale(scale); // Use original scale on desktop
      }
    };

    handleResize(); // Initial check
    window.addEventListener('resize', handleResize);
    
    return () => window.removeEventListener('resize', handleResize);
  }, [scale]);

  useFrame((state) => {
    if (ref.current) {
      // Gentle auto-rotation
      ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
      ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  return (
    <group ref={ref} position={position} scale={currentScale}>
      <primitive object={scene} />
    </group>
  );
}

export default function ProductModelViewer({ modelPath, scale = 1, position = [0, 0, 0] }: MeshProps) {
  // Ensure we reload when modelPath changes
  useEffect(() => {
    useGLTF.preload(modelPath);
  }, [modelPath]);

  return (
    <div className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing">
      <Canvas
        camera={{ position: [0, 0, 4], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.5} />
        <directionalLight position={[5, 10, 5]} intensity={2} />
        <directionalLight position={[-5, -10, -5]} intensity={1} />
        <Environment preset="city" />
        <PresentationControls 
          global 
          snap={true} 
          rotation={[0, 0.3, 0]} 
          polar={[-Math.PI / 3, Math.PI / 3]} 
          azimuth={[-Math.PI / 1.4, Math.PI / 2]}
        >
          <DynamicMesh key={modelPath} modelPath={modelPath} scale={scale} position={position} />
        </PresentationControls>
      </Canvas>
    </div>
  );
}
