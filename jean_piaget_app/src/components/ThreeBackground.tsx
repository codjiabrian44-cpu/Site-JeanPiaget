"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Sphere, MeshDistortMaterial, Float, Stars } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

function AnimatedShapes() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.05;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.2;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Primary Blue Sphere */}
      <Float speed={1.5} rotationIntensity={1} floatIntensity={2}>
        <Sphere args={[1, 64, 64]} position={[-3, 1, -2]} scale={1.5}>
          <MeshDistortMaterial
            color="#0A3D91"
            attach="material"
            distort={0.4}
            speed={2}
            roughness={0.2}
            metalness={0.8}
          />
        </Sphere>
      </Float>

      {/* Green Sphere */}
      <Float speed={2} rotationIntensity={1.5} floatIntensity={1.5}>
        <Sphere args={[1, 64, 64]} position={[2, -2, -1]} scale={1.2}>
          <MeshDistortMaterial
            color="#0D8A6A"
            attach="material"
            distort={0.3}
            speed={1.5}
            roughness={0.3}
            metalness={0.6}
          />
        </Sphere>
      </Float>

      {/* Red Sphere */}
      <Float speed={1.2} rotationIntensity={0.5} floatIntensity={2.5}>
        <Sphere args={[1, 64, 64]} position={[4, 2, -4]} scale={1}>
          <MeshDistortMaterial
            color="#D32F2F"
            attach="material"
            distort={0.5}
            speed={3}
            roughness={0.1}
            metalness={0.9}
          />
        </Sphere>
      </Float>
      
      {/* Small floating particles/stars */}
      <Stars radius={10} depth={50} count={1000} factor={4} saturation={0} fade speed={1} />
    </group>
  );
}

export default function ThreeBackground() {
  return (
    <div className="fixed inset-0 z-0 bg-[#0A1628]">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} color="#ffffff" />
        <directionalLight position={[-10, -10, -5]} intensity={0.5} color="#0A3D91" />
        <AnimatedShapes />
      </Canvas>
    </div>
  );
}
