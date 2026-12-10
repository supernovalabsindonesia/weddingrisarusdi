'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getSharedTexture } from '@/lib/textureCache';
import { mergeClean, prepGeom } from '@/lib/geometryMerge';
import { useInvitationStore } from '@/store/useInvitationStore';

/**
 * 1. Merged 5-Arch Beveled Wisteria Pergola Trellis across z = -67.5..-84.5 (1 draw call).
 */
export function GardenWisteriaPergolaMerged3D() {
  const woodTex = useMemo(() => getSharedTexture('darkWood'), []);

  const geometry = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    const archZs = [-67.5, -71.8, -76.1, -80.4, -84.6];
    for (const pz of archZs) {
      parts.push(prepGeom(new THREE.BoxGeometry(27.0, 0.24, 0.28), 0, 5.5, pz));
      // Angled knee braces at pillar tops
      parts.push(prepGeom(new THREE.BoxGeometry(0.18, 1.5, 0.18), -11.5, 4.9, pz, 0, 0, -0.78));
      parts.push(prepGeom(new THREE.BoxGeometry(0.18, 1.5, 0.18), 11.5, 4.9, pz, 0, 0, 0.78));
    }
    for (const px of [-12.2, 12.2]) {
      parts.push(prepGeom(new THREE.BoxGeometry(0.32, 0.26, 18.5), px, 5.5, -76.0));
      for (const pz of [-67.5, -76.1, -84.6]) {
        parts.push(prepGeom(new THREE.BoxGeometry(0.34, 9.4, 0.34), px, 0.9, pz));
      }
    }
    return mergeClean(parts);
  }, []);

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: woodTex,
        color: '#462A1F',
        roughness: 0.74,
      }),
    [woodTex]
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return <mesh geometry={geometry} material={material} />;
}

/**
 * 2. Sculpted Multi-Branch Gnarled Japanese Wisteria Trees (1 merged draw call).
 */
export function GnarledWisteriaTrees3D() {
  const woodTex = useMemo(() => getSharedTexture('darkWood'), []);

  const geometry = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    const treePlacements: { x: number; z: number; yaw: number; s: number }[] = [
      { x: -7.2, z: -69.5, yaw: 0.4, s: 1.0 },
      { x: 7.2, z: -69.5, yaw: -0.4, s: 1.0 },
      { x: -11.2, z: -74.5, yaw: 0.7, s: 1.15 },
      { x: 11.2, z: -74.5, yaw: -0.7, s: 1.15 },
      { x: -8.6, z: -79.2, yaw: 0.25, s: 1.05 },
      { x: 8.6, z: -79.2, yaw: -0.25, s: 1.05 },
      { x: -14.5, z: -84.0, yaw: 0.55, s: 1.2 },
      { x: 14.5, z: -84.0, yaw: -0.55, s: 1.2 },
    ];

    for (const tp of treePlacements) {
      const inward = tp.x < 0 ? 1 : -1;
      // Lower flaring root trunk -> leaning mid trunk -> overhanging bough toward center
      parts.push(prepGeom(new THREE.CylinderGeometry(0.44 * tp.s, 0.72 * tp.s, 2.8, 7), tp.x, -2.2, tp.z));
      parts.push(
        prepGeom(
          new THREE.CylinderGeometry(0.32 * tp.s, 0.44 * tp.s, 3.2, 7),
          tp.x + inward * 0.45,
          0.5,
          tp.z,
          0,
          0,
          inward * -0.26
        )
      );
      parts.push(
        prepGeom(
          new THREE.CylinderGeometry(0.2 * tp.s, 0.32 * tp.s, 3.6, 6),
          tp.x + inward * 1.65,
          3.1,
          tp.z,
          0,
          0,
          inward * -0.56
        )
      );
      // Secondary canopy limb
      parts.push(
        prepGeom(
          new THREE.CylinderGeometry(0.14 * tp.s, 0.22 * tp.s, 2.8, 6),
          tp.x + inward * 0.85,
          2.6,
          tp.z + Math.sin(tp.yaw) * 0.8,
          0.2,
          0,
          inward * -0.72
        )
      );
    }

    return mergeClean(parts);
  }, []);

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: woodTex,
        color: '#34221A',
        roughness: 0.86,
      }),
    [woodTex]
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return <mesh geometry={geometry} material={material} />;
}

/**
 * 3. Crimson Myojin Torii Gate framing the lake behind Giyu & Shinobu + 2 Azumaya Garden Pagodas (3 draw calls).
 */
