'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

/**
 * 3D Conical Japanese Wagasa Parasol.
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
