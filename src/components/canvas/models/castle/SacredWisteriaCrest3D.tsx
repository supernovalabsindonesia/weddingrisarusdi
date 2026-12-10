'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getCachedGeometry } from '@/engine/scene/geometryRegistry';
import { getSharedMaterial } from '@/engine/scene/materialRegistry';
import { useInvitationStore } from '@/store/useInvitationStore';

/**
 * Rotating 3D Golden Sacred Crest Ring above the Hashira Sanctum Stage.
 */
export function SacredWisteriaCrest3D({
  position = [0, -2.42, 0] as [number, number, number],
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  const outerGeom = useMemo(
    () => getCachedGeometry('sacred-crest-outer', () => new THREE.TorusGeometry(2.55, 0.032, 8, 44)),
    []
  );
  const innerGeom = useMemo(
    () => getCachedGeometry('sacred-crest-inner', () => new THREE.TorusGeometry(1.95, 0.022, 6, 8)),
    []
  );
  const goldMat = useMemo(() => getSharedMaterial('goldFiligree'), []);

  useFrame((_, delta) => {
    if (useInvitationStore.getState().isInsideMeadow) return;
    if (ringRef.current) ringRef.current.rotation.z += delta * 0.22;
    if (innerRef.current) innerRef.current.rotation.z -= delta * 0.3;
  });

  return (
    <group position={position} rotation={[-Math.PI * 0.5, 0, 0]}>
      <mesh ref={ringRef} geometry={outerGeom} material={goldMat} />
      <mesh ref={innerRef} geometry={innerGeom} material={goldMat} />
    </group>
  );
}
