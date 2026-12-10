'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { mergeClean, prepGeom } from '@/lib/geometryMerge';
import { useInvitationStore } from '@/store/useInvitationStore';

const koiVertexShader = /* glsl */ `
  attribute vec4 aSwim; // cx, cz, rx, rz
  attribute vec4 aAnim; // phase, speed, scale, tintMix

  uniform float uTime;
  varying float vTint;
  varying float vBodyShade;

  void main() {
    vTint = aAnim.w;
    vBodyShade = 0.72 + 0.28 * normalize(normal).y;

    vec3 pos = position * aAnim.z;
    float tailFactor = smoothstep(0.15, -0.45, position.z);
    pos.x += sin(uTime * 7.5 + aAnim.x + position.z * 5.0) * 0.1 * tailFactor * aAnim.z;

    float ang = aAnim.x + uTime * aAnim.y;
    float cx = aSwim.x + cos(ang) * aSwim.z;
    float cz = aSwim.y + sin(ang * 2.0) * aSwim.w * 0.5;

    float vx = -sin(ang) * aSwim.z * aAnim.y;
    float vz = cos(ang * 2.0) * aSwim.w * aAnim.y;
    float yaw = atan(vx, vz);

    float cy = cos(yaw), sy = sin(yaw);
    vec3 rotated = vec3(pos.x * cy + pos.z * sy, pos.y, -pos.x * sy + pos.z * cy);
    vec3 worldPos = rotated + vec3(cx, -3.44, cz);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(worldPos, 1.0);
  }
`;

const koiFragmentShader = /* glsl */ `
  varying float vTint;
  varying float vBodyShade;

  void main() {
    vec3 kohakuRed = vec3(0.95, 0.34, 0.16);
    vec3 yamabukiGold = vec3(0.98, 0.78, 0.26);
    vec3 whiteSilk = vec3(0.98, 0.96, 0.94);
    vec3 col = mix(kohakuRed, yamabukiGold, smoothstep(0.3, 0.7, vTint));
    col = mix(col, whiteSilk, step(0.78, vTint) * 0.75);
    gl_FragColor = vec4(col * vBodyShade, 0.92);
  }
`;

/**
 * GPU-Offloaded Swimming 3D Nishikigoi Koi Fish School beneath Dead Calm Lake (1 draw call, 0 CPU loop).
 */
export function KoiFishSchool3D({
  count = 16,
  alwaysAnimate = false,
}: {
  count?: number;
  alwaysAnimate?: boolean;
}) {
  const { geometry, material } = useMemo(() => {
    const fishGeom = mergeClean([
      prepGeom(new THREE.SphereGeometry(0.13, 10, 8), 0, 0, 0.04, 0, 0, 0, 0.72, 0.65, 2.5),
      prepGeom(new THREE.BoxGeometry(0.025, 0.18, 0.24), 0, 0, -0.34, 0.15, 0, 0),
      prepGeom(new THREE.BoxGeometry(0.28, 0.018, 0.1), 0, -0.02, 0.1, 0, 0, 0),
    ]);

    const instGeom = new THREE.InstancedBufferGeometry();
    instGeom.attributes.position = fishGeom.attributes.position;
    instGeom.attributes.normal = fishGeom.attributes.normal;
    instGeom.instanceCount = count;

    const aSwim = new Float32Array(count * 4);
    const aAnim = new Float32Array(count * 4);

    for (let i = 0; i < count; i++) {
      const r1 = (Math.sin(i * 31.7 + 1.2) * 43758.5453) % 1;
      const f1 = r1 < 0 ? r1 + 1 : r1;
      const r2 = (Math.sin(i * 71.3 + 2.8) * 19341.23) % 1;
      const f2 = r2 < 0 ? r2 + 1 : r2;

      const i4 = i * 4;
      const side = i % 2 === 0 ? -1 : 1;
      aSwim[i4] = side * (1.2 + f1 * 4.5);
      aSwim[i4 + 1] = -71.5 - f2 * 13.0;
      aSwim[i4 + 2] = 1.6 + f1 * 2.8;
      aSwim[i4 + 3] = 1.4 + f2 * 2.4;

      aAnim[i4] = f1 * Math.PI * 2;
      aAnim[i4 + 1] = (side > 0 ? 1 : -1) * (0.35 + f2 * 0.25);
      aAnim[i4 + 2] = 0.85 + f1 * 0.45;
      aAnim[i4 + 3] = f2;
    }

    instGeom.setAttribute('aSwim', new THREE.InstancedBufferAttribute(aSwim, 4));
    instGeom.setAttribute('aAnim', new THREE.InstancedBufferAttribute(aAnim, 4));
    fishGeom.dispose();

    const mat = new THREE.ShaderMaterial({
      vertexShader: koiVertexShader,
      fragmentShader: koiFragmentShader,
      transparent: true,
      uniforms: { uTime: { value: 0 } },
    });

    return { geometry: instGeom, material: mat };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    if (!alwaysAnimate && !useInvitationStore.getState().isInsideMeadow) return;
    material.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={2} />;
}
