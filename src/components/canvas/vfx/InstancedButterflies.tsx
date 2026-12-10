'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getSharedTexture } from '@/lib/textureCache';
import { useInvitationStore } from '@/store/useInvitationStore';
import {
  butterflyWingFragmentShader,
  butterflyWingVertexShader,
} from '@/components/shaders/butterflyWing.glsl';

interface InstancedButterfliesProps {
  count: number;
  mode: 'vortex' | 'meadow';
  center?: [number, number, number];
  alwaysAnimate?: boolean;
}

/**
 * 100% GPU-driven dual-wing butterfly swarm. Zero per-frame JS matrix uploads.
 */
function createGpuButterflyGeometry(
  count: number,
  mode: 'vortex' | 'meadow'
): THREE.InstancedBufferGeometry {
  const positions = new Float32Array([
    -0.5, 0.5, 0, 0.0, 0.5, 0, -0.5, -0.5, 0, 0.0, -0.5, 0,
    0.0, 0.5, 0, 0.5, 0.5, 0, 0.0, -0.5, 0, 0.5, -0.5, 0,
  ]);
  const uvs = new Float32Array([
    0.0, 1.0, 0.5, 1.0, 0.0, 0.0, 0.5, 0.0,
    0.5, 1.0, 1.0, 1.0, 0.5, 0.0, 1.0, 0.0,
  ]);
  const indices = [0, 2, 1, 1, 2, 3, 4, 6, 5, 5, 6, 7];

  const aOrbit = new Float32Array(count * 4);
  const aSpread = new Float32Array(count * 4);
  const aAnim = new Float32Array(count * 4);

  for (let i = 0; i < count; i++) {
    const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const s2 = Math.sin(i * 78.233 + 4.56) * 19341.1234;
    const r2 = s2 - Math.floor(s2);
    const s3 = Math.sin(i * 39.425 + 7.89) * 28412.9876;
    const r3 = s3 - Math.floor(s3);

    const o = i * 4;
    // aOrbit: radius, angle0, angularSpeed, yBase
    aOrbit[o] = mode === 'vortex' ? 1.8 + r1 * 5.8 : 2.2 + r1 * 12.0;
    aOrbit[o + 1] = r2 * Math.PI * 2;
    aOrbit[o + 2] =
      mode === 'vortex'
        ? 0.32 + r3 * 0.45
        : (r3 > 0.5 ? 1 : -1) * (0.08 + r1 * 0.16);
    aOrbit[o + 3] = mode === 'vortex' ? (r2 - 0.5) * 5.2 : -2.0 + r2 * 6.2;

    // aSpread: xSpread, zSpread, bobAmp, bobFreq
    aSpread[o] = (r2 - 0.5) * (mode === 'meadow' ? 24 : 6);
    aSpread[o + 1] = (r1 - 0.5) * (mode === 'meadow' ? 26 : 8);
    aSpread[o + 2] = 0.28 + r1 * 0.55;
    aSpread[o + 3] = 1.2 + r2 * 1.4;

    // aAnim: phase, speed, hueShift, scale
    aAnim[o] = r1 * Math.PI * 2;
    aAnim[o + 1] = 7.5 + r2 * 6.5;
    aAnim[o + 2] = r3;
    aAnim[o + 3] = mode === 'vortex' ? 0.22 + r3 * 0.34 : 0.2 + r3 * 0.3;
  }

  const instGeom = new THREE.InstancedBufferGeometry();
  instGeom.setIndex(indices);
  instGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  instGeom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  instGeom.setAttribute('aOrbit', new THREE.InstancedBufferAttribute(aOrbit, 4));
  instGeom.setAttribute('aSpread', new THREE.InstancedBufferAttribute(aSpread, 4));
  instGeom.setAttribute('aAnim', new THREE.InstancedBufferAttribute(aAnim, 4));
  instGeom.instanceCount = count;

  return instGeom;
}

export function InstancedButterflies({
  count,
  mode,
  center = [0, 0, 0],
  alwaysAnimate = false,
}: InstancedButterfliesProps) {
  const wingTex = useMemo(() => getSharedTexture('butterflyWing'), []);

  const { geometry, material } = useMemo(() => {
    const geom = createGpuButterflyGeometry(count, mode);
    const mat = new THREE.ShaderMaterial({
      vertexShader: butterflyWingVertexShader,
      fragmentShader: butterflyWingFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTexture: { value: wingTex },
        uTime: { value: 0 },
        uMode: { value: mode === 'vortex' ? 0.0 : 1.0 },
        uGlowBoost: { value: mode === 'vortex' ? 1.45 : 1.1 },
      },
    });
    return { geometry: geom, material: mat };
  }, [count, mode, wingTex]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    if (!alwaysAnimate) {
      const insideMeadow = useInvitationStore.getState().isInsideMeadow;
      if (mode === 'vortex' && insideMeadow) return;
      if (mode === 'meadow' && !insideMeadow) return;
    }
    material.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh
      geometry={geometry}
      material={material}
      position={center}
      frustumCulled={false}
      renderOrder={4}
    />
  );
}
