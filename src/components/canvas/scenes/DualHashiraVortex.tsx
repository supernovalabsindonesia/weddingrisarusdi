'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { weddingData } from '@/config/weddingData';
import { QUALITY_PRESETS } from '@/config/qualityTiers';
import { useInvitationStore } from '@/store/useInvitationStore';
import { getSharedTexture } from '@/lib/textureCache';
import {
  animeReliefFragmentShader,
  animeReliefVertexShader,
} from '@/components/shaders/animeReliefCharacter.glsl';
import { WaterBreathingRibbons } from '@/components/canvas/vfx/WaterBreathingRibbons';
import { InstancedButterflies } from '@/components/canvas/vfx/InstancedButterflies';
import {
  NichirinWaterKatana3D,
  SacredWisteriaCrest3D,
  ShinobuStingerKatana3D,
} from '@/components/canvas/models/Hashira3DModels';

const hashiraAuraVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const hashiraAuraFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float angle = atan(p.y, p.x);

    float swirl1 = sin(angle * 4.0 - uTime * 1.4 + r * 6.0);
    float swirl2 = cos(angle * 3.0 + uTime * 1.1 - r * 5.0);
    float mist = smoothstep(1.0, 0.12, r) * (0.62 + 0.38 * (swirl1 * 0.5 + swirl2 * 0.5));

    float sideBlend = smoothstep(-0.55, 0.55, p.x + sin(p.y * 2.5 + uTime * 0.7) * 0.18);
    vec3 giyuCol = mix(vec3(0.08, 0.42, 0.98), vec3(0.48, 0.92, 1.0), 0.5 + 0.5 * swirl1);
    vec3 shinobuCol = mix(vec3(0.58, 0.36, 0.92), vec3(0.66, 0.92, 0.82), 0.5 + 0.5 * swirl2);
    vec3 col = mix(giyuCol, shinobuCol, sideBlend);

    float core = exp(-r * r * 5.2);
    col += vec3(0.95, 0.84, 0.65) * core * 0.32;

    float alpha = mist * smoothstep(1.0, 0.35, r) * 0.48;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

const sanctumWaterVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const sanctumWaterFragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(p * vec2(1.15, 0.95));

    float ripple = sin(d * 28.0 - uTime * 2.2) * exp(-d * 2.1);
    float shimmer = sin(p.x * 18.0 + uTime * 1.6) * cos(p.y * 16.0 - uTime * 1.2);

    vec3 deepWater = vec3(0.06, 0.16, 0.34);
    vec3 cyanCrest = vec3(0.48, 0.91, 1.0);
    vec3 wisteriaReflect = vec3(0.75, 0.62, 0.98);

    vec3 col = mix(deepWater, wisteriaReflect, smoothstep(0.0, 1.0, vUv.x) * 0.35);
    col += cyanCrest * smoothstep(0.18, 0.65, ripple) * 0.6;
    col += vec3(0.9, 0.95, 1.0) * max(0.0, shimmer) * 0.12;

    float edge = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x)
               * smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
    gl_FragColor = vec4(col, 0.72 * edge);
  }
