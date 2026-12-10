'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { mergeClean, prepGeom } from '@/lib/geometryMerge';
import { getCachedGeometry } from '@/engine/scene/geometryRegistry';
import { getSharedMaterial, getSharedToonGradient } from '@/engine/scene/materialRegistry';
import { useInvitationStore } from '@/store/useInvitationStore';

function buildCurvedBladeGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.08, 1.05, 0.14, 2.25);
  shape.lineTo(0.04, 2.44);
  shape.quadraticCurveTo(-0.02, 1.15, -0.055, 0);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.008,
    bevelThickness: 0.008,
  });
  geom.center();
  return prepGeom(geom, 0, 0.56, 0);
}

/**
 * Giyu Tomioka's realistic 3D Nichirin Water Katana with gold habaki, beveled tsuba,
 * diamond tsuka-ito handle wrap, and Water Breathing crescent arc.
 */
export function NichirinWaterKatana3D({
  position = [-2.75, -0.25, 0.85] as [number, number, number],
  rotation = [0.15, 0.35, 0.32] as [number, number, number],
}) {
  const groupRef = useRef<THREE.Group>(null);

  const geoms = useMemo(() => {
    const blade = getCachedGeometry('katana-water-blade', buildCurvedBladeGeometry);
    const spine = getCachedGeometry('katana-water-spine', () =>
      prepGeom(new THREE.BoxGeometry(0.026, 2.22, 0.038), -0.036, 0.56, 0)
    );
    const goldMetal = getCachedGeometry('katana-water-gold', () =>
      mergeClean([
        prepGeom(new THREE.CylinderGeometry(0.056, 0.062, 0.08, 6), 0, -0.58, 0),
        prepGeom(new THREE.CylinderGeometry(0.18, 0.18, 0.042, 6), 0, -0.68, 0),
        prepGeom(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 6), 0, -0.68, 0),
        prepGeom(new THREE.CylinderGeometry(0.052, 0.038, 0.075, 8), 0, -1.46, 0),
      ])
    );
    const hilt = getCachedGeometry('katana-water-hilt', () => {
      const parts: THREE.BufferGeometry[] = [
        prepGeom(new THREE.CylinderGeometry(0.046, 0.052, 0.74, 8), 0, -1.08, 0),
      ];
      for (let i = 0; i < 6; i++) {
        parts.push(
          prepGeom(
            new THREE.TorusGeometry(0.05, 0.011, 5, 8),
            0,
            -0.78 - i * 0.11,
            0,
            Math.PI * 0.5,
            0,
            0
          )
        );
      }
      return mergeClean(parts);
    });
    const slashRing = getCachedGeometry('katana-water-slash', () =>
      new THREE.RingGeometry(1.15, 1.32, 28, 1, -0.65, 1.55)
    );
    return { blade, spine, goldMetal, hilt, slashRing };
  }, []);

  const mats = useMemo(() => {
    const gradientMap = getSharedToonGradient();
    const blade = new THREE.MeshToonMaterial({
      color: '#5EC8FF',
      emissive: new THREE.Color('#1D7AFC'),
      emissiveIntensity: 0.58,
      gradientMap,
    });
    const spine = new THREE.MeshToonMaterial({ color: '#0D213F', gradientMap });
    const hilt = new THREE.MeshToonMaterial({ color: '#152B4D', gradientMap });
    const slashGlow = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.55, 1.5, 2.1),
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    return { blade, spine, gold: getSharedMaterial('goldFiligree'), hilt, slashGlow };
  }, []);

  useEffect(() => {
    return () => {
      mats.blade.dispose();
      mats.spine.dispose();
      mats.hilt.dispose();
      mats.slashGlow.dispose();
    };
  }, [mats]);

  useFrame((state) => {
    if (useInvitationStore.getState().isInsideMeadow || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    groupRef.current.position.y = position[1] + Math.sin(t * 1.5) * 0.09;
    groupRef.current.rotation.y = rotation[1] + Math.sin(t * 0.9) * 0.14;
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={0.95}>
      <mesh geometry={geoms.blade} material={mats.blade} />
      <mesh geometry={geoms.spine} material={mats.spine} />
      <mesh geometry={geoms.goldMetal} material={mats.gold} />
      <mesh geometry={geoms.hilt} material={mats.hilt} />
      <mesh
        position={[0.12, 0.6, -0.04]}
        rotation={[0, 0, -0.2]}
        geometry={geoms.slashRing}
        material={mats.slashGlow}
      />
    </group>
  );
}
