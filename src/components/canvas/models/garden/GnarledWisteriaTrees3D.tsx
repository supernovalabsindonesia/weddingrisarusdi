'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { mergeClean, prepGeom } from '@/lib/geometryMerge';
import { getCachedGeometry } from '@/engine/scene/geometryRegistry';
import { getSharedMaterial } from '@/engine/scene/materialRegistry';

/**
 * Sculpted Multi-Branch Gnarled Japanese Wisteria Trees (1 cached merged draw call).
 */
export function GnarledWisteriaTrees3D() {
  const geometry = useMemo(
    () =>
      getCachedGeometry('garden-gnarled-wisteria-trees', () => {
        const parts: THREE.BufferGeometry[] = [];
        const placements: { x: number; z: number; yaw: number; s: number }[] = [
          { x: -7.2, z: -69.5, yaw: 0.4, s: 1.0 },
          { x: 7.2, z: -69.5, yaw: -0.4, s: 1.0 },
          { x: -11.2, z: -74.5, yaw: 0.7, s: 1.15 },
          { x: 11.2, z: -74.5, yaw: -0.7, s: 1.15 },
          { x: -8.6, z: -79.2, yaw: 0.25, s: 1.05 },
          { x: 8.6, z: -79.2, yaw: -0.25, s: 1.05 },
          { x: -14.5, z: -84.0, yaw: 0.55, s: 1.2 },
          { x: 14.5, z: -84.0, yaw: -0.55, s: 1.2 },
        ];

        for (const tp of placements) {
          const inward = tp.x < 0 ? 1 : -1;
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
      }),
    []
  );

  const material = useMemo(() => getSharedMaterial('barkWood'), []);

  return <mesh geometry={geometry} material={material} />;
}
