'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getSharedTexture } from '@/lib/textureCache';
import { useInvitationStore } from '@/store/useInvitationStore';

interface FallingWisteriaPetalsProps {
  count: number;
  center?: [number, number, number];
  spread?: [number, number, number];
  alwaysAnimate?: boolean;
}

const petalVertexShader = /* glsl */ `
  attribute vec3 aSeedPos;
  attribute vec4 aMotion; // fallSpeed, swayFreq, swayAmp, phase
  attribute vec4 aSpin;   // spinX, spinY, spinZ, scale

  uniform float uTime;
  uniform float uHalfH;
  uniform float uFullH;

  varying vec2 vUv;

  vec3 rotateXYZ(vec3 v, float rx, float ry, float rz) {
    float cx = cos(rx), sx = sin(rx);
    float cy = cos(ry), sy = sin(ry);
    float cz = cos(rz), sz = sin(rz);
    vec3 a = vec3(v.x, v.y * cx - v.z * sx, v.y * sx + v.z * cx);
    vec3 b = vec3(a.x * cy + a.z * sy, a.y, -a.x * sy + a.z * cy);
    return vec3(b.x * cz - b.y * sz, b.x * sz + b.y * cz, b.z);
  }

  void main() {
    vUv = uv;
    vec3 pos = position * aSpin.w;
    pos = rotateXYZ(
      pos,
      uTime * aSpin.x + aMotion.w,
      uTime * aSpin.y,
      uTime * aSpin.z
    );

    float yOff = mod(aSeedPos.y - uTime * aMotion.x + uHalfH, uFullH) - uHalfH;
    float xOff = aSeedPos.x + sin(uTime * aMotion.y + aMotion.w) * aMotion.z;
    float zOff = aSeedPos.z + cos(uTime * aMotion.y * 0.8 + aMotion.w) * aMotion.z * 0.6;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos + vec3(xOff, yOff, zOff), 1.0);
  }
`;

const petalFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  varying vec2 vUv;

  void main() {
    vec4 tex = texture2D(uTexture, vUv);
    if (tex.a < 0.06) discard;
    gl_FragColor = vec4(tex.rgb, tex.a * 0.9);
  }
`;

/**
 * 100% GPU-offloaded falling Wisteria petals. Zero CPU loop or VBO upload per frame.
 */
export function FallingWisteriaPetals({
  count,
  center = [0, 1.5, -78],
  spread = [26, 12, 30],
  alwaysAnimate = false,
}: FallingWisteriaPetalsProps) {
  const petalTex = useMemo(() => getSharedTexture('wisteriaPetal'), []);

  const { geometry, material } = useMemo(() => {
    const base = new THREE.PlaneGeometry(0.18, 0.24);
    const geom = new THREE.InstancedBufferGeometry();
    geom.index = base.index;
    geom.attributes.position = base.attributes.position;
    geom.attributes.uv = base.attributes.uv;
    geom.instanceCount = count;

    const aSeedPos = new Float32Array(count * 3);
    const aMotion = new Float32Array(count * 4);
    const aSpin = new Float32Array(count * 4);

    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 19.31 + 1.1) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 47.73 + 2.7) * 29183.1234;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 83.17 + 4.3) * 18429.8765;
      const r3 = s3 - Math.floor(s3);

      const i3 = i * 3;
      aSeedPos[i3] = (r1 - 0.5) * spread[0];
      aSeedPos[i3 + 1] = (r2 - 0.5) * spread[1];
      aSeedPos[i3 + 2] = (r3 - 0.5) * spread[2];

      const i4 = i * 4;
      aMotion[i4] = 0.42 + r1 * 0.45;
      aMotion[i4 + 1] = 0.9 + r2 * 1.1;
      aMotion[i4 + 2] = 0.45 + r3 * 0.65;
      aMotion[i4 + 3] = r1 * Math.PI * 2;

      aSpin[i4] = 0.7 + r1 * 1.3;
      aSpin[i4 + 1] = 0.8 + r2 * 1.5;
      aSpin[i4 + 2] = 0.5 + r3 * 1.1;
      aSpin[i4 + 3] = 0.7 + r2 * 0.85;
    }

    geom.setAttribute('aSeedPos', new THREE.InstancedBufferAttribute(aSeedPos, 3));
    geom.setAttribute('aMotion', new THREE.InstancedBufferAttribute(aMotion, 4));
    geom.setAttribute('aSpin', new THREE.InstancedBufferAttribute(aSpin, 4));
    base.dispose();

    const mat = new THREE.ShaderMaterial({
      vertexShader: petalVertexShader,
      fragmentShader: petalFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTexture: { value: petalTex },
        uTime: { value: 0 },
        uHalfH: { value: spread[1] * 0.5 },
        uFullH: { value: spread[1] },
      },
    });

    return { geometry: geom, material: mat };
  }, [count, spread, petalTex]);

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

  return (
    <mesh
      geometry={geometry}
      material={material}
      position={center}
      frustumCulled={false}
      renderOrder={5}
    />
  );
}
