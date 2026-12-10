'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { weddingData } from '@/config/weddingData';
import { useInvitationStore } from '@/store/useInvitationStore';
import { getSharedTexture } from '@/lib/textureCache';
import { mergeClean, prepGeom } from '@/lib/geometryMerge';

interface AlcovePlacement {
  z: number;
  side: -1 | 1;
  yOffset: number;
}

const ALCOVE_PLACEMENTS: AlcovePlacement[] = [
  { z: -27.0, side: -1, yOffset: 0.18 },
  { z: -33.0, side: 1, yOffset: -0.06 },
  { z: -39.0, side: -1, yOffset: 0.12 },
  { z: -45.0, side: 1, yOffset: -0.1 },
  { z: -51.0, side: -1, yOffset: 0.15 },
  { z: -57.0, side: 1, yOffset: -0.05 },
];

const COLONNADE_ZS = [-23.5, -30.0, -36.0, -42.0, -48.0, -54.0, -60.5];

/**
 * Merged 12-draw-call Infinity Castle 3D Gallery Corridor (down from ~96 draw calls).
 */
export function CastleGalleryCorridor() {
  const groupRef = useRef<THREE.Group>(null);
  const setActiveModal = useInvitationStore((s) => s.setActiveModal);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const photoTextures = useLoader(
    THREE.TextureLoader,
    weddingData.gallery.map((g) => g.src)
  );

  const woodTex = useMemo(() => getSharedTexture('darkWood'), []);
  const woodBumpTex = useMemo(() => getSharedTexture('woodBump'), []);
  const shojiTex = useMemo(() => getSharedTexture('shojiEmissive'), []);

  useEffect(() => {
    photoTextures.forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
    });
  }, [photoTextures]);

  const mergedGeoms = useMemo(() => {
    const woodParts: THREE.BufferGeometry[] = [];
    const roofParts: THREE.BufferGeometry[] = [];
    const goldParts: THREE.BufferGeometry[] = [];
    const shojiParts: THREE.BufferGeometry[] = [];
    const sconceParts: THREE.BufferGeometry[] = [];

    // Colonnade posts & overhead/under floor beams
    for (const z of COLONNADE_ZS) {
      woodParts.push(prepGeom(new THREE.BoxGeometry(0.36, 9.4, 0.36), -5.75, 0, z));
      woodParts.push(prepGeom(new THREE.BoxGeometry(0.36, 9.4, 0.36), 5.75, 0, z));
      woodParts.push(prepGeom(new THREE.BoxGeometry(12.2, 0.34, 0.42), 0, 4.45, z));
      woodParts.push(prepGeom(new THREE.BoxGeometry(12.2, 0.34, 0.42), 0, -4.25, z));
    }
    woodParts.push(prepGeom(new THREE.BoxGeometry(0.9, 0.24, 39.0), -5.2, -3.75, -42.0));
    woodParts.push(prepGeom(new THREE.BoxGeometry(0.9, 0.24, 39.0), 5.2, -3.75, -42.0));

    // 6 Angled Mugenjo Window Alcoves
    for (const a of ALCOVE_PLACEMENTS) {
      const ax = a.side * 3.95;
      const ay = a.yOffset;
      const az = a.z;
      const ry = a.side === -1 ? 0.38 : -0.38;

      const bake = (g: THREE.BufferGeometry, lx: number, ly: number, lz: number, rx = 0) => {
        prepGeom(g, lx, ly, lz, rx, 0, 0);
        g.rotateY(ry);
        g.translate(ax, ay, az);
        return g;
      };

      roofParts.push(bake(new THREE.BoxGeometry(3.72, 0.16, 0.92), 0, 1.38, 0.08, 0.16));
      woodParts.push(bake(new THREE.BoxGeometry(3.26, 0.14, 0.46), 0, 1.5, 0));
      woodParts.push(bake(new THREE.BoxGeometry(3.45, 2.38, 0.16), 0, 0, -0.14));
      woodParts.push(bake(new THREE.BoxGeometry(3.65, 0.16, 0.62), 0, -1.24, 0.14));

      shojiParts.push(bake(new THREE.BoxGeometry(0.42, 2.02, 0.08), -1.44, 0, -0.02));
      shojiParts.push(bake(new THREE.BoxGeometry(0.42, 2.02, 0.08), 1.44, 0, -0.02));

      goldParts.push(bake(new THREE.BoxGeometry(2.52, 1.76, 0.06), 0, 0, 0.01));

      // Hanging Andon sconce cage + glowing core
      const sx = a.side * -1.48;
      woodParts.push(bake(new THREE.BoxGeometry(0.26, 0.05, 0.26), sx, -0.6, 0.24));
      woodParts.push(bake(new THREE.BoxGeometry(0.26, 0.05, 0.26), sx, -1.04, 0.24));
      sconceParts.push(bake(new THREE.BoxGeometry(0.18, 0.38, 0.18), sx, -0.82, 0.24));
    }

    return {
      wood: mergeClean(woodParts),
      roof: mergeClean(roofParts),
      gold: mergeClean(goldParts),
      shoji: mergeClean(shojiParts),
      sconce: mergeClean(sconceParts),
    };
  }, []);

  const materials = useMemo(() => {
    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      bumpMap: woodBumpTex,
      bumpScale: 0.04,
      color: new THREE.Color('#341F17'),
      roughness: 0.72,
      metalness: 0.1,
    });
    const roofMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      color: new THREE.Color('#211B2E'),
      roughness: 0.62,
      metalness: 0.18,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#F5D283'),
      emissive: new THREE.Color('#8C6220'),
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.7,
    });
    const shojiWingMat = new THREE.MeshStandardMaterial({
      map: shojiTex,
      emissiveMap: shojiTex,
      emissive: new THREE.Color('#FF9F45'),
      emissiveIntensity: 1.35,
      roughness: 0.65,
    });
    const sconceGlowMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(2.2, 1.32, 0.55),
    });

    const photoMats = photoTextures.map(
      (tex) => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
    );

    return { woodMat, roofMat, goldMat, shojiWingMat, sconceGlowMat, photoMats };
  }, [woodTex, woodBumpTex, shojiTex, photoTextures]);

  useEffect(() => {
    return () => {
      Object.values(mergedGeoms).forEach((g) => g.dispose());
      materials.woodMat.dispose();
      materials.roofMat.dispose();
      materials.goldMat.dispose();
      materials.shojiWingMat.dispose();
      materials.sconceGlowMat.dispose();
      materials.photoMats.forEach((m) => m.dispose());
    };
  }, [mergedGeoms, materials]);

  useEffect(() => {
    document.body.style.cursor = hoveredIdx !== null ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredIdx]);

  useFrame((state) => {
    const insideMeadow = useInvitationStore.getState().isInsideMeadow;
    if (groupRef.current) {
      groupRef.current.visible = !insideMeadow;
    }
    if (insideMeadow) return;

    const t = state.clock.elapsedTime;
    materials.shojiWingMat.emissiveIntensity = 1.28 + Math.sin(t * 2.0) * 0.12;
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={mergedGeoms.wood} material={materials.woodMat} />
      <mesh geometry={mergedGeoms.roof} material={materials.roofMat} />
      <mesh geometry={mergedGeoms.gold} material={materials.goldMat} />
      <mesh geometry={mergedGeoms.shoji} material={materials.shojiWingMat} />
      <mesh geometry={mergedGeoms.sconce} material={materials.sconceGlowMat} />

      {/* 6 Interactive High-Resolution Gallery Photo Planes */}
      {ALCOVE_PLACEMENTS.map((alcove, idx) => {
        const photoMat = materials.photoMats[idx % materials.photoMats.length];
        const isHovered = hoveredIdx === idx;

        return (
          <group
            key={`photo-${idx}`}
            position={[alcove.side * 3.95, alcove.yOffset, alcove.z]}
            rotation={[0, alcove.side === -1 ? 0.38 : -0.38, 0]}
            scale={isHovered ? 1.03 : 1}
          >
            <mesh
              position={[0, 0, 0.06]}
              material={photoMat}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredIdx(idx);
              }}
              onPointerOut={() => setHoveredIdx(null)}
              onClick={(e) => {
                e.stopPropagation();
                setActiveModal('GALLERY');
              }}
            >
              <planeGeometry args={[2.38, 1.62]} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
