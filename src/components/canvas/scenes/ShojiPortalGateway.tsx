'use client';

import { type ComponentRef, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { MeshPortalMaterial } from '@react-three/drei';
import { PORTAL_POSITION } from '@/config/cameraSplineConfig';
import { useInvitationStore } from '@/store/useInvitationStore';
import { getSharedTexture } from '@/lib/textureCache';
import { WisteriaMeadowScene } from '@/components/canvas/scenes/WisteriaMeadowScene';
import { QUALITY_PRESETS } from '@/config/qualityTiers';

type PortalMatRef = ComponentRef<typeof MeshPortalMaterial>;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

const godRayVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const godRayFragmentShader = /* glsl */ `
  uniform float uIntensity;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  void main() {
    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(abs(dot(normalize(vNormalView), viewDir)), 1.7);
    float axialFade = smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.1, vUv.y);
    vec3 rayCol = mix(vec3(0.84, 0.94, 1.0), vec3(0.95, 0.88, 1.0), vUv.y);
    float alpha = fresnel * axialFade * 0.24 * uIntensity;
    if (alpha < 0.005) discard;
    gl_FragColor = vec4(rayCol, alpha);
  }
`;

/**
 * Act 3 & Act 7 Grand Torii-Shoji Dimensional Sanctuary Gate.
 * Features a traditional Kasagi double lintel roof, Ranma transom lattice,
 * wooden veranda threshold, twin flanking Andon lanterns, and volumetric daylight rays.
 */
export function ShojiPortalGateway() {
  const groupRef = useRef<THREE.Group>(null);
  const portalMatRef = useRef<PortalMatRef>(null);
  const leftDoorRef = useRef<THREE.Mesh>(null);
  const rightDoorRef = useRef<THREE.Mesh>(null);

  const qualityTier = useInvitationStore((s) => s.qualityTier);
  const preset = QUALITY_PRESETS[qualityTier];

  const shojiTex = useMemo(() => getSharedTexture('shojiEmissive'), []);
  const woodTex = useMemo(() => getSharedTexture('darkWood'), []);
  const woodBumpTex = useMemo(() => getSharedTexture('woodBump'), []);

  const materials = useMemo(() => {
    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      bumpMap: woodBumpTex,
      bumpScale: 0.035,
      color: new THREE.Color('#2B1A13'),
      roughness: 0.72,
      metalness: 0.12,
    });
    const doorMat = new THREE.MeshStandardMaterial({
      map: shojiTex,
      emissiveMap: shojiTex,
      emissive: new THREE.Color('#FF9B3D'),
      emissiveIntensity: 1.25,
      transparent: true,
      opacity: 0.96,
    });
    const lanternGlowMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(2.2, 1.35, 0.55),
    });
    const rayMat = new THREE.ShaderMaterial({
      vertexShader: godRayVertexShader,
      fragmentShader: godRayFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { uIntensity: { value: 0 } },
    });

    return { woodMat, doorMat, lanternGlowMat, rayMat };
  }, [shojiTex, woodTex, woodBumpTex]);

  useEffect(() => {
    return () => {
      materials.woodMat.dispose();
      materials.doorMat.dispose();
      materials.lanternGlowMat.dispose();
      materials.rayMat.dispose();
    };
  }, [materials]);

  useFrame(() => {
    const state = useInvitationStore.getState();
    const p = state.progress;

    if (groupRef.current) {
      // Gate portal visibility + FBO cost so it does not render during distant Acts 1-2
      groupRef.current.visible = !state.isInsideMeadow && (p >= 0.24 || p >= 0.86);
    }
    if (state.isInsideMeadow || (p < 0.24 && p < 0.86)) return;

    // Slide shoji doors apart smoothly before diving through portal (0.42 -> 0.475)
    const openAmount =
      p < 0.7 ? smoothstep(0.42, 0.475, p) : 1 - smoothstep(0.92, 0.975, p);

    if (leftDoorRef.current && rightDoorRef.current) {
      const slide = 0.9 + openAmount * 1.42;
      leftDoorRef.current.position.x = -slide;
      rightDoorRef.current.position.x = slide;
    }

    materials.rayMat.uniforms.uIntensity.value = openAmount;

    if (portalMatRef.current) {
      portalMatRef.current.blend = 0;
    }
  });

  const frameW = 3.6;
  const frameH = 5.0;

  return (
    <group ref={groupRef} position={PORTAL_POSITION}>
      {/* Portal Window Surface */}
      <mesh frustumCulled={false}>
        <planeGeometry args={[frameW, frameH]} />
        <MeshPortalMaterial
          ref={portalMatRef}
          resolution={preset.portalResolution}
          worldUnits
          blur={0}
          blend={0}
          events={false}
        >
          <WisteriaMeadowScene isPortalPreview />
        </MeshPortalMaterial>
      </mesh>

      {/* Traditional Torii-Shoji Outer Frame & Kasagi Double Lintel Roof */}
      <mesh position={[0, frameH * 0.5 + 0.18, 0.08]} material={materials.woodMat}>
        <boxGeometry args={[frameW + 1.8, 0.28, 0.54]} />
      </mesh>
      <mesh position={[0, frameH * 0.5 + 0.48, 0.08]} material={materials.woodMat}>
        <boxGeometry args={[frameW + 2.35, 0.2, 0.7]} />
      </mesh>
      {/* Ranma Transom Lattice Bars */}
      {[-1.3, -0.65, 0, 0.65, 1.3].map((x) => (
        <mesh key={x} position={[x, frameH * 0.5 + 0.34, 0.08]} material={materials.woodMat}>
          <boxGeometry args={[0.1, 0.16, 0.28]} />
        </mesh>
      ))}

      {/* Side Pillars & Lower Threshold */}
      <mesh position={[0, -frameH * 0.5 - 0.14, 0.05]} material={materials.woodMat}>
        <boxGeometry args={[frameW + 1.4, 0.28, 0.45]} />
      </mesh>
      <mesh position={[-frameW * 0.5 - 0.18, 0, 0.06]} material={materials.woodMat}>
        <boxGeometry args={[0.36, frameH + 0.2, 0.44]} />
      </mesh>
      <mesh position={[frameW * 0.5 + 0.18, 0, 0.06]} material={materials.woodMat}>
        <boxGeometry args={[0.36, frameH + 0.2, 0.44]} />
      </mesh>

      {/* Wooden Veranda Threshold Deck */}
      <mesh position={[0, -2.72, 0.85]} material={materials.woodMat}>
        <boxGeometry args={[5.8, 0.28, 2.4]} />
      </mesh>

      {/* Twin Flanking Standing Andon Gate Lanterns */}
      {[-2.35, 2.35].map((lx) => (
        <group key={lx} position={[lx, -2.15, 0.65]}>
          <mesh position={[0, -0.32, 0]} material={materials.woodMat}>
            <boxGeometry args={[0.3, 0.16, 0.3]} />
          </mesh>
          <mesh position={[0, 0.08, 0]} material={materials.lanternGlowMat}>
            <boxGeometry args={[0.28, 0.64, 0.28]} />
          </mesh>
          <mesh position={[0, 0.44, 0]} material={materials.woodMat}>
            <boxGeometry args={[0.42, 0.1, 0.42]} />
          </mesh>
        </group>
      ))}

      {/* Sliding Shoji Doors that Part Open for Portal Entry */}
      <mesh ref={leftDoorRef} position={[-0.9, 0, 0.15]} material={materials.doorMat}>
        <boxGeometry args={[1.8, frameH - 0.06, 0.07]} />
      </mesh>
      <mesh ref={rightDoorRef} position={[0.9, 0, 0.23]} material={materials.doorMat}>
        <boxGeometry args={[1.8, frameH - 0.06, 0.07]} />
      </mesh>

      {/* Volumetric Daylight God-Ray Cone Spilling Forward into Infinity Castle */}
      <mesh
        position={[0, 0, 3.6]}
        rotation={[Math.PI * 0.5, 0, 0]}
        material={materials.rayMat}
        renderOrder={2}
      >
        <cylinderGeometry args={[1.9, 4.2, 7.0, 20, 1, true]} />
      </mesh>

      {/* Soft Daylight Rim Glow Around Frame */}
      <pointLight position={[0, 0, 2.0]} intensity={16} distance={12} color="#D8F0FF" />
    </group>
  );
}
