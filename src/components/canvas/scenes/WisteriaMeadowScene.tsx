'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { weddingData } from '@/config/weddingData';
import { QUALITY_PRESETS } from '@/config/qualityTiers';
import { useInvitationStore } from '@/store/useInvitationStore';
import { getSharedTexture } from '@/lib/textureCache';
import {
  windSwayFragmentShader,
  windSwayVertexShader,
} from '@/components/shaders/windSwayPlane.glsl';
import {
  animeReliefFragmentShader,
  animeReliefVertexShader,
} from '@/components/shaders/animeReliefCharacter.glsl';
import { DeadCalmWaterPlane } from '@/components/canvas/vfx/DeadCalmWaterPlane';
import { InstancedButterflies } from '@/components/canvas/vfx/InstancedButterflies';
import { AtmosphericParticles } from '@/components/canvas/vfx/AtmosphericParticles';
import { FallingWisteriaPetals } from '@/components/canvas/vfx/FallingWisteriaPetals';
import {
  FloatingToroLanterns3D,
  TaikoMoonBridge3D,
} from '@/components/canvas/models/Hashira3DModels';
import {
  CrimsonToriiAndPagodas3D,
  GardenWisteriaPergolaMerged3D,
  GnarledWisteriaTrees3D,
  IshiDoroLanternsInstanced3D,
  KoiFishSchool3D,
  LotusAndSteppingStones3D,
} from '@/components/canvas/models/JapaneseGarden3DModels';

interface WisteriaMeadowSceneProps {
  isPortalPreview?: boolean;
}

