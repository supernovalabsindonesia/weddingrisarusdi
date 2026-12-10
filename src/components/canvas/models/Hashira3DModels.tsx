'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getSharedTexture } from '@/lib/textureCache';
import { mergeClean, prepGeom } from '@/lib/geometryMerge';
import { useInvitationStore } from '@/store/useInvitationStore';

function createToonGradientTexture(): THREE.DataTexture {
  const data = new Uint8Array([
    68, 68, 90, 255,
    132, 132, 162, 255,
    205, 205, 224, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

function createCurvedBladeGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.08, 1.05, 0.14, 2.25);
  shape.lineTo(0.04, 2.44);
  shape.quadraticCurveTo(-0.02, 1.15, -0.055, 0);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.008,
    bevelThickness: 0.008,
  });
  geom.center();
  return geom;
}

/**
 * Giyu Tomioka's realistic 3D Nichirin Water Katana with gold habaki, beveled tsuba,
 * diamond tsuka-ito handle wrap, and Water Breathing crescent arc.
 */
export function NichirinWaterKatana3D({
  position = [-2.75, -0.25, 0.85] as [number, number, number],
  rotation = [0.15, 0.35, 0.32] as [number, number, number],
}) {
  const groupRef = useRef<THREE.Group>(null);
  const gradientMap = useMemo(() => createToonGradientTexture(), []);

  const geoms = useMemo(() => {
    const blade = prepGeom(createCurvedBladeGeometry(), 0, 0.56, 0);
    const spine = prepGeom(new THREE.BoxGeometry(0.026, 2.22, 0.038), -0.036, 0.56, 0);
    const goldMetal = mergeClean([
      // Habaki blade collar
      prepGeom(new THREE.CylinderGeometry(0.056, 0.062, 0.08, 6), 0, -0.58, 0),
      // Double-tiered hexagonal tsuba guard
      prepGeom(new THREE.CylinderGeometry(0.18, 0.18, 0.042, 6), 0, -0.68, 0),
      prepGeom(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 6), 0, -0.68, 0),
      // Kashira pommel cap
      prepGeom(new THREE.CylinderGeometry(0.052, 0.038, 0.075, 8), 0, -1.46, 0),
    ]);
    const hiltParts: THREE.BufferGeometry[] = [
      prepGeom(new THREE.CylinderGeometry(0.046, 0.052, 0.74, 8), 0, -1.08, 0),
    ];
    for (let i = 0; i < 6; i++) {
      hiltParts.push(
        prepGeom(new THREE.TorusGeometry(0.05, 0.011, 5, 8), 0, -0.78 - i * 0.11, 0, Math.PI * 0.5, 0, 0)
      );
    }
    const hilt = mergeClean(hiltParts);
    return { blade, spine, goldMetal, hilt };
  }, []);

  const mats = useMemo(() => {
    const blade = new THREE.MeshToonMaterial({
      color: '#5EC8FF',
      emissive: new THREE.Color('#1D7AFC'),
      emissiveIntensity: 0.58,
      gradientMap,
    });
    const spine = new THREE.MeshToonMaterial({ color: '#0D213F', gradientMap });
    const gold = new THREE.MeshStandardMaterial({
      color: '#F5D283',
      emissive: new THREE.Color('#8A6218'),
      emissiveIntensity: 0.35,
      metalness: 0.8,
      roughness: 0.22,
    });
    const hilt = new THREE.MeshToonMaterial({ color: '#152B4D', gradientMap });
    const slashGlow = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.55, 1.5, 2.1),
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    return { blade, spine, gold, hilt, slashGlow };
  }, [gradientMap]);

  useEffect(() => {
    return () => {
      gradientMap.dispose();
      Object.values(geoms).forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [gradientMap, geoms, mats]);

  useFrame((state) => {
    if (useInvitationStore.getState().isInsideMeadow || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.position.y = position[1] + Math.sin(t * 1.5) * 0.09;
    groupRef.current.rotation.y = rotation[1] + Math.sin(t * 0.9) * 0.14;
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={0.95}>
      <mesh geometry={geoms.blade} material={mats.blade} />
      <mesh geometry={geoms.spine} material={mats.spine} />
      <mesh geometry={geoms.goldMetal} material={mats.gold} />
      <mesh geometry={geoms.hilt} material={mats.hilt} />
      <mesh position={[0.12, 0.6, -0.04]} rotation={[0, 0, -0.2]} material={mats.slashGlow}>
        <ringGeometry args={[1.15, 1.32, 28, 1, -0.65, 1.55]} />
      </mesh>
    </group>
  );
}

/**
 * Shinobu Kocho's realistic 3D Insect Stinger Katana with 4-lobe butterfly tsuba,
 * habaki collar, wrapped lavender tsuka, and stinger barb tip.
 */
export function ShinobuStingerKatana3D({
  position = [2.75, -0.2, 0.85] as [number, number, number],
  rotation = [0.15, -0.35, -0.32] as [number, number, number],
}) {
  const groupRef = useRef<THREE.Group>(null);
  const gradientMap = useMemo(() => createToonGradientTexture(), []);

  const geoms = useMemo(() => {
    const blade = mergeClean([
      prepGeom(new THREE.CylinderGeometry(0.018, 0.024, 1.98, 8), 0, 0.38, 0),
      prepGeom(new THREE.ConeGeometry(0.068, 0.48, 6), 0, 1.52, 0),
    ]);
    const tsubaAndTrim = mergeClean([
      prepGeom(new THREE.CylinderGeometry(0.052, 0.056, 0.08, 6), 0, -0.58, 0),
      // 4-wing butterfly tsuba lobes
      prepGeom(new THREE.CylinderGeometry(0.11, 0.11, 0.036, 8), -0.075, -0.68, 0.055),
      prepGeom(new THREE.CylinderGeometry(0.11, 0.11, 0.036, 8), 0.075, -0.68, 0.055),
      prepGeom(new THREE.CylinderGeometry(0.095, 0.095, 0.036, 8), -0.065, -0.68, -0.055),
      prepGeom(new THREE.CylinderGeometry(0.095, 0.095, 0.036, 8), 0.065, -0.68, -0.055),
      prepGeom(new THREE.CylinderGeometry(0.05, 0.036, 0.07, 8), 0, -1.44, 0),
    ]);
    const hiltParts: THREE.BufferGeometry[] = [
      prepGeom(new THREE.CylinderGeometry(0.044, 0.048, 0.72, 8), 0, -1.06, 0),
    ];
    for (let i = 0; i < 6; i++) {
      hiltParts.push(
        prepGeom(new THREE.TorusGeometry(0.048, 0.01, 5, 8), 0, -0.78 - i * 0.105, 0, Math.PI * 0.5, 0, 0)
      );
    }
    const hilt = mergeClean(hiltParts);
    return { blade, tsubaAndTrim, hilt };
  }, []);

  const mats = useMemo(() => {
    const blade = new THREE.MeshToonMaterial({
      color: '#E9DDFF',
      emissive: new THREE.Color('#9B72CF'),
      emissiveIntensity: 0.58,
      gradientMap,
    });
    const tsuba = new THREE.MeshStandardMaterial({
      color: '#6FE3C1',
      emissive: new THREE.Color('#2B7A68'),
      emissiveIntensity: 0.4,
      metalness: 0.7,
      roughness: 0.25,
    });
    const hilt = new THREE.MeshToonMaterial({ color: '#4A2C7A', gradientMap });
    const petalRing = new THREE.MeshBasicMaterial({
      color: new THREE.Color(1.4, 0.9, 2.0),
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    return { blade, tsuba, hilt, petalRing };
  }, [gradientMap]);

  useEffect(() => {
    return () => {
      gradientMap.dispose();
      Object.values(geoms).forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [gradientMap, geoms, mats]);

  useFrame((state) => {
    if (useInvitationStore.getState().isInsideMeadow || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.position.y = position[1] + Math.sin(t * 1.5 + 1.2) * 0.09;
    groupRef.current.rotation.y = rotation[1] - Math.sin(t * 0.9) * 0.14;
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={0.95}>
      <mesh geometry={geoms.blade} material={mats.blade} />
      <mesh geometry={geoms.tsubaAndTrim} material={mats.tsuba} />
      <mesh geometry={geoms.hilt} material={mats.hilt} />
      <mesh position={[-0.12, 0.65, -0.04]} rotation={[0, 0, Math.PI - 0.5]} material={mats.petalRing}>
        <ringGeometry args={[1.1, 1.25, 28, 1, -0.65, 1.45]} />
      </mesh>
    </group>
  );
}

/**
 * Floating 3D Traditional Japanese Biwa Lute (Mugenjo Nakime motif) in the Infinity Castle atrium.
 */
export function NakimeBiwa3D({
  position = [0, 4.1, -22.5] as [number, number, number],
}) {
  const groupRef = useRef<THREE.Group>(null);
  const woodTex = useMemo(() => getSharedTexture('darkWood'), []);

  const geoms = useMemo(() => {
    const body = mergeClean([
      // Pear-shaped soundbox body
      prepGeom(new THREE.SphereGeometry(0.72, 16, 12), 0, -0.45, 0, 0, 0, 0, 0.92, 1.32, 0.34),
      // Slender tapered neck + angled scroll pegbox
      prepGeom(new THREE.BoxGeometry(0.18, 1.05, 0.14), 0, 0.88, 0),
      prepGeom(new THREE.BoxGeometry(0.2, 0.36, 0.14), 0, 1.52, -0.14, 0.65, 0, 0),
    ]);

    const goldParts: THREE.BufferGeometry[] = [
      // Bridge & Crescent soundholes
      prepGeom(new THREE.BoxGeometry(0.36, 0.07, 0.08), 0, -0.82, 0.25),
      prepGeom(new THREE.BoxGeometry(0.45, 0.36, 0.05), 0.72, -0.32, 0.36, 0.2, 0.15, -0.45), // Bachi plectrum
    ];
    // 4 Strings & 4 Tuning pegs
    for (let i = 0; i < 4; i++) {
      const sx = -0.055 + i * 0.036;
      goldParts.push(prepGeom(new THREE.CylinderGeometry(0.008, 0.008, 2.15, 4), sx, 0.25, 0.27));
      const side = i < 2 ? -1 : 1;
      goldParts.push(
        prepGeom(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 6), side * 0.16, 1.44 + (i % 2) * 0.14, -0.1, 0, 0, Math.PI * 0.5)
      );
    }
    const trimAndStrings = mergeClean(goldParts);
    return { body, trimAndStrings };
  }, []);

  const mats = useMemo(() => {
    const wood = new THREE.MeshStandardMaterial({
      map: woodTex,
      color: '#4B281B',
      roughness: 0.48,
      metalness: 0.18,
    });
    const gold = new THREE.MeshStandardMaterial({
      color: '#F5D283',
      emissive: new THREE.Color('#D4A43A'),
      emissiveIntensity: 0.6,
      metalness: 0.8,
      roughness: 0.22,
    });
    return { wood, gold };
  }, [woodTex]);

  useEffect(() => {
    return () => {
      Object.values(geoms).forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [geoms, mats]);

  useFrame((state) => {
    if (useInvitationStore.getState().isInsideMeadow || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.position.y = position[1] + Math.sin(t * 0.9) * 0.24;
    groupRef.current.rotation.y = Math.sin(t * 0.5) * 0.22;
    groupRef.current.rotation.z = Math.cos(t * 0.7) * 0.06;
  });

  return (
    <group ref={groupRef} position={position} scale={1.1}>
      <mesh geometry={geoms.body} material={mats.wood} />
      <mesh geometry={geoms.trimAndStrings} material={mats.gold} />
    </group>
  );
}

/**
 * Rotating 3D Golden Sacred Crest Ring above the Hashira Sanctum Stage.
 */
export function SacredWisteriaCrest3D({
  position = [0, -2.42, 0] as [number, number, number],
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#F5D283',
        emissive: new THREE.Color('#D4A43A'),
        emissiveIntensity: 0.7,
        metalness: 0.75,
        roughness: 0.25,
      }),
    []
  );

  useEffect(() => {
    return () => goldMat.dispose();
  }, [goldMat]);

  useFrame((_, delta) => {
    if (useInvitationStore.getState().isInsideMeadow) return;
    if (ringRef.current) ringRef.current.rotation.z += delta * 0.22;
    if (innerRef.current) innerRef.current.rotation.z -= delta * 0.3;
  });

  return (
    <group position={position} rotation={[-Math.PI * 0.5, 0, 0]}>
      <mesh ref={ringRef} material={goldMat}>
        <torusGeometry args={[2.55, 0.032, 8, 44]} />
      </mesh>
      <mesh ref={innerRef} material={goldMat}>
        <torusGeometry args={[1.95, 0.022, 6, 8]} />
      </mesh>
    </group>
  );
}

/**
 * Upgraded Realistic 3D Arched Japanese Soribashi Moon Bridge merged into 3 lightweight draw calls
 * (cedar deck & curved arch ribs, vermilion railings & posts, gold giboshi finials).
 */
export function TaikoMoonBridge3D({
  position = [0, -3.32, -80.0] as [number, number, number],
}) {
  const woodTex = useMemo(() => getSharedTexture('darkWood'), []);

  const geoms = useMemo(() => {
    const cedarParts: THREE.BufferGeometry[] = [];
    const railParts: THREE.BufferGeometry[] = [];
    const goldParts: THREE.BufferGeometry[] = [];

    const count = 15;
    const span = 7.8;
    const planks: { x: number; y: number; rz: number }[] = [];

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1) - 0.5;
      const x = t * span;
      const y = (1 - (t * 2) * (t * 2)) * 0.5;
      const slope = (-4 * t * 0.5) / (span * 0.5);
      const rz = Math.atan(slope);
      planks.push({ x, y, rz });
      cedarParts.push(prepGeom(new THREE.BoxGeometry(0.56, 0.14, 3.85), x, y, 0, 0, 0, rz));
    }

    // Dual arched side stringer beams & submerged piers
    for (const z of [-1.78, 1.78]) {
      for (let i = 0; i < planks.length - 1; i++) {
        const p = planks[i];
        const next = planks[i + 1];
        const mx = (p.x + next.x) * 0.5;
        const my = (p.y + next.y) * 0.5;
        cedarParts.push(prepGeom(new THREE.BoxGeometry(0.62, 0.22, 0.16), mx, my - 0.14, z, 0, 0, p.rz));
        railParts.push(prepGeom(new THREE.BoxGeometry(0.64, 0.09, 0.11), mx, my + 0.74, z, 0, 0, p.rz));
        railParts.push(prepGeom(new THREE.BoxGeometry(0.62, 0.06, 0.08), mx, my + 0.38, z, 0, 0, p.rz));
      }
      for (const px of [-3.6, -1.8, 0, 1.8, 3.6]) {
        const t = px / span;
        const baseY = (1 - (t * 2) * (t * 2)) * 0.5;
        railParts.push(prepGeom(new THREE.BoxGeometry(0.16, 0.9, 0.16), px, baseY + 0.42, z));
        goldParts.push(prepGeom(new THREE.SphereGeometry(0.1, 10, 8), px, baseY + 0.94, z));
      }
    }

    for (const px of [-2.4, 2.4]) {
      for (const pz of [-1.62, 1.62]) {
        cedarParts.push(prepGeom(new THREE.CylinderGeometry(0.15, 0.18, 1.2, 8), px, -0.38, pz));
      }
    }

    return {
      cedar: mergeClean(cedarParts),
      rail: mergeClean(railParts),
      gold: mergeClean(goldParts),
    };
  }, []);

  const mats = useMemo(() => {
    const cedar = new THREE.MeshStandardMaterial({
      map: woodTex,
      color: '#4F3024',
      roughness: 0.72,
    });
    const vermilionRail = new THREE.MeshStandardMaterial({
      color: '#6B1D2C',
      roughness: 0.56,
      metalness: 0.12,
    });
    const goldGiboshi = new THREE.MeshStandardMaterial({
      color: '#F5D283',
      emissive: new THREE.Color('#D4A43A'),
      emissiveIntensity: 0.45,
      metalness: 0.8,
      roughness: 0.2,
    });
    return { cedar, vermilionRail, goldGiboshi };
  }, [woodTex]);

  useEffect(() => {
    return () => {
      Object.values(geoms).forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [geoms, mats]);

  return (
    <group position={position}>
      <mesh geometry={geoms.cedar} material={mats.cedar} />
      <mesh geometry={geoms.rail} material={mats.vermilionRail} />
      <mesh geometry={geoms.gold} material={mats.goldGiboshi} />
    </group>
  );
}

/**
 * 3D Conical Japanese Wagasa Parasol (kept exported cleanly).
 */
export function JapaneseWagasaUmbrella3D({
  position = [1.05, -0.25, -47.45] as [number, number, number],
  rotation = [0.22, -0.18, -0.28] as [number, number, number],
}) {
  const groupRef = useRef<THREE.Group>(null);
  const mats = useMemo(() => {
    const canopy = new THREE.MeshStandardMaterial({
      color: '#8E62D4',
      emissive: new THREE.Color('#4A2C7A'),
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      roughness: 0.65,
    });
    const bamboo = new THREE.MeshStandardMaterial({ color: '#3A2319', roughness: 0.75 });
    const cap = new THREE.MeshStandardMaterial({ color: '#F5D283', metalness: 0.7, roughness: 0.25 });
    return { canopy, bamboo, cap };
  }, []);

  useEffect(() => {
    return () => Object.values(mats).forEach((m) => m.dispose());
  }, [mats]);

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      <mesh position={[0, 0.42, 0]} material={mats.canopy}>
        <coneGeometry args={[1.32, 0.44, 20, 1, true]} />
      </mesh>
      <mesh position={[0, 0.66, 0]} material={mats.cap}>
        <cylinderGeometry args={[0.05, 0.11, 0.08, 10]} />
      </mesh>
      <mesh position={[0, -0.45, 0]} material={mats.bamboo}>
        <cylinderGeometry args={[0.028, 0.032, 2.0, 8]} />
      </mesh>
    </group>
  );
}

/**
 * Octagonal Floating 3D Toro Nagashi water lanterns bobbing gently on Dead Calm Mirror Lake.
 */
export function FloatingToroLanterns3D({
  count = 14,
  baseZ = -73.0,
  alwaysAnimate = false,
}: {
  count?: number;
  baseZ?: number;
  alwaysAnimate?: boolean;
}) {
  const frameRef = useRef<THREE.InstancedMesh>(null);
  const coreRef = useRef<THREE.InstancedMesh>(null);

  const geoms = useMemo(() => {
    const frame = mergeClean([
      prepGeom(new THREE.BoxGeometry(0.44, 0.07, 0.44), 0, -0.18, 0),
      prepGeom(new THREE.ConeGeometry(0.32, 0.14, 4), 0, 0.22, 0, 0, Math.PI * 0.25, 0),
    ]);
    const core = new THREE.BoxGeometry(0.25, 0.34, 0.25);
    return { frame, core };
  }, []);

  const mats = useMemo(() => {
    const wood = new THREE.MeshStandardMaterial({ color: '#2B1912', roughness: 0.78 });
    const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.35, 0.68) });
    return { wood, glow };
  }, []);

  const lanterns = useMemo(() => {
    const list: { x: number; z: number; phase: number; scale: number }[] = [];
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const lane = Math.floor(i / 2);
      const x = side * (2.6 + lane * 1.45 + (i % 3) * 0.45);
      const z = baseZ - lane * 2.4 - (i % 2) * 0.85;
      list.push({ x, z, phase: i * 1.1, scale: 0.9 + (i % 3) * 0.18 });
    }
    return list;
  }, [count, baseZ]);

  useEffect(() => {
    return () => {
      geoms.frame.dispose();
      geoms.core.dispose();
      mats.wood.dispose();
      mats.glow.dispose();
    };
  }, [geoms, mats]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (!alwaysAnimate && !useInvitationStore.getState().isInsideMeadow) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < lanterns.length; i++) {
      const l = lanterns[i];
      dummy.position.set(
        l.x + Math.sin(t * 0.4 + l.phase) * 0.18,
        -3.24 + Math.sin(t * 1.4 + l.phase) * 0.04,
        l.z
      );
      dummy.rotation.set(
        Math.sin(t * 1.1 + l.phase) * 0.05,
        t * 0.12 + l.phase,
        Math.cos(t * 1.2 + l.phase) * 0.05
      );
      dummy.scale.setScalar(l.scale);
      dummy.updateMatrix();
      frameRef.current?.setMatrixAt(i, dummy.matrix);
      coreRef.current?.setMatrixAt(i, dummy.matrix);
    }
    if (frameRef.current) frameRef.current.instanceMatrix.needsUpdate = true;
    if (coreRef.current) coreRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={frameRef} args={[geoms.frame, mats.wood, lanterns.length]} />
      <instancedMesh ref={coreRef} args={[geoms.core, mats.glow, lanterns.length]} />
    </group>
  );
}
