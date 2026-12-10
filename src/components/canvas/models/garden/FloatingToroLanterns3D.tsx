'use client';

import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { mergeClean, prepGeom } from '@/lib/geometryMerge';
import { getCachedGeometry } from '@/engine/scene/geometryRegistry';
import { getSharedMaterial } from '@/engine/scene/materialRegistry';
import { useInvitationStore } from '@/store/useInvitationStore';

/**
 * Octagonal Floating 3D Toro Nagashi water lanterns bobbing gently on Dead Calm Mirror Lake.
 */
export function FloatingToroLanterns3D({
  count = 14,
  baseZ = -73.0,
  alwaysAnimate = false,
}: {
  count?: number;
  baseZ?: number;
  alwaysAnimate?: boolean;
}) {
  const frameRef = useRef<THREE.InstancedMesh>(null);
  const coreRef = useRef<THREE.InstancedMesh>(null);

  const geoms = useMemo(() => {
    const frame = getCachedGeometry('toro-lantern-frame', () =>
      mergeClean([
        prepGeom(new THREE.BoxGeometry(0.44, 0.07, 0.44), 0, -0.18, 0),
        prepGeom(new THREE.ConeGeometry(0.32, 0.14, 4), 0, 0.22, 0, 0, Math.PI * 0.25, 0),
      ])
    );
    const core = getCachedGeometry('toro-lantern-core', () => new THREE.BoxGeometry(0.25, 0.34, 0.25));
    return { frame, core };
  }, []);

  const frameMat = useMemo(() => getSharedMaterial('barkWood'), []);
  const glowMat = useMemo(() => getSharedMaterial('warmLanternCore'), []);

  const lanterns = useMemo(() => {
    const list: { x: number; z: number; phase: number; scale: number }[] = [];
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const lane = Math.floor(i / 2);
      const x = side * (2.6 + lane * 1.45 + (i % 3) * 0.45);
      const z = baseZ - lane * 2.4 - (i % 2) * 0.85;
      list.push({ x, z, phase: i * 1.1, scale: 0.9 + (i % 3) * 0.18 });
    }
    return list;
  }, [count, baseZ]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    if (!alwaysAnimate && !useInvitationStore.getState().isInsideMeadow) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < lanterns.length; i++) {
      const l = lanterns[i];
      dummy.position.set(
        l.x + Math.sin(t * 0.4 + l.phase) * 0.18,
        -3.24 + Math.sin(t * 1.4 + l.phase) * 0.04,
        l.z
      );
      dummy.rotation.set(
        Math.sin(t * 1.1 + l.phase) * 0.05,
        t * 0.12 + l.phase,
        Math.cos(t * 1.2 + l.phase) * 0.05
      );
      dummy.scale.setScalar(l.scale);
      dummy.updateMatrix();
      frameRef.current?.setMatrixAt(i, dummy.matrix);
      coreRef.current?.setMatrixAt(i, dummy.matrix);
    }
    if (frameRef.current) frameRef.current.instanceMatrix.needsUpdate = true;
    if (coreRef.current) coreRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={frameRef} args={[geoms.frame, frameMat, lanterns.length]} />
      <instancedMesh ref={coreRef} args={[geoms.core, glowMat, lanterns.length]} />
    </group>
  );
}