export function CrimsonToriiAndPagodas3D() {
  const shojiTex = useMemo(() => getSharedTexture('shojiEmissive'), []);

  const geoms = useMemo(() => {
    const vermilionParts: THREE.BufferGeometry[] = [];
    const roofParts: THREE.BufferGeometry[] = [];
    const glowParts: THREE.BufferGeometry[] = [];

    // Sacred Lakeside Crimson Torii Gate at z = -88.5
    const tz = -88.5;
    for (const px of [-3.3, 3.3]) {
      vermilionParts.push(prepGeom(new THREE.CylinderGeometry(0.26, 0.32, 7.6, 10), px, 0.2, tz));
      roofParts.push(prepGeom(new THREE.CylinderGeometry(0.38, 0.42, 0.65, 10), px, -3.25, tz)); // dark stone base
    }
    // Nuki lower crossbeam & Kasagi curved upper lintel
    vermilionParts.push(prepGeom(new THREE.BoxGeometry(8.6, 0.34, 0.3), 0, 2.45, tz));
    vermilionParts.push(prepGeom(new THREE.BoxGeometry(9.6, 0.38, 0.48), 0, 3.72, tz));
    roofParts.push(prepGeom(new THREE.BoxGeometry(10.3, 0.26, 0.72), 0, 4.02, tz));
    // Upswept kasagi wing tips
    roofParts.push(prepGeom(new THREE.BoxGeometry(1.4, 0.24, 0.72), -5.5, 4.18, tz, 0, 0, -0.22));
    roofParts.push(prepGeom(new THREE.BoxGeometry(1.4, 0.24, 0.72), 5.5, 4.18, tz, 0, 0, 0.22));
    // Center Plaque (Gakuzuka)
    glowParts.push(prepGeom(new THREE.BoxGeometry(0.75, 1.05, 0.22), 0, 3.05, tz));

    // Twin Lakeside Tea-House Pavilions (Azumaya Pagodas) flanking the valley
    for (const sx of [-19.5, 19.5]) {
      const pz = -87.0;
      roofParts.push(prepGeom(new THREE.BoxGeometry(5.8, 0.42, 5.8), sx, -3.2, pz));
      for (const ox of [-2.1, 2.1]) {
        for (const oz of [-2.1, 2.1]) {
          vermilionParts.push(prepGeom(new THREE.CylinderGeometry(0.16, 0.18, 4.2, 8), sx + ox, -1.0, pz + oz));
        }
      }
      glowParts.push(prepGeom(new THREE.BoxGeometry(3.2, 2.6, 3.2), sx, -1.4, pz));
      // 2-tier sloped kawara roof
      roofParts.push(prepGeom(new THREE.ConeGeometry(4.9, 1.65, 4), sx, 1.75, pz, 0, Math.PI * 0.25, 0));
      roofParts.push(prepGeom(new THREE.ConeGeometry(3.2, 1.35, 4), sx, 3.05, pz, 0, Math.PI * 0.25, 0));
    }

    return {
      vermilion: mergeClean(vermilionParts),
      roof: mergeClean(roofParts),
      glow: mergeClean(glowParts),
    };
  }, []);

  const mats = useMemo(() => {
    const vermilion = new THREE.MeshStandardMaterial({
      color: '#9A222E',
      roughness: 0.46,
      metalness: 0.08,
    });
    const roof = new THREE.MeshStandardMaterial({
      color: '#1E1D28',
      roughness: 0.68,
      metalness: 0.16,
    });
    const glow = new THREE.MeshStandardMaterial({
      map: shojiTex,
      emissiveMap: shojiTex,
      emissive: new THREE.Color('#FFB158'),
      emissiveIntensity: 1.05,
      roughness: 0.6,
    });
    return { vermilion, roof, glow };
  }, [shojiTex]);

  useEffect(() => {
    return () => {
      Object.values(geoms).forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [geoms, mats]);

  return (
    <group>
      <mesh geometry={geoms.vermilion} material={mats.vermilion} />
      <mesh geometry={geoms.roof} material={mats.roof} />
      <mesh geometry={geoms.glow} material={mats.glow} />
    </group>
  );
}

/**
 * 4. GPU-Offloaded Swimming 3D Nishikigoi Koi Fish School beneath Dead Calm Lake (1 draw call, 0 CPU loop).
 */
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
    // GPU S-curve tail & body swim undulation along local Z axis
    float tailFactor = smoothstep(0.15, -0.45, position.z);
    pos.x += sin(uTime * 7.5 + aAnim.x + position.z * 5.0) * 0.1 * tailFactor * aAnim.z;

    float ang = aAnim.x + uTime * aAnim.y;
    float cx = aSwim.x + cos(ang) * aSwim.z;
    float cz = aSwim.y + sin(ang * 2.0) * aSwim.w * 0.5;

    // Velocity tangent for natural forward yaw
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

export function KoiFishSchool3D({
  count = 16,
  alwaysAnimate = false,
}: {
  count?: number;
  alwaysAnimate?: boolean;
}) {
  const { geometry, material } = useMemo(() => {
    const fishGeom = mergeClean([
      // Sleek tapered Koi body (head toward +Z, tail toward -Z)
      prepGeom(new THREE.SphereGeometry(0.13, 10, 8), 0, 0, 0.04, 0, 0, 0, 0.72, 0.65, 2.5),
      // Forked caudal tail fin
      prepGeom(new THREE.BoxGeometry(0.025, 0.18, 0.24), 0, 0, -0.34, 0.15, 0, 0),
      // Pectoral side fins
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

/**
 * 5. Carved 6-Part Stone Garden Lanterns (Ishi-Doro) instanced in 2 draw calls.
 */
export function IshiDoroLanternsInstanced3D() {
  const placements: [number, number, number][] = useMemo(
    () => [
      [-4.2, -3.45, -68.8],
      [4.2, -3.45, -68.8],
      [-4.4, -3.45, -73.0],
      [4.4, -3.45, -73.0],
      [-4.6, -3.45, -77.2],
      [4.6, -3.45, -77.2],
      [-4.8, -3.45, -81.5],
      [4.8, -3.45, -81.5],
      [-5.2, -3.45, -85.5],
      [5.2, -3.45, -85.5],
    ],
    []
  );

  const geoms = useMemo(() => {
    const stone = mergeClean([
      // Kiso base + Sao pillar + Chudai middle platform + Kasa umbrella roof + Hoju jewel finial
      prepGeom(new THREE.CylinderGeometry(0.26, 0.36, 0.48, 6), 0, 0.24, 0),
      prepGeom(new THREE.CylinderGeometry(0.14, 0.18, 1.0, 6), 0, 0.94, 0),
      prepGeom(new THREE.CylinderGeometry(0.28, 0.18, 0.16, 6), 0, 1.5, 0),
      prepGeom(new THREE.ConeGeometry(0.46, 0.3, 6), 0, 2.08, 0),
      prepGeom(new THREE.SphereGeometry(0.08, 8, 6), 0, 2.26, 0),
    ]);
    const core = new THREE.BoxGeometry(0.24, 0.36, 0.24);
    return { stone, core };
  }, []);

  const mats = useMemo(() => {
    const stone = new THREE.MeshStandardMaterial({ color: '#7D8690', roughness: 0.88, metalness: 0.04 });
    const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.1, 1.55, 0.72) });
    return { stone, glow };
  }, []);

  const stoneRef = useMemo(() => ({ current: null as THREE.InstancedMesh | null }), []);
  const coreRef = useMemo(() => ({ current: null as THREE.InstancedMesh | null }), []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    placements.forEach((p, idx) => {
      dummy.position.set(p[0], p[1], p[2]);
      dummy.rotation.set(0, idx * 0.4, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      stoneRef.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(p[0], p[1] + 1.76, p[2]);
      dummy.updateMatrix();
      coreRef.current?.setMatrixAt(idx, dummy.matrix);
    });
    if (stoneRef.current) stoneRef.current.instanceMatrix.needsUpdate = true;
    if (coreRef.current) coreRef.current.instanceMatrix.needsUpdate = true;
  }, [placements, stoneRef, coreRef]);

  useEffect(() => {
    return () => {
      geoms.stone.dispose();
      geoms.core.dispose();
      mats.stone.dispose();
      mats.glow.dispose();
    };
  }, [geoms, mats]);

  return (
    <group>
      <instancedMesh
        ref={(el) => { stoneRef.current = el; }}
        args={[geoms.stone, mats.stone, placements.length]}
      />
      <instancedMesh
        ref={(el) => { coreRef.current = el; }}
        args={[geoms.core, mats.glow, placements.length]}
      />
    </group>
  );
}

/**
 * 6. Floating Emerald Lotus Pads, Multi-Petal 3D Lotus Blossoms, and Shoreline Moss Stones (3 draw calls).
 */
export function LotusAndSteppingStones3D() {
  const padData = useMemo(() => {
    const list: { x: number; z: number; s: number; rot: number; hasFlower: boolean }[] = [];
    for (let i = 0; i < 28; i++) {
      const r1 = Math.abs(Math.sin(i * 19.7 + 0.5) * 43758.5) % 1;
      const r2 = Math.abs(Math.sin(i * 41.3 + 1.7) * 19283.1) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (1.8 + r1 * 8.2);
      const z = -67.5 - r2 * 22.0;
      list.push({ x, z, s: 0.75 + r1 * 0.7, rot: r2 * Math.PI * 2, hasFlower: i % 2 === 0 });
    }
    return list;
  }, []);

  const stoneData = useMemo(() => {
    const list: { x: number; z: number; sx: number; sy: number; sz: number; rot: number }[] = [];
    for (let i = 0; i < 18; i++) {
      const r1 = Math.abs(Math.sin(i * 29.1 + 0.9) * 32917.2) % 1;
      const r2 = Math.abs(Math.sin(i * 59.4 + 2.1) * 18423.7) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      list.push({
        x: side * (3.6 + r1 * 6.5),
        z: -67.0 - r2 * 24.0,
        sx: 0.65 + r1 * 0.85,
        sy: 0.28 + r2 * 0.35,
        sz: 0.55 + r1 * 0.75,
        rot: r2 * Math.PI,
      });
    }
    return list;
  }, []);

  const geoms = useMemo(() => {
    // Slotted notched lily pad disc
    const pad = new THREE.CylinderGeometry(0.48, 0.48, 0.03, 12, 1, false, 0.25, Math.PI * 1.85);
    // Multi-petal lotus blossom crown
    const flowerParts: THREE.BufferGeometry[] = [];
    for (let p = 0; p < 6; p++) {
      const ang = (p / 6) * Math.PI * 2;
      flowerParts.push(
        prepGeom(
          new THREE.ConeGeometry(0.09, 0.22, 5),
          Math.cos(ang) * 0.1,
          0.08,
          Math.sin(ang) * 0.1,
          0.35 * Math.sin(ang),
          ang,
          -0.35 * Math.cos(ang)
        )
      );
    }
    const flower = mergeClean(flowerParts);
    const stone = new THREE.DodecahedronGeometry(0.45, 0);
    return { pad, flower, stone };
  }, []);

  const mats = useMemo(() => {
    const pad = new THREE.MeshStandardMaterial({ color: '#2F6E4E', roughness: 0.7 });
    const flower = new THREE.MeshStandardMaterial({
      color: '#FAD8F2',
      emissive: new THREE.Color('#D8A2E8'),
      emissiveIntensity: 0.35,
      roughness: 0.5,
    });
    const stone = new THREE.MeshStandardMaterial({ color: '#58626B', roughness: 0.9 });
    return { pad, flower, stone };
  }, []);

  const padRef = useMemo(() => ({ current: null as THREE.InstancedMesh | null }), []);
  const flowerRef = useMemo(() => ({ current: null as THREE.InstancedMesh | null }), []);
  const stoneRef = useMemo(() => ({ current: null as THREE.InstancedMesh | null }), []);
  const flowerCount = useMemo(() => padData.filter((d) => d.hasFlower).length, [padData]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    let fIdx = 0;
    padData.forEach((p, idx) => {
      dummy.position.set(p.x, -3.39, p.z);
      dummy.rotation.set(0, p.rot, 0);
      dummy.scale.setScalar(p.s);
      dummy.updateMatrix();
      padRef.current?.setMatrixAt(idx, dummy.matrix);

      if (p.hasFlower) {
        dummy.position.set(p.x, -3.32, p.z);
        dummy.scale.setScalar(p.s * 0.95);
        dummy.updateMatrix();
        flowerRef.current?.setMatrixAt(fIdx++, dummy.matrix);
      }
    });
    stoneData.forEach((s, idx) => {
      dummy.position.set(s.x, -3.38, s.z);
      dummy.rotation.set(0, s.rot, 0);
      dummy.scale.set(s.sx, s.sy, s.sz);
      dummy.updateMatrix();
      stoneRef.current?.setMatrixAt(idx, dummy.matrix);
    });

    if (padRef.current) padRef.current.instanceMatrix.needsUpdate = true;
    if (flowerRef.current) flowerRef.current.instanceMatrix.needsUpdate = true;
    if (stoneRef.current) stoneRef.current.instanceMatrix.needsUpdate = true;
  }, [padData, stoneData, padRef, flowerRef, stoneRef]);

  useEffect(() => {
    return () => {
      geoms.pad.dispose();
      geoms.flower.dispose();
      geoms.stone.dispose();
      mats.pad.dispose();
      mats.flower.dispose();
      mats.stone.dispose();
    };
  }, [geoms, mats]);

  return (
    <group>
      <instancedMesh ref={(el) => { padRef.current = el; }} args={[geoms.pad, mats.pad, padData.length]} />
      <instancedMesh ref={(el) => { flowerRef.current = el; }} args={[geoms.flower, mats.flower, flowerCount]} />
      <instancedMesh ref={(el) => { stoneRef.current = el; }} args={[geoms.stone, mats.stone, stoneData.length]} />
    </group>
  );
}
