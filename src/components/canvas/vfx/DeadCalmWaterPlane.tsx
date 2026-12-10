'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  deadCalmLakeFragmentShader,
  deadCalmLakeVertexShader,
} from '@/components/shaders/deadCalmLake.glsl';

interface DeadCalmWaterPlaneProps {
  quality: 'HIGH' | 'MEDIUM' | 'LOW';
  position?: [number, number, number];
  size?: [number, number];
}

export function DeadCalmWaterPlane({
  quality,
  position = [0, -3.45, -56],
  size = [74, 46],
}: DeadCalmWaterPlaneProps) {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: deadCalmLakeVertexShader,
      fragmentShader: deadCalmLakeFragmentShader,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uQuality: { value: quality === 'HIGH' ? 2.0 : quality === 'MEDIUM' ? 1.0 : 0.0 },
        uSkyColor: { value: new THREE.Color('#6BB6E0') },
        uHorizonColor: { value: new THREE.Color('#DFD6FA') },
        uDeepWaterColor: { value: new THREE.Color('#184878') },
      },
    });
  }, [quality]);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh
      position={position}
      rotation={[-Math.PI * 0.5, 0, 0]}
      material={material}
      renderOrder={1}
    >
      <planeGeometry args={[size[0], size[1], 1, 1]} />
    </mesh>
  );
}
