'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { getSharedTexture } from '@/lib/textureCache';
import { useInvitationStore } from '@/store/useInvitationStore';

interface AtmosphericParticlesProps {
  count: number;
  variant: 'castle' | 'meadow';
  center?: [number, number, number];
  spread?: [number, number, number];
}

const particleVertexShader = /* glsl */ `
  attribute vec3 aColor;
  attribute vec3 aVelocity;
  attribute float aSeed;

  uniform float uTime;
  uniform vec3 uSpread;
  uniform float uSize;
  uniform float uPixelRatio;

  varying vec3 vColor;

  void main() {
    vColor = aColor;

    vec3 halfS = uSpread * 0.5;
    vec3 p = position;
    p.x = mod(p.x + (aVelocity.x + sin(uTime * 0.7 + aSeed) * 0.14) * uTime + halfS.x, uSpread.x) - halfS.x;
    p.y = mod(p.y + aVelocity.y * uTime + halfS.y, uSpread.y) - halfS.y;
    p.z = mod(p.z + aVelocity.z * uTime + halfS.z, uSpread.z) - halfS.z;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp(uSize * uPixelRatio * (18.0 / max(1.0, -mvPos.z)), 2.5, 42.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const particleFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uOpacity;
  varying vec3 vColor;

  void main() {
    vec4 tex = texture2D(uTexture, gl_PointCoord);
    float alpha = tex.a * uOpacity;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(tex.rgb * vColor, alpha);
  }
`;

/**
 * 100% GPU-offloaded ember & firefly Points particle system.
 */
export function AtmosphericParticles({
  count,
  variant,
  center = [0, 0, -8],
  spread = [22, 16, 36],
}: AtmosphericParticlesProps) {
  const { gl } = useThree();
  const sprite = useMemo(() => getSharedTexture('bokehGlow'), []);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const seeds = new Float32Array(count);

    const castlePalette = [
      new THREE.Color('#FFD280'),
      new THREE.Color('#7CE8FF'),
      new THREE.Color('#D8C2FF'),
    ];
    const meadowPalette = [
      new THREE.Color('#FFF2A6'),
      new THREE.Color('#D8C2FF'),
      new THREE.Color('#F3A6C8'),
    ];
    const palette = variant === 'castle' ? castlePalette : meadowPalette;

    for (let i = 0; i < count; i++) {
      const rx = ((Math.sin(i * 17.31) * 43758.5453) % 1 + 1) % 1;
      const ry = ((Math.sin(i * 53.71) * 29183.1234) % 1 + 1) % 1;
      const rz = ((Math.sin(i * 91.17) * 18429.8765) % 1 + 1) % 1;

      const i3 = i * 3;
      positions[i3] = (rx - 0.5) * spread[0];
      positions[i3 + 1] = (ry - 0.5) * spread[1];
      positions[i3 + 2] = (rz - 0.5) * spread[2];

      const col = palette[i % palette.length];
      colors[i3] = col.r;
      colors[i3 + 1] = col.g;
      colors[i3 + 2] = col.b;

      vel[i3] = (rx - 0.5) * 0.28;
      vel[i3 + 1] = variant === 'castle' ? 0.16 + ry * 0.22 : -0.14 - ry * 0.18;
      vel[i3 + 2] = (rz - 0.5) * 0.2;
      seeds[i] = i * 1.37;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geom.setAttribute('aVelocity', new THREE.BufferAttribute(vel, 3));
    geom.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTexture: { value: sprite },
        uTime: { value: 0 },
        uSpread: { value: new THREE.Vector3(...spread) },
        uSize: { value: variant === 'castle' ? 5.5 : 7.2 },
        uOpacity: { value: variant === 'castle' ? 0.85 : 0.9 },
        uPixelRatio: { value: Math.min(2, gl.getPixelRatio()) },
      },
    });

    return { geometry: geom, material: mat };
  }, [count, variant, spread, sprite, gl]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    const insideMeadow = useInvitationStore.getState().isInsideMeadow;
    if (variant === 'castle' && insideMeadow) return;
    if (variant === 'meadow' && !insideMeadow) return;
    material.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return <points position={center} geometry={geometry} material={material} frustumCulled={false} />;
}
