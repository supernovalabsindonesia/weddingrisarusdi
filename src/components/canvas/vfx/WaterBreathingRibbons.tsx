'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getSharedTexture } from '@/lib/textureCache';
import { useInvitationStore } from '@/store/useInvitationStore';
import {
  waterRibbonFragmentShader,
  waterRibbonVertexShader,
} from '@/components/shaders/waterRibbon.glsl';

interface RibbonConfig {
  radius: number;
  heightSpan: number;
  turns: number;
  width: number;
  phase: number;
  speed: number;
  yOffset: number;
  coreColor: string;
  foamColor: string;
}

const RIBBON_CONFIGS: RibbonConfig[] = [
  {
    radius: 2.6,
    heightSpan: 4.4,
    turns: 2.0,
    width: 0.62,
    phase: 0.7,
    speed: 0.3,
    yOffset: 0.1,
    coreColor: '#2563EB',
    foamColor: '#C9F7FF',
  },
  {
    radius: 3.25,
    heightSpan: 5.2,
    turns: 1.85,
    width: 0.78,
    phase: 0.0,
    speed: 0.25,
    yOffset: -0.2,
    coreColor: '#1D7AFC',
    foamColor: '#9AF0FF',
  },
  {
    radius: 4.35,
    heightSpan: 6.2,
    turns: 1.65,
    width: 0.88,
    phase: 2.1,
    speed: 0.21,
    yOffset: 0.2,
    coreColor: '#0F294A',
    foamColor: '#7CE8FF',
  },
  {
    radius: 5.55,
    heightSpan: 5.6,
    turns: 1.5,
    width: 0.94,
    phase: 4.2,
    speed: 0.28,
    yOffset: -0.4,
    coreColor: '#1E5BFF',
    foamColor: '#E4FAFF',
  },
  {
    radius: 6.45,
    heightSpan: 4.8,
    turns: 1.35,
    width: 0.68,
    phase: 1.05,
    speed: 0.23,
    yOffset: 0.5,
    coreColor: '#1D7AFC',
    foamColor: '#B9F3FF',
  },
];

function buildHelicalRibbonGeometry(cfg: RibbonConfig): THREE.BufferGeometry {
  const segments = 72;
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const angle = t * Math.PI * 2 * cfg.turns + cfg.phase;
    const r = cfg.radius * (0.78 + 0.35 * Math.sin(t * Math.PI));
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r * 1.18;
    const y = (t - 0.5) * cfg.heightSpan + cfg.yOffset;

    const radial = new THREE.Vector3(x, 0.25, z).normalize();
    const binormal = new THREE.Vector3(0, 1, 0)
      .addScaledVector(radial, 0.35)
      .normalize();

    const halfW = cfg.width * 0.5 * (0.45 + 0.65 * Math.sin(t * Math.PI));
    const pTop = new THREE.Vector3(x, y, z).addScaledVector(binormal, halfW);
    const pBot = new THREE.Vector3(x, y, z).addScaledVector(binormal, -halfW);

    positions.push(pBot.x, pBot.y, pBot.z, pTop.x, pTop.y, pTop.z);
    normals.push(radial.x, radial.y, radial.z, radial.x, radial.y, radial.z);
    uvs.push(t * 2.5, 0, t * 2.5, 1);

    if (i < segments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  return geom;
}

export function WaterBreathingRibbons() {
  const groupRef = useRef<THREE.Group>(null);
  const waterTex = useMemo(() => getSharedTexture('ukiyoeWater'), []);

  const ribbons = useMemo(() => {
    return RIBBON_CONFIGS.map((cfg) => {
      const geometry = buildHelicalRibbonGeometry(cfg);
      const material = new THREE.ShaderMaterial({
        vertexShader: waterRibbonVertexShader,
        fragmentShader: waterRibbonFragmentShader,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTexture: { value: waterTex },
          uTime: { value: 0 },
          uPhase: { value: cfg.phase },
          uSpeed: { value: cfg.speed },
          uOpacity: { value: 0.92 },
          uCoreColor: { value: new THREE.Color(cfg.coreColor) },
          uFoamColor: { value: new THREE.Color(cfg.foamColor) },
        },
      });
      return { geometry, material };
    });
  }, [waterTex]);

  useEffect(() => {
    return () => {
      ribbons.forEach((r) => {
        r.geometry.dispose();
        r.material.dispose();
      });
    };
  }, [ribbons]);

  useFrame((state, delta) => {
    if (useInvitationStore.getState().isInsideMeadow) return;
    const t = state.clock.elapsedTime;
    for (const r of ribbons) {
      r.material.uniforms.uTime.value = t;
    }
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.24;
    }
  });

  return (
    <group ref={groupRef}>
      {ribbons.map((r, idx) => (
        <mesh key={idx} geometry={r.geometry} material={r.material} renderOrder={4} />
      ))}
    </group>
  );
}
