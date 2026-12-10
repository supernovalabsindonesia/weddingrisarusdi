'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { mergeClean, prepGeom } from '@/lib/geometryMerge';
import { getCachedGeometry } from '@/engine/scene/geometryRegistry';
import { getSharedMaterial } from '@/engine/scene/materialRegistry';

/**
 * Merged 5-Arch Beveled Wisteria Pergola Trellis across z = -67.5..-84.5 (1 cached draw call).
 */
export function GardenWisteriaPergolaMerged3D() {
  const geometry = useMemo(
    () =>
      getCachedGeometry('garden-wisteria-pergola', () => {
        const parts: THREE.BufferGeometry[] = [];
        const archZs = [-67.5, -71.8, -76.1, -80.4, -84.6];
        for (const pz of archZs) {
          parts.push(prepGeom(new THREE.BoxGeometry(27.0, 0.24, 0.28), 0, 5.5, pz));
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
      }),
    []
  );

  const material = useMemo(() => getSharedMaterial('pergolaWood'), []);

  return <mesh geometry={geometry} material={material} />;
}
