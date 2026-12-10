'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mergeClean, prepGeom } from '@/lib/geometryMerge';
import { getCachedGeometry } from '@/engine/scene/geometryRegistry';
import { getSharedMaterial } from '@/engine/scene/materialRegistry';

const LANTERN_PLACEMENTS: [number, number, number][] = [
  [-4.2, -3.45, -68.8],
  [4.2, -3.45, -68.8],
  [-4.4, -3.45, -73.0],
  [4.4, -3.45, -73.0],
  [-4.6, -3.45, -77.2],
  [4.6, -3.45, -77.2],
  [-4.8, -3.45, -81.5],
  [4.8, -3.45, -81.5],
  [-5.2, -3.45, -85.5],
  [5.2, -3.45, -85.5],
];

/**
 * Carved 6-Part Stone Garden Lanterns (Ishi-Doro) instanced in 2 cached draw calls.
 */
export function IshiDoroLanternsInstanced3D() {
  const stoneRef = useRef<THREE.InstancedMesh>(null);
  const coreRef = useRef<THREE.InstancedMesh>(null);

  const stoneGeom = useMemo(
    () =>
      getCachedGeometry('ishi-doro-stone', () =>
        mergeClean([
          prepGeom(new THREE.CylinderGeometry(0.26, 0.36, 0.48, 6), 0, 0.24, 0),
          prepGeom(new THREE.CylinderGeometry(0.14, 0.18, 1.0, 6), 0, 0.94, 0),
          prepGeom(new THREE.CylinderGeometry(0.28, 0.18, 0.16, 6), 0, 1.5, 0),
          prepGeom(new THREE.ConeGeometry(0.46, 0.3, 6), 0, 2.08, 0),
          prepGeom(new THREE.SphereGeometry(0.08, 8, 6), 0, 2.26, 0),
        ])
      ),
    []
  );
  const coreGeom = useMemo(
    () => getCachedGeometry('ishi-doro-core', () => new THREE.BoxGeometry(0.24, 0.36, 0.24)),
    []
  );

  const stoneMat = useMemo(() => getSharedMaterial('stoneCarved'), []);
  const glowMat = useMemo(() => getSharedMaterial('warmLanternCore'), []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    LANTERN_PLACEMENTS.forEach((p, idx) => {
      dummy.position.set(p[0], p[1], p[2]);
      dummy.rotation.set(0, idx * 0.4, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      stoneRef.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(p[0], p[1] + 1.76, p[2]);
      dummy.updateMatrix();
      coreRef.current?.setMatrixAt(idx, dummy.matrix);
    });
    if (stoneRef.current) stoneRef.current.instanceMatrix.needsUpdate = true;
    if (coreRef.current) coreRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      <instancedMesh ref={stoneRef} args={[stoneGeom, stoneMat, LANTERN_PLACEMENTS.length]} />
      <instancedMesh ref={coreRef} args={[coreGeom, glowMat, LANTERN_PLACEMENTS.length]} />
    </group>
  );
}
