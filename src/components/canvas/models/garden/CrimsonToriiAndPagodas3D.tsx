'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { mergeClean, prepGeom } from '@/lib/geometryMerge';
import { getCachedGeometry } from '@/engine/scene/geometryRegistry';
import { getSharedMaterial } from '@/engine/scene/materialRegistry';

/**
 * Crimson Myojin Torii Gate framing the lake behind Giyu & Shinobu + 2 Azumaya Garden Pagodas (3 cached draw calls).
 */
export function CrimsonToriiAndPagodas3D() {
  const geoms = useMemo(() => {
    const vermilion = getCachedGeometry('torii-pagoda-vermilion', () => {
      const parts: THREE.BufferGeometry[] = [];
      const tz = -88.5;
      for (const px of [-3.3, 3.3]) {
        parts.push(prepGeom(new THREE.CylinderGeometry(0.26, 0.32, 7.6, 10), px, 0.2, tz));
      }
      parts.push(prepGeom(new THREE.BoxGeometry(8.6, 0.34, 0.3), 0, 2.45, tz));
      parts.push(prepGeom(new THREE.BoxGeometry(9.6, 0.38, 0.48), 0, 3.72, tz));

      for (const sx of [-19.5, 19.5]) {
        const pz = -87.0;
        for (const ox of [-2.1, 2.1]) {
          for (const oz of [-2.1, 2.1]) {
            parts.push(prepGeom(new THREE.CylinderGeometry(0.16, 0.18, 4.2, 8), sx + ox, -1.0, pz + oz));
          }
        }
      }
      return mergeClean(parts);
    });

    const roof = getCachedGeometry('torii-pagoda-roof', () => {
      const parts: THREE.BufferGeometry[] = [];
      const tz = -88.5;
      for (const px of [-3.3, 3.3]) {
        parts.push(prepGeom(new THREE.CylinderGeometry(0.38, 0.42, 0.65, 10), px, -3.25, tz));
      }
      parts.push(prepGeom(new THREE.BoxGeometry(10.3, 0.26, 0.72), 0, 4.02, tz));
      parts.push(prepGeom(new THREE.BoxGeometry(1.4, 0.24, 0.72), -5.5, 4.18, tz, 0, 0, -0.22));
      parts.push(prepGeom(new THREE.BoxGeometry(1.4, 0.24, 0.72), 5.5, 4.18, tz, 0, 0, 0.22));

      for (const sx of [-19.5, 19.5]) {
        const pz = -87.0;
        parts.push(prepGeom(new THREE.BoxGeometry(5.8, 0.42, 5.8), sx, -3.2, pz));
        parts.push(prepGeom(new THREE.ConeGeometry(4.9, 1.65, 4), sx, 1.75, pz, 0, Math.PI * 0.25, 0));
        parts.push(prepGeom(new THREE.ConeGeometry(3.2, 1.35, 4), sx, 3.05, pz, 0, Math.PI * 0.25, 0));
      }
      return mergeClean(parts);
    });

    const glow = getCachedGeometry('torii-pagoda-glow', () => {
      const parts: THREE.BufferGeometry[] = [
        prepGeom(new THREE.BoxGeometry(0.75, 1.05, 0.22), 0, 3.05, -88.5),
      ];
      for (const sx of [-19.5, 19.5]) {
        parts.push(prepGeom(new THREE.BoxGeometry(3.2, 2.6, 3.2), sx, -1.4, -87.0));
      }
      return mergeClean(parts);
    });

    return { vermilion, roof, glow };
  }, []);

  const vermilionMat = useMemo(() => getSharedMaterial('vermilionLacquer'), []);
  const roofMat = useMemo(() => getSharedMaterial('kawaraRoof'), []);
  const glowMat = useMemo(() => getSharedMaterial('shojiWarmWindow'), []);

  return (
    <group>
      <mesh geometry={geoms.vermilion} material={vermilionMat} />
      <mesh geometry={geoms.roof} material={roofMat} />
      <mesh geometry={geoms.glow} material={glowMat} />
    </group>
  );
}
