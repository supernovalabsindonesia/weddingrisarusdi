'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { mergeClean, prepGeom } from '@/lib/geometryMerge';
import { getCachedGeometry } from '@/engine/scene/geometryRegistry';
import { getSharedToonGradient } from '@/engine/scene/materialRegistry';
import { useInvitationStore } from '@/store/useInvitationStore';

/**
 * Shinobu Kocho's realistic 3D Insect Stinger Katana with 4-lobe butterfly tsuba,
 * habaki collar, wrapped lavender tsuka, and stinger barb tip.
 */
export function ShinobuStingerKatana3D({
  position = [2.75, -0.2, 0.85] as [number, number, number],
  rotation = [0.15, -0.35, -0.32] as [number, number, number],
}) {
  const groupRef = useRef<THREE.Group>(null);

  const geoms = useMemo(() => {
    const blade = getCachedGeometry('katana-stinger-blade', () =>
      mergeClean([
        prepGeom(new THREE.CylinderGeometry(0.018, 0.024, 1.98, 8), 0, 0.38, 0),
        prepGeom(new THREE.ConeGeometry(0.068, 0.48, 6), 0, 1.52, 0),
      ])
    );
    const tsubaAndTrim = getCachedGeometry('katana-stinger-tsuba', () =>
      mergeClean([
        prepGeom(new THREE.CylinderGeometry(0.052, 0.056, 0.08, 6), 0, -0.58, 0),
        prepGeom(new THREE.CylinderGeometry(0.11, 0.11, 0.036, 8), -0.075, -0.68, 0.055),
        prepGeom(new THREE.CylinderGeometry(0.11, 0.11, 0.036, 8), 0.075, -0.68, 0.055),
        prepGeom(new THREE.CylinderGeometry(0.095, 0.095, 0.036, 8), -0.065, -0.68, -0.055),
        prepGeom(new THREE.CylinderGeometry(0.095, 0.095, 0.036, 8), 0.065, -0.68, -0.055),
        prepGeom(new THREE.CylinderGeometry(0.05, 0.036, 0.07, 8), 0, -1.44, 0),
      ])
    );
    const hilt = getCachedGeometry('katana-stinger-hilt', () => {
      const parts: THREE.BufferGeometry[] = [
        prepGeom(new THREE.CylinderGeometry(0.044, 0.048, 0.72, 8), 0, -1.06, 0),
      ];
      for (let i = 0; i < 6; i++) {
        parts.push(
          prepGeom(
            new THREE.TorusGeometry(0.048, 0.01, 5, 8),
            0,
            -0.78 - i * 0.105,
            0,
            Math.PI * 0.5,
            0,
            0
          )
        );
      }
      return mergeClean(parts);
    });
    const petalRing = getCachedGeometry('katana-stinger-ring', () =>
      new THREE.RingGeometry(1.1, 1.25, 28, 1, -0.65, 1.45)
    );
    return { blade, tsubaAndTrim, hilt, petalRing };
  }, []);

  const mats = useMemo(() => {
    const gradientMap = getSharedToonGradient();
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
  }, []);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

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
      <mesh
        position={[-0.12, 0.65, -0.04]}
        rotation={[0, 0, Math.PI - 0.5]}
        geometry={geoms.petalRing}
        material={mats.petalRing}
      />
    </group>
  );
}
