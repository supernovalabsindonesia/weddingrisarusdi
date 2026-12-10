'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeClean, prepGeom } from '@/lib/geometryMerge';
import { getCachedGeometry } from '@/engine/scene/geometryRegistry';
import { getSharedMaterial } from '@/engine/scene/materialRegistry';

/**
 * Floating Emerald Lotus Pads, Multi-Petal 3D Lotus Blossoms, and Shoreline Moss Stones (3 cached draw calls).
 */
export function LotusAndSteppingStones3D() {
  const padRef = useRef<THREE.InstancedMesh>(null);
  const flowerRef = useRef<THREE.InstancedMesh>(null);
  const stoneRef = useRef<THREE.InstancedMesh>(null);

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
    const pad = getCachedGeometry(
      'lotus-pad',
      () => new THREE.CylinderGeometry(0.48, 0.48, 0.03, 12, 1, false, 0.25, Math.PI * 1.85)
    );
    const flower = getCachedGeometry('lotus-blossom', () => {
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
      return mergeClean(flowerParts);
    });
    const stone = getCachedGeometry('shore-stone', () => new THREE.DodecahedronGeometry(0.45, 0));
    return { pad, flower, stone };
  }, []);

  const padMat = useMemo(() => getSharedMaterial('lotusPad'), []);
  const flowerMat = useMemo(() => getSharedMaterial('lotusBlossom'), []);
  const stoneMat = useMemo(() => getSharedMaterial('stoneMoss'), []);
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
  }, [padData, stoneData]);

  return (
    <group>
      <instancedMesh ref={padRef} args={[geoms.pad, padMat, padData.length]} />
      <instancedMesh ref={flowerRef} args={[geoms.flower, flowerMat, flowerCount]} />
      <instancedMesh ref={stoneRef} args={[geoms.stone, stoneMat, stoneData.length]} />
    </group>
  );
}
