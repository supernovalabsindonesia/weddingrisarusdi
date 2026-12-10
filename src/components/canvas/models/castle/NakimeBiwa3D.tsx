'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { mergeClean, prepGeom } from '@/lib/geometryMerge';
import { getCachedGeometry } from '@/engine/scene/geometryRegistry';
import { getSharedMaterial } from '@/engine/scene/materialRegistry';
import { useInvitationStore } from '@/store/useInvitationStore';

/**
 * Floating 3D Traditional Japanese Biwa Lute (Mugenjo Nakime motif) in the Infinity Castle atrium.
 */
export function NakimeBiwa3D({
  position = [0, 4.1, -22.5] as [number, number, number],
}) {
  const groupRef = useRef<THREE.Group>(null);

  const geoms = useMemo(() => {
    const body = getCachedGeometry('nakime-biwa-body', () =>
      mergeClean([
        prepGeom(new THREE.SphereGeometry(0.72, 16, 12), 0, -0.45, 0, 0, 0, 0, 0.92, 1.32, 0.34),
        prepGeom(new THREE.BoxGeometry(0.18, 1.05, 0.14), 0, 0.88, 0),
        prepGeom(new THREE.BoxGeometry(0.2, 0.36, 0.14), 0, 1.52, -0.14, 0.65, 0, 0),
      ])
    );

    const trimAndStrings = getCachedGeometry('nakime-biwa-trim', () => {
      const goldParts: THREE.BufferGeometry[] = [
        prepGeom(new THREE.BoxGeometry(0.36, 0.07, 0.08), 0, -0.82, 0.25),
        prepGeom(new THREE.BoxGeometry(0.45, 0.36, 0.05), 0.72, -0.32, 0.36, 0.2, 0.15, -0.45),
      ];
      for (let i = 0; i < 4; i++) {
        const sx = -0.055 + i * 0.036;
        goldParts.push(prepGeom(new THREE.CylinderGeometry(0.008, 0.008, 2.15, 4), sx, 0.25, 0.27));
        const side = i < 2 ? -1 : 1;
        goldParts.push(
          prepGeom(
            new THREE.CylinderGeometry(0.022, 0.022, 0.24, 6),
            side * 0.16,
            1.44 + (i % 2) * 0.14,
            -0.1,
            0,
            0,
            Math.PI * 0.5
          )
        );
      }
      return mergeClean(goldParts);
    });

    return { body, trimAndStrings };
  }, []);

  const woodMat = useMemo(() => getSharedMaterial('cedarWood'), []);
  const goldMat = useMemo(() => getSharedMaterial('goldFiligree'), []);

  useFrame((state) => {
    if (useInvitationStore.getState().isInsideMeadow || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.position.y = position[1] + Math.sin(t * 0.9) * 0.24;
    groupRef.current.rotation.y = Math.sin(t * 0.5) * 0.22;
    groupRef.current.rotation.z = Math.cos(t * 0.7) * 0.06;
  });

  return (
    <group ref={groupRef} position={position} scale={1.1}>
      <mesh geometry={geoms.body} material={woodMat} />
      <mesh geometry={geoms.trimAndStrings} material={goldMat} />
    </group>
  );
}