const skyVertexShader = /* glsl */ `
  varying vec3 vLocalPos;
  void main() {
    vLocalPos = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const skyFragmentShader = /* glsl */ `
  varying vec3 vLocalPos;
  void main() {
    float h = clamp(vLocalPos.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 bottomLavender = vec3(0.88, 0.82, 0.98);
    vec3 horizonMint = vec3(0.79, 0.91, 0.96);
    vec3 zenithBlue = vec3(0.28, 0.56, 0.76);

    vec3 col = mix(bottomLavender, horizonMint, smoothstep(0.32, 0.55, h));
    col = mix(col, zenithBlue, smoothstep(0.55, 0.9, h));
    gl_FragColor = vec4(col, 1.0);
  }
`;

const fujiCylinderVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Feathers top horizon cleanly into Sky Dome zenith so cylinder cap edge is never visible
const fujiCylinderFragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  varying vec2 vUv;
  void main() {
    vec4 tex = texture2D(uMap, vUv);
    float topFade = smoothstep(1.0, 0.82, vUv.y);
    float bottomFade = smoothstep(0.0, 0.08, vUv.y);
    gl_FragColor = vec4(tex.rgb, tex.a * topFade * bottomFade);
  }
`;

const mistBlendVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const mistBlendFragmentShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    float vFade = smoothstep(0.0, 0.45, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
    float hFade = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
    vec3 mistCol = mix(vec3(0.84, 0.91, 0.97), vec3(0.90, 0.85, 0.98), vUv.y);
    gl_FragColor = vec4(mistCol, vFade * hFade * 0.52);
  }
`;

const FLOWER_BANKS: {
  pos: [number, number, number];
  scale: [number, number];
  rotY?: number;
}[] = [
  // Dense 360-degree wildflower & hydrangea carpet right inside the Shoji Portal -> Moon Bridge
  { pos: [0.0, -1.96, -67.8], scale: [14, 3.8], rotY: 0 },
  { pos: [-5.2, -1.9, -69.5], scale: [13, 3.9], rotY: 0.14 },
  { pos: [5.2, -1.9, -69.5], scale: [13, 3.9], rotY: -0.14 },
  { pos: [-11.5, -1.88, -70.5], scale: [18, 4.0], rotY: 0.24 },
  { pos: [11.5, -1.88, -70.5], scale: [18, 4.0], rotY: -0.24 },
  { pos: [-20.0, -1.9, -73.0], scale: [22, 4.2], rotY: 0.45 },
  { pos: [20.0, -1.9, -73.0], scale: [22, 4.2], rotY: -0.45 },
  { pos: [0.0, -1.96, -72.2], scale: [14, 3.9], rotY: 0.04 },
  { pos: [-6.4, -1.9, -74.0], scale: [16, 4.0], rotY: 0.16 },
  { pos: [6.4, -1.9, -74.0], scale: [16, 4.0], rotY: -0.16 },
  { pos: [-4.6, -1.92, -76.0], scale: [12, 3.9], rotY: 0.08 },
  { pos: [4.6, -1.92, -76.0], scale: [12, 3.9], rotY: -0.08 },
  { pos: [-12.5, -1.92, -77.5], scale: [20, 4.1], rotY: 0.28 },
  { pos: [12.5, -1.92, -77.5], scale: [20, 4.1], rotY: -0.28 },
  { pos: [-3.2, -1.94, -78.4], scale: [9, 3.7], rotY: 0.06 },
  { pos: [3.2, -1.94, -78.4], scale: [9, 3.7], rotY: -0.06 },
  { pos: [-7.8, -1.94, -81.0], scale: [18, 4.0], rotY: 0.12 },
  { pos: [7.8, -1.94, -81.0], scale: [18, 4.0], rotY: -0.12 },
  { pos: [0.0, -2.02, -83.5], scale: [18, 4.0], rotY: 0 },
  { pos: [-10.0, -1.98, -84.5], scale: [20, 4.1], rotY: 0.14 },
  { pos: [10.0, -1.98, -84.5], scale: [20, 4.1], rotY: -0.14 },
  { pos: [-22.5, -1.96, -82.0], scale: [24, 4.3], rotY: 0.52 },
  { pos: [22.5, -1.96, -82.0], scale: [24, 4.3], rotY: -0.52 },
  { pos: [0.0, -2.05, -89.5], scale: [30, 4.4], rotY: 0 },
  { pos: [-15.0, -2.02, -91.5], scale: [24, 4.3], rotY: 0.2 },
  { pos: [15.0, -2.02, -91.5], scale: [24, 4.3], rotY: -0.2 },
  { pos: [-12.0, -2.04, -100.0], scale: [28, 4.4], rotY: 0.06 },
  { pos: [12.0, -2.04, -100.0], scale: [28, 4.4], rotY: -0.06 },
];

const WISTERIA_CURTAINS: { pos: [number, number, number]; scale: [number, number]; rotY?: number }[] = [
  { pos: [-5.6, 3.1, -67.5], scale: [7.2, 5.2] },
  { pos: [5.6, 3.15, -67.8], scale: [7.2, 5.2] },
  { pos: [-11.5, 3.0, -69.5], scale: [7.6, 5.4], rotY: 0.22 },
  { pos: [11.5, 3.0, -69.5], scale: [7.6, 5.4], rotY: -0.22 },
  { pos: [-4.2, 3.2, -71.5], scale: [7.0, 5.4] },
  { pos: [4.2, 3.25, -71.7], scale: [7.0, 5.4] },
  { pos: [-9.8, 3.05, -73.5], scale: [7.6, 5.6] },
  { pos: [9.8, 3.05, -73.5], scale: [7.6, 5.6] },
  { pos: [-4.5, 3.2, -75.8], scale: [7.2, 5.6] },
  { pos: [4.6, 3.25, -76.0], scale: [7.2, 5.6] },
  { pos: [-10.0, 2.95, -78.5], scale: [7.8, 5.8] },
  { pos: [10.0, 3.0, -78.5], scale: [7.8, 5.8] },
  { pos: [-5.2, 3.15, -80.2], scale: [7.4, 5.6] },
  { pos: [5.3, 3.18, -80.4], scale: [7.4, 5.6] },
  { pos: [-6.4, 3.0, -84.2], scale: [7.8, 5.8] },
  { pos: [6.4, 3.05, -84.4], scale: [7.8, 5.8] },
  { pos: [-12.5, 2.95, -85.5], scale: [8.2, 6.0] },
  { pos: [12.5, 2.95, -85.5], scale: [8.2, 6.0] },
  { pos: [-17.5, 3.1, -78.0], scale: [8.4, 6.0], rotY: 0.35 },
  { pos: [17.5, 3.1, -78.0], scale: [8.4, 6.0], rotY: -0.35 },
];

export function WisteriaMeadowScene({
  isPortalPreview = false,
}: WisteriaMeadowSceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const flowerInstRef = useRef<THREE.InstancedMesh>(null);
  const wisteriaInstRef = useRef<THREE.InstancedMesh>(null);

  const qualityTier = useInvitationStore((s) => s.qualityTier);
  const preset = QUALITY_PRESETS[qualityTier];

  const [fujiTexture, weddingCoupleTexture, weddingDepthTexture] = useLoader(
    THREE.TextureLoader,
    [
      weddingData.assets.mtFujiBackdrop,
      weddingData.assets.meadowWeddingCouple,
      weddingData.assets.meadowWeddingDepth,
    ]
  );

  // Flip horizontal UVs so wrapping on BackSide cylinder shows Mt. Fuji & Village un-mirrored
  const fujiCylTex = useMemo(() => {
    const clone = fujiTexture.clone();
    clone.colorSpace = THREE.SRGBColorSpace;
    clone.wrapS = THREE.RepeatWrapping;
    clone.repeat.set(-1, 1);
    clone.offset.set(1, 0);
    clone.needsUpdate = true;
    return clone;
  }, [fujiTexture]);

  useEffect(() => {
    weddingCoupleTexture.colorSpace = THREE.SRGBColorSpace;
    weddingCoupleTexture.needsUpdate = true;
    weddingDepthTexture.colorSpace = THREE.NoColorSpace;
    weddingDepthTexture.needsUpdate = true;
    return () => {
      fujiCylTex.dispose();
    };
  }, [fujiCylTex, weddingCoupleTexture, weddingDepthTexture]);

  const flowersTex = useMemo(() => getSharedTexture('meadowFlowers'), []);
  const wisteriaTex = useMemo(() => getSharedTexture('wisteriaVine'), []);

  const staticMats = useMemo(() => {
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: skyVertexShader,
      fragmentShader: skyFragmentShader,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const fujiMat = new THREE.ShaderMaterial({
      vertexShader: fujiCylinderVertexShader,
      fragmentShader: fujiCylinderFragmentShader,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      uniforms: { uMap: { value: fujiCylTex } },
    });
    const mistBlendMat = new THREE.ShaderMaterial({
      vertexShader: mistBlendVertexShader,
      fragmentShader: mistBlendFragmentShader,
      transparent: true,
      depthWrite: false,
    });
    return { skyMat, fujiMat, mistBlendMat };
  }, [fujiCylTex]);

  const swayMaterials = useMemo(() => {
    const coupleRelief = new THREE.ShaderMaterial({
      vertexShader: animeReliefVertexShader,
      fragmentShader: animeReliefFragmentShader,
      transparent: true,
      depthWrite: true,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: weddingCoupleTexture },
        uDepthMap: { value: weddingDepthTexture },
        uTime: { value: 0 },
        uReliefDepth: { value: 0.52 },
        uLeftRimColor: { value: new THREE.Color('#7CE8FF') },
        uRightRimColor: { value: new THREE.Color('#E3C7FF') },
        uRimStrength: { value: 0.78 },
      },
    });

    const wisteria = new THREE.ShaderMaterial({
      vertexShader: windSwayVertexShader,
      fragmentShader: windSwayFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTexture: { value: wisteriaTex },
        uTime: { value: 0 },
        uAmplitude: { value: 0.2 },
        uAnchorBottom: { value: 0.0 },
        uOpacity: { value: 0.98 },
        uTint: { value: new THREE.Color('#FFFFFF') },
      },
    });

    const flowers = new THREE.ShaderMaterial({
      vertexShader: windSwayVertexShader,
      fragmentShader: windSwayFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTexture: { value: flowersTex },
        uTime: { value: 0 },
        uAmplitude: { value: 0.13 },
        uAnchorBottom: { value: 1.0 },
        uOpacity: { value: 0.97 },
        uTint: { value: new THREE.Color('#FFFFFF') },
      },
    });

    return { wisteria, flowers, coupleRelief };
  }, [wisteriaTex, flowersTex, weddingCoupleTexture, weddingDepthTexture]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    FLOWER_BANKS.forEach((b, idx) => {
      dummy.position.set(b.pos[0], b.pos[1], b.pos[2]);
      dummy.rotation.set(0, b.rotY ?? 0, 0);
      dummy.scale.set(b.scale[0], b.scale[1], 1);
      dummy.updateMatrix();
      flowerInstRef.current?.setMatrixAt(idx, dummy.matrix);
    });
    if (flowerInstRef.current) flowerInstRef.current.instanceMatrix.needsUpdate = true;

    WISTERIA_CURTAINS.forEach((w, idx) => {
      dummy.position.set(w.pos[0], w.pos[1], w.pos[2]);
      dummy.rotation.set(0, w.rotY ?? 0, 0);
      dummy.scale.set(w.scale[0], w.scale[1], 1);
      dummy.updateMatrix();
      wisteriaInstRef.current?.setMatrixAt(idx, dummy.matrix);
    });
    if (wisteriaInstRef.current) wisteriaInstRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      staticMats.skyMat.dispose();
      staticMats.fujiMat.dispose();
      staticMats.mistBlendMat.dispose();
      swayMaterials.wisteria.dispose();
      swayMaterials.flowers.dispose();
      swayMaterials.coupleRelief.dispose();
    };
  }, [staticMats, swayMaterials]);

  useFrame((state) => {
    const insideMeadow = useInvitationStore.getState().isInsideMeadow;
    if (!isPortalPreview && groupRef.current) {
      groupRef.current.visible = insideMeadow;
    }
    if (!isPortalPreview && !insideMeadow) return;

    const t = state.clock.elapsedTime;
    swayMaterials.wisteria.uniforms.uTime.value = t;
    swayMaterials.flowers.uniforms.uTime.value = t + 0.8;
    swayMaterials.coupleRelief.uniforms.uTime.value = t;
  });

  const petalCount =
    qualityTier === 'HIGH' ? 110 : qualityTier === 'MEDIUM' ? 60 : 28;
  const coupleSegments = isPortalPreview ? 32 : qualityTier === 'LOW' ? 40 : 64;

  return (
    <group ref={groupRef}>
      {isPortalPreview && <color attach="background" args={['#94C4E6']} />}
      {!isPortalPreview && <fog attach="fog" args={['#DFD6FA', 75, 195]} />}
      <ambientLight intensity={1.45} color="#FFF9F0" />
      <directionalLight position={[12, 22, -62]} intensity={1.65} color="#FFF3D6" />

      {/* 1. Panoramic Sky Dome */}
      <mesh position={[0, 0, -82]} material={staticMats.skyMat} renderOrder={0}>
        <sphereGeometry args={[185, 24, 16]} />
      </mesh>

      {/* 2. 270° Feathered Panoramic Mount Fuji & Butterfly Mansion Valley Cyclorama */}
      <mesh position={[0, 22.0, -84]} material={staticMats.fujiMat} renderOrder={0}>
        <cylinderGeometry args={[74, 74, 108, 56, 1, true, Math.PI * 0.25, Math.PI * 1.5]} />
      </mesh>

      {/* Soft Curved Horizon Atmospheric Mist Veil */}
      <mesh position={[0, -1.6, -84]} material={staticMats.mistBlendMat} renderOrder={1}>
        <cylinderGeometry args={[70, 70, 12, 36, 1, true, Math.PI * 0.3, Math.PI * 1.4]} />
      </mesh>

      {/* Seamless Wide Emerald Meadow Ground Plane extending completely behind & under sky */}
      <mesh
        position={[0, -3.62, -84]}
        rotation={[-Math.PI * 0.5, 0, 0]}
        renderOrder={0}
      >
        <planeGeometry args={[360, 360]} />
        <meshBasicMaterial color="#1A4246" />
      </mesh>

      {/* 3. Eleventh Form: Dead Calm Mirror Lake */}
      <DeadCalmWaterPlane
        quality={isPortalPreview ? 'LOW' : preset.lakeReflectionQuality}
        position={[0, -3.42, -84]}
        size={[220, 160]}
      />

      {/* 4. Realistic Japanese Architecture: Crimson Torii Gate, Twin Azumaya Pagodas & Arched Moon Bridge */}
      <CrimsonToriiAndPagodas3D />
      <TaikoMoonBridge3D position={[0, -3.32, -80.0]} />
      <FloatingToroLanterns3D
        count={isPortalPreview ? 8 : 16}
        baseZ={-73.0}
        alwaysAnimate={isPortalPreview}
      />

      {/* 5. Koi Fish School, Floating 3D Lotus Pads & Carved Stone Ishi-Doro Lanterns */}
      <KoiFishSchool3D count={isPortalPreview ? 8 : 16} alwaysAnimate={isPortalPreview} />
      <LotusAndSteppingStones3D />
      <IshiDoroLanternsInstanced3D />

      {/* 6. Hero Close-Up 3D Relief Couple: Giyu & Shinobu */}
      <mesh
        position={[0, -0.72, -80.0]}
        material={swayMaterials.coupleRelief}
        renderOrder={3}
      >
        <planeGeometry args={[4.9, 4.9, coupleSegments, coupleSegments]} />
      </mesh>

      {/* 7. Instanced 28 Blooming Wildflower & Hydrangea Banks (1 Draw Call) */}
      <instancedMesh
        ref={flowerInstRef}
        args={[undefined, swayMaterials.flowers, FLOWER_BANKS.length]}
        frustumCulled={false}
        renderOrder={2}
      >
        <planeGeometry args={[1, 1]} />
      </instancedMesh>

      {/* 8. Merged 5-Arch Wisteria Pergola, Gnarled Wisteria Trees & 20 Instanced Vine Curtains */}
      <GardenWisteriaPergolaMerged3D />
      <GnarledWisteriaTrees3D />
      <instancedMesh
        ref={wisteriaInstRef}
        args={[undefined, swayMaterials.wisteria, WISTERIA_CURTAINS.length]}
        frustumCulled={false}
        renderOrder={5}
      >
        <planeGeometry args={[1, 1]} />
      </instancedMesh>

      {/* 9. GPU Butterflies (active even in portal preview!), Petals & Fireflies */}
      <InstancedButterflies
        count={isPortalPreview ? 48 : preset.butterflyCount}
        mode="meadow"
        center={[0, -0.35, -76]}
        alwaysAnimate={isPortalPreview}
      />
      {!isPortalPreview && (
        <>
          <FallingWisteriaPetals
            count={petalCount}
            center={[0, 1.5, -77]}
            spread={[28, 12, 30]}
          />
          <AtmosphericParticles
            count={preset.particleCount}
            variant="meadow"
            center={[0, 0.5, -77]}
            spread={[28, 12, 32]}
          />
        </>
      )}
    </group>
  );
}
