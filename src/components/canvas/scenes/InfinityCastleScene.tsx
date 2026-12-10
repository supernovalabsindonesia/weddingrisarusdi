'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { useInvitationStore } from '@/store/useInvitationStore';
import { QUALITY_PRESETS } from '@/config/qualityTiers';
import { getSharedTexture } from '@/lib/textureCache';
import { AtmosphericParticles } from '@/components/canvas/vfx/AtmosphericParticles';
import { NakimeBiwa3D } from '@/components/canvas/models/Hashira3DModels';

function seededRand(seed: number): number {
  const x = Math.sin(seed * 91.3458) * 47453.5453;
  return x - Math.floor(x);
}

function makePart(
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  rx = 0,
  ry = 0,
  rz = 0
): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rx !== 0) g.rotateX(rx);
  if (ry !== 0) g.rotateY(ry);
  if (rz !== 0) g.rotateZ(rz);
  g.translate(x, y, z);
  return g;
}

function mergeAndDispose(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  return merged;
}

/**
 * Prefab A: Detailed Japanese Pavilion Shell with Engawa Veranda Balustrade & Corbels.
 */
function buildPavilionWoodGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  parts.push(makePart(5.0, 0.32, 2.8, 0, -1.65, 0));
  parts.push(makePart(5.3, 0.28, 3.0, 0, 1.68, 0));
  parts.push(makePart(5.55, 0.14, 3.2, 0, 1.88, 0));

  parts.push(makePart(0.24, 3.4, 0.24, -2.32, 0, 1.18));
  parts.push(makePart(0.24, 3.4, 0.24, 2.32, 0, 1.18));
  parts.push(makePart(0.24, 3.4, 0.24, -2.32, 0, -1.18));
  parts.push(makePart(0.24, 3.4, 0.24, 2.32, 0, -1.18));
  parts.push(makePart(0.14, 3.15, 0.18, -0.82, 0, 0.24));
  parts.push(makePart(0.14, 3.15, 0.18, 0.82, 0, 0.24));

  parts.push(makePart(4.8, 0.11, 0.12, 0, -0.74, 1.24));
  parts.push(makePart(4.8, 0.08, 0.1, 0, -1.36, 1.24));
  for (let i = -4; i <= 4; i++) {
    parts.push(makePart(0.07, 0.65, 0.07, i * 0.52, -1.06, 1.24));
  }

  for (const x of [-1.8, 0, 1.8]) {
    parts.push(makePart(0.2, 0.36, 0.62, x, -1.95, 0.85));
  }

  return mergeAndDispose(parts);
}

/**
 * Prefab G: Tiered Japanese Kawara Pagoda Roof with upturned eaves & ridge crest.
 */
function buildPagodaRoofGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  // Lower wide eaves tier + upturned corner rafters
  parts.push(makePart(5.9, 0.16, 3.6, 0, 2.04, 0));
  parts.push(makePart(5.4, 0.18, 3.1, 0, 2.22, 0));
  parts.push(makePart(0.65, 0.14, 0.45, -2.95, 2.15, 1.72, 0, 0, -0.25));
  parts.push(makePart(0.65, 0.14, 0.45, 2.95, 2.15, 1.72, 0, 0, 0.25));
  parts.push(makePart(0.65, 0.14, 0.45, -2.95, 2.15, -1.72, 0, 0, -0.25));
  parts.push(makePart(0.65, 0.14, 0.45, 2.95, 2.15, -1.72, 0, 0, 0.25));

  // Upper sloped hip roof & traditional ridge beam (mune)
  parts.push(makePart(4.4, 0.22, 2.4, 0, 2.44, 0));
  parts.push(makePart(3.4, 0.24, 1.6, 0, 2.66, 0));
  parts.push(makePart(3.8, 0.22, 0.36, 0, 2.86, 0));
  parts.push(makePart(0.32, 0.36, 0.42, -1.85, 2.96, 0));
  parts.push(makePart(0.32, 0.36, 0.42, 1.85, 2.96, 0));

  return mergeAndDispose(parts);
}

/**
 * Prefab H: Colossal Covered Shoji Sky-Bridge spanning across the chasm.
 */
function buildSkyBridgeWoodGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  // Deck & roof
  parts.push(makePart(18.0, 0.26, 2.3, 0, -1.05, 0));
  parts.push(makePart(18.6, 0.24, 2.6, 0, 1.18, 0));
  // Side railings & structural posts
  parts.push(makePart(18.0, 0.1, 0.12, 0, -0.32, 1.06));
  parts.push(makePart(18.0, 0.1, 0.12, 0, -0.32, -1.06));
  for (let x = -8.0; x <= 8.0; x += 2.0) {
    parts.push(makePart(0.18, 2.24, 0.18, x, 0.05, 1.04));
    parts.push(makePart(0.18, 2.24, 0.18, x, 0.05, -1.04));
  }
  return mergeAndDispose(parts);
}

/**
 * Prefab D: True 12-step Japanese Wooden Staircase with angled stringers, handrails & posts.
 */
function buildStaircaseGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const steps = 12;
  const runTotal = 5.0;
  const riseTotal = 3.4;

  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1) - 0.5;
    parts.push(makePart(1.5, 0.14, 0.44, 0, t * riseTotal, t * runTotal));
  }

  const slopeAngle = -Math.atan2(riseTotal, runTotal);
  const slopeLen = Math.hypot(runTotal, riseTotal) + 0.4;
  parts.push(makePart(0.14, 0.26, slopeLen, -0.8, -0.14, 0, slopeAngle));
  parts.push(makePart(0.14, 0.26, slopeLen, 0.8, -0.14, 0, slopeAngle));
  parts.push(makePart(0.1, 0.1, slopeLen, -0.8, 0.88, 0, slopeAngle));
  parts.push(makePart(0.1, 0.1, slopeLen, 0.8, 0.88, 0, slopeAngle));

  for (const pz of [-2.2, 0, 2.2]) {
    const py = (pz / runTotal) * riseTotal;
    parts.push(makePart(0.09, 0.96, 0.09, -0.8, py + 0.4, pz));
    parts.push(makePart(0.09, 0.96, 0.09, 0.8, py + 0.4, pz));
  }

  return mergeAndDispose(parts);
}

/**
 * Prefab E: Colossal Chasm Megapillar with 4 structural joinery collar rings.
 */
function buildMegapillarGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [makePart(0.66, 26.0, 0.66, 0, 0, 0)];
  for (const y of [-9.0, -3.0, 3.0, 9.0]) {
    parts.push(makePart(0.92, 0.42, 0.92, 0, y, 0));
  }
  return mergeAndDispose(parts);
}

/**
 * Prefab F: Framed Andon Paper Lantern wooden cage.
 */
function buildAndonFrameGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [
    makePart(0.56, 0.08, 0.56, 0, 0.44, 0),
    makePart(0.56, 0.08, 0.56, 0, -0.44, 0),
    makePart(0.06, 0.88, 0.06, -0.23, 0, -0.23),
    makePart(0.06, 0.88, 0.06, 0.23, 0, -0.23),
    makePart(0.06, 0.88, 0.06, -0.23, 0, 0.23),
    makePart(0.06, 0.88, 0.06, 0.23, 0, 0.23),
  ];
  return mergeAndDispose(parts);
}

const abyssVertexShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const abyssFragmentShader = /* glsl */ `
  varying vec3 vDir;
  void main() {
    float y = vDir.y;
    vec3 abyssWarm = vec3(0.28, 0.09, 0.04);
    vec3 midVoid = vec3(0.04, 0.03, 0.07);
    vec3 upperTwilight = vec3(0.08, 0.11, 0.24);

    vec3 col = mix(abyssWarm, midVoid, smoothstep(-0.65, -0.05, y));
    col = mix(col, upperTwilight, smoothstep(0.15, 0.85, y));

    float gridX = smoothstep(0.96, 1.0, abs(sin(vDir.x * 28.0)));
    float gridY = smoothstep(0.96, 1.0, abs(sin(vDir.y * 36.0)));
    float band = smoothstep(-0.35, 0.0, y) * (1.0 - smoothstep(0.0, 0.38, y));
    col += vec3(0.95, 0.52, 0.18) * max(gridX, gridY) * band * 0.1;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const shaftVertexShader = /* glsl */ `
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

const shaftFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uPhase;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  void main() {
    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(abs(dot(normalize(vNormalView), viewDir)), 1.65);
    float edgeV = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
    float pulse = 0.82 + 0.18 * sin(uTime * 0.75 + uPhase);
    float alpha = fresnel * edgeV * uOpacity * pulse;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

interface PavilionRecord {
  pos: THREE.Vector3;
  rot: THREE.Euler;
  scale: number;
  tint: THREE.Color;
  hasPagodaRoof: boolean;
  animated: boolean;
  axis: 'x' | 'y' | 'z';
  phase: number;
}

const SHAFT_CONFIGS = [
  { pos: [-8.8, 4.2, -10] as [number, number, number], rot: [0.15, 0.2, -0.58] as [number, number, number], color: '#FF9E44', phase: 0.0, opacity: 0.11 },
  { pos: [9.0, 3.8, -14] as [number, number, number], rot: [-0.1, -0.2, 0.62] as [number, number, number], color: '#FFB766', phase: 1.7, opacity: 0.1 },
  { pos: [-7.2, -4.4, -28] as [number, number, number], rot: [0.22, 0.1, -0.78] as [number, number, number], color: '#FF8A38', phase: 3.1, opacity: 0.09 },
  { pos: [6.8, 6.2, -38] as [number, number, number], rot: [0.16, 0.0, 0.42] as [number, number, number], color: '#5DAEFF', phase: 2.4, opacity: 0.1 },
  { pos: [-6.8, 6.4, -50] as [number, number, number], rot: [0.18, 0.0, -0.4] as [number, number, number], color: '#C09BFF', phase: 4.5, opacity: 0.1 },
  { pos: [8.4, 4.6, -64] as [number, number, number], rot: [-0.12, -0.15, 0.56] as [number, number, number], color: '#FFAE5C', phase: 1.1, opacity: 0.11 },
  { pos: [-8.6, 3.5, -86] as [number, number, number], rot: [0.14, 0.12, -0.52] as [number, number, number], color: '#FF8E3C', phase: 2.9, opacity: 0.1 },
];

const SKY_BRIDGES: { pos: [number, number, number]; rot: [number, number, number] }[] = [
  { pos: [0, 9.6, 3.0], rot: [0, 0.14, 0] },
  { pos: [0, -9.4, 2.5], rot: [Math.PI, -0.12, 0] },
  { pos: [0, 9.2, -10.0], rot: [0, 0.08, 0] },
  { pos: [0, -9.2, -12.5], rot: [Math.PI, -0.1, 0] },
  { pos: [-12.0, 7.6, -24.0], rot: [0, Math.PI * 0.5, 0] },
  { pos: [12.0, -7.8, -32.0], rot: [0, Math.PI * 0.5, Math.PI] },
  { pos: [0, 10.6, -38.0], rot: [0, -0.1, 0] },
  { pos: [0, -10.8, -46.0], rot: [Math.PI, 0.1, 0] },
  { pos: [0, 11.4, -58.0], rot: [0, 0.12, 0] },
  { pos: [-12.4, -7.2, -74.0], rot: [0, Math.PI * 0.5, Math.PI] },
  { pos: [0, 12.2, -84.0], rot: [0, -0.14, 0] },
  { pos: [0, -11.8, -100.0], rot: [Math.PI, 0.09, 0] },
];

export function InfinityCastleScene() {
  const groupRef = useRef<THREE.Group>(null);
  const qualityTier = useInvitationStore((s) => s.qualityTier);
  const preset = QUALITY_PRESETS[qualityTier];

  const shojiTex = useMemo(() => getSharedTexture('shojiEmissive'), []);
  const tatamiTex = useMemo(() => getSharedTexture('tatami'), []);
  const woodTex = useMemo(() => getSharedTexture('darkWood'), []);
  const woodBumpTex = useMemo(() => getSharedTexture('woodBump'), []);

  const pavilionWoodRef = useRef<THREE.InstancedMesh>(null);
  const pavilionShojiRef = useRef<THREE.InstancedMesh>(null);
  const pavilionTatamiRef = useRef<THREE.InstancedMesh>(null);
  const pagodaRoofRef = useRef<THREE.InstancedMesh>(null);
  const skyBridgeWoodRef = useRef<THREE.InstancedMesh>(null);
  const skyBridgeShojiRef = useRef<THREE.InstancedMesh>(null);
  const stairRef = useRef<THREE.InstancedMesh>(null);
  const pillarRef = useRef<THREE.InstancedMesh>(null);
  const andonFrameRef = useRef<THREE.InstancedMesh>(null);
  const andonCoreRef = useRef<THREE.InstancedMesh>(null);
  const shardRef = useRef<THREE.InstancedMesh>(null);

  const pavilionCount =
    qualityTier === 'HIGH' ? 210 : qualityTier === 'MEDIUM' ? 140 : 75;
  const stairCount =
    qualityTier === 'HIGH' ? 52 : qualityTier === 'MEDIUM' ? 34 : 18;
  const pillarCount =
    qualityTier === 'HIGH' ? 64 : qualityTier === 'MEDIUM' ? 42 : 22;
  const lanternCount =
    qualityTier === 'HIGH' ? 110 : qualityTier === 'MEDIUM' ? 70 : 36;
  const shardCount = 40;

  const geometries = useMemo(() => {
    const pavilionWood = buildPavilionWoodGeometry();
    const pavilionShoji = makePart(4.42, 2.95, 0.1, 0, 0, -0.15);
    const pavilionTatami = makePart(4.65, 0.12, 2.45, 0, -1.46, 0.05);
    const pagodaRoof = buildPagodaRoofGeometry();
    const skyBridgeWood = buildSkyBridgeWoodGeometry();
    const skyBridgeShoji = makePart(17.4, 1.85, 0.08, 0, 0.04, 0);
    const staircase = buildStaircaseGeometry();
    const megapillar = buildMegapillarGeometry();
    const andonFrame = buildAndonFrameGeometry();
    const andonCore = new THREE.BoxGeometry(0.36, 0.72, 0.36);
    const shard = new THREE.BoxGeometry(1.1, 0.16, 0.7);

    return {
      pavilionWood,
      pavilionShoji,
      pavilionTatami,
      pagodaRoof,
      skyBridgeWood,
      skyBridgeShoji,
      staircase,
      megapillar,
      andonFrame,
      andonCore,
      shard,
    };
  }, []);

  const materials = useMemo(() => {
    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      bumpMap: woodBumpTex,
      bumpScale: 0.04,
      color: new THREE.Color('#3D261D'),
      roughness: 0.72,
      metalness: 0.1,
    });
    const roofMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      bumpMap: woodBumpTex,
      bumpScale: 0.035,
      color: new THREE.Color('#272234'),
      roughness: 0.65,
      metalness: 0.18,
    });
    const shojiMat = new THREE.MeshStandardMaterial({
      map: shojiTex,
      emissiveMap: shojiTex,
      emissive: new THREE.Color('#FF9F45'),
      emissiveIntensity: 1.75,
      roughness: 0.6,
    });
    const tatamiMat = new THREE.MeshStandardMaterial({
      map: tatamiTex,
      color: new THREE.Color('#A8947C'),
      roughness: 0.86,
      metalness: 0.04,
    });
    const lanternCoreMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(2.25, 1.28, 0.48),
    });
    const abyssMat = new THREE.ShaderMaterial({
      vertexShader: abyssVertexShader,
      fragmentShader: abyssFragmentShader,
      side: THREE.BackSide,
      depthWrite: false,
    });
    const shaftMats = SHAFT_CONFIGS.map(
      (cfg) =>
        new THREE.ShaderMaterial({
          vertexShader: shaftVertexShader,
          fragmentShader: shaftFragmentShader,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uColor: { value: new THREE.Color(cfg.color) },
            uTime: { value: 0 },
            uPhase: { value: cfg.phase },
            uOpacity: { value: cfg.opacity },
          },
        })
    );

    return {
      woodMat,
      roofMat,
      shojiMat,
      tatamiMat,
      lanternCoreMat,
      abyssMat,
      shaftMats,
    };
  }, [shojiTex, tatamiTex, woodTex, woodBumpTex]);

  const pavilionRecords = useMemo<PavilionRecord[]>(() => {
    const recs: PavilionRecord[] = [];
    const warmTints = [
      new THREE.Color('#FFF4D6'),
      new THREE.Color('#FFB86B'),
      new THREE.Color('#FF8C42'),
      new THREE.Color('#FFDCA8'),
    ];
    const ortho = [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5];

    for (let i = 0; i < pavilionCount; i++) {
      const r1 = seededRand(i * 5 + 1);
      const r2 = seededRand(i * 5 + 2);
      const r3 = seededRand(i * 5 + 3);
      const r4 = seededRand(i * 5 + 4);
      const r5 = seededRand(i * 5 + 5);

      const tier = i % 3;
      const minR = tier === 0 ? 10.6 : tier === 1 ? 15.0 : 23.0;
      const maxR = tier === 0 ? 14.8 : tier === 1 ? 22.5 : 38.0;
      const zMin = tier === 0 ? -96.0 : tier === 1 ? -108.0 : -118.0;
      const zMax = tier === 0 ? 20.0 : tier === 1 ? 24.0 : 28.0;

      const angle = r1 * Math.PI * 2;
      const radius = minR + r2 * (maxR - minR);
      const z = zMin + r3 * (zMax - zMin);

      let x = Math.cos(angle) * radius;
      let y = Math.sin(angle) * radius * 0.94;

      // Guarantee clear camera, Sanctum, Gallery Corridor & Shoji Portal central tunnel
      if (Math.abs(x) < 10.6 && Math.abs(y) < 10.0) {
        if (Math.abs(x) >= Math.abs(y)) {
          x = (x >= 0 ? 1 : -1) * (10.8 + r2 * 4.0);
        } else {
          y = (y >= 0 ? 1 : -1) * (10.2 + r2 * 4.0);
        }
      }

      const yawToCenter = Math.atan2(-x, -z);
      const snappedYaw = Math.round(yawToCenter / (Math.PI * 0.5)) * (Math.PI * 0.5);
      const roll = r4 > 0.62 ? Math.PI : r4 > 0.34 ? ortho[Math.floor(r5 * 4)] : 0;

      const axes: ('x' | 'y' | 'z')[] = ['x', 'y', 'z'];
      recs.push({
        pos: new THREE.Vector3(x, y, z),
        rot: new THREE.Euler(0, snappedYaw, roll),
        scale: (tier === 2 ? 1.38 : tier === 1 ? 1.15 : 0.96) + r5 * 0.32,
        tint: warmTints[i % warmTints.length],
        hasPagodaRoof: i % 2 === 0 && (roll === 0 || roll === Math.PI),
        animated: i >= 12 && i < 36,
        axis: axes[i % 3],
        phase: r1 * Math.PI * 2,
      });
    }
    return recs;
  }, [pavilionCount]);

  const pagodaIndices = useMemo(
    () =>
      pavilionRecords
        .map((rec, idx) => (rec.hasPagodaRoof ? idx : -1))
        .filter((idx) => idx >= 0),
    [pavilionRecords]
  );

  const shardRecords = useMemo(() => {
    const arr: { pos: THREE.Vector3; rot: THREE.Euler; scale: number; phase: number }[] = [];
    for (let i = 0; i < shardCount; i++) {
      const r1 = seededRand(i * 11 + 901);
      const r2 = seededRand(i * 11 + 902);
      const r3 = seededRand(i * 11 + 903);
      const ang = r1 * Math.PI * 2;
      const rad = 11 + r2 * 18;
      let px = Math.cos(ang) * rad;
      let py = Math.sin(ang) * rad;
      if (Math.abs(px) < 10.5 && Math.abs(py) < 10.0) {
        px = (px >= 0 ? 1 : -1) * 11.2;
      }
      arr.push({
        pos: new THREE.Vector3(px, py, -104 + r3 * 126),
        rot: new THREE.Euler(r1 * Math.PI, r2 * Math.PI, r3 * Math.PI),
        scale: 0.7 + r2 * 1.1,
        phase: r1 * Math.PI * 2,
      });
    }
    return arr;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    pavilionRecords.forEach((rec, i) => {
      dummy.position.copy(rec.pos);
      dummy.rotation.copy(rec.rot);
      dummy.scale.setScalar(rec.scale);
      dummy.updateMatrix();

      pavilionWoodRef.current?.setMatrixAt(i, dummy.matrix);
      pavilionShojiRef.current?.setMatrixAt(i, dummy.matrix);
      pavilionShojiRef.current?.setColorAt(i, rec.tint);
      pavilionTatamiRef.current?.setMatrixAt(i, dummy.matrix);
    });

    if (pavilionWoodRef.current) pavilionWoodRef.current.instanceMatrix.needsUpdate = true;
    if (pavilionShojiRef.current) {
      pavilionShojiRef.current.instanceMatrix.needsUpdate = true;
      if (pavilionShojiRef.current.instanceColor) {
        pavilionShojiRef.current.instanceColor.needsUpdate = true;
      }
    }
    if (pavilionTatamiRef.current) pavilionTatamiRef.current.instanceMatrix.needsUpdate = true;

    // Populate Kawara Pagoda Roofs
    if (pagodaRoofRef.current) {
      pagodaIndices.forEach((pIdx, rIdx) => {
        const rec = pavilionRecords[pIdx];
        dummy.position.copy(rec.pos);
        dummy.rotation.copy(rec.rot);
        dummy.scale.setScalar(rec.scale);
        dummy.updateMatrix();
        pagodaRoofRef.current?.setMatrixAt(rIdx, dummy.matrix);
      });
      pagodaRoofRef.current.instanceMatrix.needsUpdate = true;
    }

    // Populate Enclosed Shoji Sky-Bridges
    if (skyBridgeWoodRef.current && skyBridgeShojiRef.current) {
      SKY_BRIDGES.forEach((b, idx) => {
        dummy.position.set(...b.pos);
        dummy.rotation.set(...b.rot);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        skyBridgeWoodRef.current?.setMatrixAt(idx, dummy.matrix);
        skyBridgeShojiRef.current?.setMatrixAt(idx, dummy.matrix);
      });
      skyBridgeWoodRef.current.instanceMatrix.needsUpdate = true;
      skyBridgeShojiRef.current.instanceMatrix.needsUpdate = true;
    }

    if (stairRef.current) {
      for (let i = 0; i < stairCount; i++) {
        const r1 = seededRand(i * 7 + 201);
        const r2 = seededRand(i * 7 + 202);
        const r3 = seededRand(i * 7 + 203);
        const angle = r1 * Math.PI * 2;
        const radius = 9.2 + r2 * 15.0;
        let sx = Math.cos(angle) * radius;
        let sy = Math.sin(angle) * radius * 0.9;
        if (Math.abs(sx) < 8.8 && Math.abs(sy) < 8.4) {
          sx = (sx >= 0 ? 1 : -1) * (9.2 + r2 * 4.0);
        }
        dummy.position.set(sx, sy, -104 + r3 * 124);
        dummy.rotation.set(
          r1 > 0.7 ? Math.PI : 0,
          Math.floor(r2 * 4) * Math.PI * 0.5,
          r3 > 0.78 ? Math.PI * 0.5 : 0
        );
        dummy.scale.setScalar(0.95 + r1 * 0.55);
        dummy.updateMatrix();
        stairRef.current.setMatrixAt(i, dummy.matrix);
      }
      stairRef.current.instanceMatrix.needsUpdate = true;
    }

    if (pillarRef.current) {
      for (let i = 0; i < pillarCount; i++) {
        const r1 = seededRand(i * 7 + 401);
        const r2 = seededRand(i * 7 + 402);
        const r3 = seededRand(i * 7 + 403);
        const angle = r1 * Math.PI * 2;
        const radius = 9.5 + r2 * 22.0;
        let px = Math.cos(angle) * radius;
        let py = Math.sin(angle) * radius;
        const pz = -108 + r3 * 130;

        // Strictly prevent 26m pillars from ever slicing across central Sanctum/Gallery/Portal tunnel
        const isXBeam = r1 > 0.58;
        const isZBeam = !isXBeam && r2 > 0.74;
        if (isXBeam) {
          if (Math.abs(py) < 9.0) py = (py >= 0 ? 1 : -1) * (9.2 + r2 * 8.0);
          dummy.rotation.set(0, 0, Math.PI * 0.5);
        } else if (isZBeam) {
          if (Math.abs(px) < 8.4 && Math.abs(py) < 9.0) {
            px = (px >= 0 ? 1 : -1) * (8.6 + r1 * 8.0);
          }
          dummy.rotation.set(Math.PI * 0.5, 0, 0);
        } else {
          // Vertical pillar: keep outside |x| >= 8.4 so it never stands in front of Giyu or gallery frames
          if (Math.abs(px) < 8.4) px = (px >= 0 ? 1 : -1) * (8.6 + r1 * 8.5);
          dummy.rotation.set(0, 0, 0);
        }

        dummy.position.set(px, py, pz);
        dummy.scale.set(1, 1.0 + r3 * 0.85, 1);
        dummy.updateMatrix();
        pillarRef.current.setMatrixAt(i, dummy.matrix);
      }
      pillarRef.current.instanceMatrix.needsUpdate = true;
    }

    if (andonFrameRef.current && andonCoreRef.current) {
      for (let i = 0; i < lanternCount; i++) {
        const r1 = seededRand(i * 7 + 701);
        const r2 = seededRand(i * 7 + 702);
        const r3 = seededRand(i * 7 + 703);
        const angle = r1 * Math.PI * 2;
        const radius = 8.8 + r2 * 14.5;
        let lx = Math.cos(angle) * radius;
        let ly = Math.sin(angle) * radius * 0.9;
        if (Math.abs(lx) < 8.4 && Math.abs(ly) < 8.0) {
          lx = (lx >= 0 ? 1 : -1) * (8.6 + r2 * 4.5);
        }
        dummy.position.set(lx, ly, -104 + r3 * 124);
        dummy.rotation.set(0, r2 * Math.PI, 0);
        dummy.scale.setScalar(0.85 + r1 * 0.4);
        dummy.updateMatrix();
        andonFrameRef.current.setMatrixAt(i, dummy.matrix);
        andonCoreRef.current.setMatrixAt(i, dummy.matrix);
      }
      andonFrameRef.current.instanceMatrix.needsUpdate = true;
      andonCoreRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [pavilionRecords, pagodaIndices, stairCount, pillarCount, lanternCount]);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      materials.woodMat.dispose();
      materials.roofMat.dispose();
      materials.shojiMat.dispose();
      materials.tatamiMat.dispose();
      materials.lanternCoreMat.dispose();
      materials.abyssMat.dispose();
      materials.shaftMats.forEach((m) => m.dispose());
    };
  }, [geometries, materials]);

  const animDummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const insideMeadow = useInvitationStore.getState().isInsideMeadow;
    if (groupRef.current) {
      groupRef.current.visible = !insideMeadow;
    }
    if (insideMeadow) return;

    const t = state.clock.elapsedTime;

    // Gentle living candlelight shoji warmth pulse
    materials.shojiMat.emissiveIntensity = 1.72 + Math.sin(t * 2.1) * 0.12;
    materials.shaftMats.forEach((m) => {
      m.uniforms.uTime.value = t;
    });

    // Living Nakime Biwa tectonic shifting on 18 distant/mid pavilion suites
    for (let i = 0; i < pavilionRecords.length; i++) {
      const rec = pavilionRecords[i];
      if (!rec.animated) continue;
      const offset = Math.sin(t * 0.24 + rec.phase) * 1.4;
      animDummy.position.copy(rec.pos);
      if (rec.axis === 'x') animDummy.position.x += offset;
      else if (rec.axis === 'y') animDummy.position.y += offset;
      else animDummy.position.z += offset;
      if (Math.abs(animDummy.position.x) < 10.2 && Math.abs(animDummy.position.y) < 9.6) {
        animDummy.position.x = (animDummy.position.x >= 0 ? 1 : -1) * 10.2;
      }

      animDummy.rotation.copy(rec.rot);
      animDummy.scale.setScalar(rec.scale);
      animDummy.updateMatrix();

      pavilionWoodRef.current?.setMatrixAt(i, animDummy.matrix);
      pavilionShojiRef.current?.setMatrixAt(i, animDummy.matrix);
      pavilionTatamiRef.current?.setMatrixAt(i, animDummy.matrix);
    }

    if (pavilionWoodRef.current) pavilionWoodRef.current.instanceMatrix.needsUpdate = true;
    if (pavilionShojiRef.current) pavilionShojiRef.current.instanceMatrix.needsUpdate = true;
    if (pavilionTatamiRef.current) pavilionTatamiRef.current.instanceMatrix.needsUpdate = true;

    // Sync pagoda roofs on animated pavilions
    if (pagodaRoofRef.current) {
      pagodaIndices.forEach((pIdx, rIdx) => {
        const rec = pavilionRecords[pIdx];
        if (!rec.animated) return;
        const offset = Math.sin(t * 0.24 + rec.phase) * 1.4;
        animDummy.position.copy(rec.pos);
        if (rec.axis === 'x') animDummy.position.x += offset;
        else if (rec.axis === 'y') animDummy.position.y += offset;
        else animDummy.position.z += offset;
        if (Math.abs(animDummy.position.x) < 10.2 && Math.abs(animDummy.position.y) < 9.6) {
          animDummy.position.x = (animDummy.position.x >= 0 ? 1 : -1) * 10.2;
        }
        animDummy.rotation.copy(rec.rot);
        animDummy.scale.setScalar(rec.scale);
        animDummy.updateMatrix();
        pagodaRoofRef.current?.setMatrixAt(rIdx, animDummy.matrix);
      });
      pagodaRoofRef.current.instanceMatrix.needsUpdate = true;
    }

    // Zero-gravity floating wooden debris shards in outer abyss
    if (shardRef.current) {
      for (let i = 0; i < shardRecords.length; i++) {
        const s = shardRecords[i];
        animDummy.position.set(
          s.pos.x,
          s.pos.y + Math.sin(t * 0.65 + s.phase) * 0.65,
          s.pos.z
        );
        animDummy.rotation.set(
          s.rot.x + t * 0.14,
          s.rot.y + t * 0.18,
          s.rot.z + t * 0.1
        );
        animDummy.scale.setScalar(s.scale);
        animDummy.updateMatrix();
        shardRef.current.setMatrixAt(i, animDummy.matrix);
      }
      shardRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      <fogExp2 attach="fog" args={['#120B1A', 0.0115]} />

      {/* Abyssal Mugenjo Chasm Backdrop Dome */}
      <mesh position={[0, 0, -45]} material={materials.abyssMat} renderOrder={-2}>
        <sphereGeometry args={[165, 24, 18]} />
      </mesh>

      {/* Lightweight Multi-Tiered Lighting: 1 Ambient + 1 Hemisphere + 3 Key PointLights */}
      <ambientLight intensity={0.48} color="#8D7BC0" />
      <hemisphereLight args={['#FFAF60', '#1D1530', 0.72]} />
      <pointLight position={[0, 4, -14]} intensity={46} distance={48} color="#FF9E44" />
      <pointLight position={[0, 2, -40]} intensity={52} distance={54} color="#FFB463" />
      <pointLight position={[0, -2, -74]} intensity={58} distance={72} color="#E66E24" />

      {/* Floating 3D Traditional Nakime Biwa Lute in Atrium */}
      <NakimeBiwa3D position={[0, 4.1, -22.5]} />

      {/* Compound Pavilion Shells */}
      <instancedMesh
        ref={pavilionWoodRef}
        args={[geometries.pavilionWood, materials.woodMat, pavilionCount]}
      />

      {/* Tiered Kawara Japanese Pagoda Roofs */}
      <instancedMesh
        ref={pagodaRoofRef}
        args={[geometries.pagodaRoof, materials.roofMat, pagodaIndices.length]}
      />

      {/* Recessed Glowing Kumiko Shoji Walls */}
      <instancedMesh
        ref={pavilionShojiRef}
        args={[geometries.pavilionShoji, materials.shojiMat, pavilionCount]}
      />

      {/* Pavilion Tatami Veranda Floors */}
      <instancedMesh
        ref={pavilionTatamiRef}
        args={[geometries.pavilionTatami, materials.tatamiMat, pavilionCount]}
      />

      {/* Enclosed Glowing Shoji Sky-Bridges */}
      <instancedMesh
        ref={skyBridgeWoodRef}
        args={[geometries.skyBridgeWood, materials.woodMat, SKY_BRIDGES.length]}
      />
      <instancedMesh
        ref={skyBridgeShojiRef}
        args={[geometries.skyBridgeShoji, materials.shojiMat, SKY_BRIDGES.length]}
      />

      {/* True 12-Step Wooden Staircases */}
      <instancedMesh
        ref={stairRef}
        args={[geometries.staircase, materials.woodMat, stairCount]}
      />

      {/* Colossal Megapillars & Crossing Bridges */}
      <instancedMesh
        ref={pillarRef}
        args={[geometries.megapillar, materials.woodMat, pillarCount]}
      />

      {/* Framed Andon Paper Lanterns */}
      <instancedMesh
        ref={andonFrameRef}
        args={[geometries.andonFrame, materials.woodMat, lanternCount]}
      />
      <instancedMesh
        ref={andonCoreRef}
        args={[geometries.andonCore, materials.lanternCoreMat, lanternCount]}
      />

      {/* Zero-Gravity Floating Wood Shards */}
      <instancedMesh
        ref={shardRef}
        args={[geometries.shard, materials.woodMat, shardCount]}
      />

      {/* Volumetric Diagonal Light Shafts */}
      {SHAFT_CONFIGS.map((cfg, idx) => (
        <mesh
          key={idx}
          position={cfg.pos}
          rotation={cfg.rot}
          material={materials.shaftMats[idx]}
          renderOrder={1}
        >
          <cylinderGeometry args={[0.9, 3.6, 24, 16, 1, true]} />
        </mesh>
      ))}

      {/* Floating Golden Embers & Wisteria Motes */}
      <AtmosphericParticles
        count={Math.round(preset.particleCount * 0.9)}
        variant="castle"
        center={[0, 0, -34]}
        spread={[28, 20, 96]}
      />
    </group>
  );
}
