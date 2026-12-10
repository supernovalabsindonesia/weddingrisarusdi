'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { mergeClean, prepGeom } from '@/lib/geometryMerge';
import { getCachedGeometry } from '@/engine/scene/geometryRegistry';
import { getSharedMaterial } from '@/engine/scene/materialRegistry';

/**
 * Upgraded Realistic 3D Arched Japanese Soribashi Moon Bridge merged into 3 cached draw calls.
 */
export function TaikoMoonBridge3D({
  position = [0, -3.32, -80.0] as [number, number, number],
}) {
  const geoms = useMemo(() => {
    const cedar = getCachedGeometry('taiko-bridge-cedar', () => {
      const cedarParts: THREE.BufferGeometry[] = [];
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

      for (const z of [-1.78, 1.78]) {
        for (let i = 0; i < planks.length - 1; i++) {
          const p = planks[i];
          const next = planks[i + 1];
          const mx = (p.x + next.x) * 0.5;
          const my = (p.y + next.y) * 0.5;
          cedarParts.push(prepGeom(new THREE.BoxGeometry(0.62, 0.22, 0.16), mx, my - 0.14, z, 0, 0, p.rz));
        }
      }
      for (const px of [-2.4, 2.4]) {
        for (const pz of [-1.62, 1.62]) {
          cedarParts.push(prepGeom(new THREE.CylinderGeometry(0.15, 0.18, 1.2, 8), px, -0.38, pz));
        }
      }
      return mergeClean(cedarParts);
    });

    const rail = getCachedGeometry('taiko-bridge-rail', () => {
      const railParts: THREE.BufferGeometry[] = [];
      const count = 15;
      const span = 7.8;
      const planks: { x: number; y: number; rz: number }[] = [];
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1) - 0.5;
        const x = t * span;
        const y = (1 - (t * 2) * (t * 2)) * 0.5;
        const slope = (-4 * t * 0.5) / (span * 0.5);
        planks.push({ x, y, rz: Math.atan(slope) });
      }
      for (const z of [-1.78, 1.78]) {
        for (let i = 0; i < planks.length - 1; i++) {
          const p = planks[i];
          const next = planks[i + 1];
          const mx = (p.x + next.x) * 0.5;
          const my = (p.y + next.y) * 0.5;
          railParts.push(prepGeom(new THREE.BoxGeometry(0.64, 0.09, 0.11), mx, my + 0.74, z, 0, 0, p.rz));
          railParts.push(prepGeom(new THREE.BoxGeometry(0.62, 0.06, 0.08), mx, my + 0.38, z, 0, 0, p.rz));
        }
        for (const px of [-3.6, -1.8, 0, 1.8, 3.6]) {
          const t = px / span;
          const baseY = (1 - (t * 2) * (t * 2)) * 0.5;
          railParts.push(prepGeom(new THREE.BoxGeometry(0.16, 0.9, 0.16), px, baseY + 0.42, z));
        }
      }
      return mergeClean(railParts);
    });

    const gold = getCachedGeometry('taiko-bridge-gold', () => {
      const goldParts: THREE.BufferGeometry[] = [];
      const span = 7.8;
      for (const z of [-1.78, 1.78]) {
        for (const px of [-3.6, -1.8, 0, 1.8, 3.6]) {
          const t = px / span;
          const baseY = (1 - (t * 2) * (t * 2)) * 0.5;
          goldParts.push(prepGeom(new THREE.SphereGeometry(0.1, 10, 8), px, baseY + 0.94, z));
        }
      }
      return mergeClean(goldParts);
    });

    return { cedar, rail, gold };
  }, []);

  const cedarMat = useMemo(() => getSharedMaterial('cedarWood'), []);
  const railMat = useMemo(() => getSharedMaterial('bridgeRail'), []);
  const goldMat = useMemo(() => getSharedMaterial('goldFiligree'), []);

  return (
    <group position={position}>
      <mesh geometry={geoms.cedar} material={cedarMat} />
      <mesh geometry={geoms.rail} material={railMat} />
      <mesh geometry={geoms.gold} material={goldMat} />
    </group>
  );
}