`;

const LANTERN_CORNERS: [number, number, number][] = [
  [-2.8, -2.14, 1.95],
  [2.8, -2.14, 1.95],
  [-2.8, -2.14, -1.95],
  [2.8, -2.14, -1.95],
];

export function DualHashiraVortex() {
  const groupRef = useRef<THREE.Group>(null);

  const qualityTier = useInvitationStore((s) => s.qualityTier);
  const preset = QUALITY_PRESETS[qualityTier];

  const [coupleTexture, depthTexture] = useLoader(THREE.TextureLoader, [
    weddingData.assets.hashiraVortexCouple,
    weddingData.assets.hashiraVortexDepth,
  ]);
  const woodTex = useMemo(() => getSharedTexture('darkWood'), []);
  const woodBumpTex = useMemo(() => getSharedTexture('woodBump'), []);
  const tatamiTex = useMemo(() => getSharedTexture('tatami'), []);

  useEffect(() => {
    coupleTexture.colorSpace = THREE.SRGBColorSpace;
    coupleTexture.needsUpdate = true;
    depthTexture.colorSpace = THREE.NoColorSpace;
    depthTexture.needsUpdate = true;
  }, [coupleTexture, depthTexture]);

  const materials = useMemo(() => {
    const coupleReliefMat = new THREE.ShaderMaterial({
      vertexShader: animeReliefVertexShader,
      fragmentShader: animeReliefFragmentShader,
      transparent: true,
      depthWrite: true,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: coupleTexture },
        uDepthMap: { value: depthTexture },
        uTime: { value: 0 },
        uReliefDepth: { value: 0.58 },
        uLeftRimColor: { value: new THREE.Color('#4CC9FF') },
        uRightRimColor: { value: new THREE.Color('#D8B4FF') },
        uRimStrength: { value: 0.95 },
      },
    });

    const auraMat = new THREE.ShaderMaterial({
      vertexShader: hashiraAuraVertexShader,
      fragmentShader: hashiraAuraFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uTime: { value: 0 } },
    });

    const waterFilmMat = new THREE.ShaderMaterial({
      vertexShader: sanctumWaterVertexShader,
      fragmentShader: sanctumWaterFragmentShader,
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 } },
    });

    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      bumpMap: woodBumpTex,
      bumpScale: 0.035,
      color: new THREE.Color('#38231A'),
      roughness: 0.7,
      metalness: 0.12,
    });

    const tatamiMat = new THREE.MeshStandardMaterial({
      map: tatamiTex,
      color: new THREE.Color('#8E7E69'),
      roughness: 0.85,
    });

    const lanternGlowMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(2.2, 1.32, 0.52),
    });

    return { coupleReliefMat, auraMat, waterFilmMat, woodMat, tatamiMat, lanternGlowMat };
  }, [coupleTexture, depthTexture, woodTex, woodBumpTex, tatamiTex]);

  useEffect(() => {
    return () => {
      materials.coupleReliefMat.dispose();
      materials.auraMat.dispose();
      materials.waterFilmMat.dispose();
      materials.woodMat.dispose();
      materials.tatamiMat.dispose();
      materials.lanternGlowMat.dispose();
    };
  }, [materials]);

  useFrame((state) => {
    const insideMeadow = useInvitationStore.getState().isInsideMeadow;
    if (groupRef.current) {
      groupRef.current.visible = !insideMeadow;
    }
    if (insideMeadow) return;

    const t = state.clock.elapsedTime;
    materials.coupleReliefMat.uniforms.uTime.value = t;
    materials.auraMat.uniforms.uTime.value = t;
    materials.waterFilmMat.uniforms.uTime.value = t;
  });

  const segments = qualityTier === 'LOW' ? 40 : 64;

  return (
    <group ref={groupRef} position={[0, -0.2, -16.0]}>
      {/* 3D Volumetric Relief Anime Couple: Giyu Tomioka & Shinobu Kocho */}
      <mesh
        position={[0, 0.08, -0.15]}
        material={materials.coupleReliefMat}
        renderOrder={3}
      >
        <planeGeometry args={[5.5, 5.5, segments, segments]} />
      </mesh>

      {/* Real 3D Cel-Shaded Nichirin Water & Insect Katanas Flanking the Couple */}
      <NichirinWaterKatana3D position={[-2.75, -0.32, 0.88]} rotation={[0.16, 0.38, 0.34]} />
      <ShinobuStingerKatana3D position={[2.75, -0.24, 0.88]} rotation={[0.16, -0.38, -0.34]} />

      {/* Organic Volumetric Dual-Hashira Mist Aura behind the Couple */}
      <mesh position={[0, 0.1, -0.55]} material={materials.auraMat} renderOrder={2}>
        <planeGeometry args={[8.8, 8.2]} />
      </mesh>

      {/* 3D Suspended Japanese Ceremonial Sanctum Stage */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, -2.62, 0]} material={materials.tatamiMat}>
          <boxGeometry args={[6.4, 0.18, 4.8]} />
        </mesh>
        <mesh position={[0, -2.76, 0]} material={materials.woodMat}>
          <boxGeometry args={[6.8, 0.24, 5.2]} />
        </mesh>
        <mesh position={[0, -3.04, 0]} material={materials.woodMat}>
          <boxGeometry args={[7.8, 0.34, 6.1]} />
        </mesh>
        <mesh position={[0, -3.38, 1.8]} material={materials.woodMat}>
          <boxGeometry args={[9.4, 0.38, 0.44]} />
        </mesh>
        <mesh position={[0, -3.38, -1.8]} material={materials.woodMat}>
          <boxGeometry args={[9.4, 0.38, 0.44]} />
        </mesh>

        {/* Rotating 3D Golden Sacred Wisteria Crest Ring */}
        <SacredWisteriaCrest3D position={[0, -2.44, 0]} />

        {/* Shimmering Thin Dead Calm Water Film */}
        <mesh
          position={[0, -2.51, 0]}
          rotation={[-Math.PI * 0.5, 0, 0]}
          material={materials.waterFilmMat}
          renderOrder={2}
        >
          <planeGeometry args={[6.15, 4.55]} />
        </mesh>

        {/* 4 Corner Standing Andon Wedding Lanterns */}
        {LANTERN_CORNERS.map((pos, idx) => (
          <group key={idx} position={pos}>
            <mesh position={[0, -0.35, 0]} material={materials.woodMat}>
              <boxGeometry args={[0.24, 0.12, 0.24]} />
            </mesh>
            <mesh position={[0, 0.02, 0]} material={materials.lanternGlowMat}>
              <boxGeometry args={[0.26, 0.56, 0.26]} />
            </mesh>
            <mesh position={[0, 0.34, 0]} material={materials.woodMat}>
              <boxGeometry args={[0.38, 0.08, 0.38]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Giyu Water Breathing 3D Helical Ribbons */}
      <WaterBreathingRibbons />

      {/* Shinobu Insect Breathing Instanced Butterflies */}
      <InstancedButterflies
        count={Math.round(preset.butterflyCount * 0.72)}
        mode="vortex"
        center={[0, 0, 0]}
      />
    </group>
  );
}
