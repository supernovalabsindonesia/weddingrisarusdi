'use client';

import * as THREE from 'three';
import { getSharedTexture } from '@/lib/textureCache';

export type SharedMaterialKey =
  | 'toonGradient4'
  | 'cedarWood'
  | 'pergolaWood'
  | 'barkWood'
  | 'vermilionLacquer'
  | 'bridgeRail'
  | 'kawaraRoof'
  | 'stoneCarved'
  | 'stoneMoss'
  | 'goldFiligree'
  | 'warmLanternCore'
  | 'shojiWarmWindow'
  | 'lotusPad'
  | 'lotusBlossom';

const materialCache = new Map<string, THREE.Material | THREE.DataTexture>();

function buildToonGradient(): THREE.DataTexture {
  const data = new Uint8Array([
    68, 68, 90, 255,
    132, 132, 162, 255,
    205, 205, 224, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

export function getSharedToonGradient(): THREE.DataTexture {
  const existing = materialCache.get('toonGradient4');
  if (existing) return existing as THREE.DataTexture;
  const created = buildToonGradient();
  materialCache.set('toonGradient4', created);
  return created;
}

/**
 * Lazy singleton PBR / Toon / Basic Material cache shared across scenes & portal preview.
 * Prevents duplicate WebGL shader programs & uniform buffer uploads. Callers must NOT dispose cached materials.
 */
export function getSharedMaterial(key: Exclude<SharedMaterialKey, 'toonGradient4'>): THREE.Material {
  const existing = materialCache.get(key);
  if (existing) return existing as THREE.Material;

  let mat: THREE.Material;
  switch (key) {
    case 'cedarWood':
      mat = new THREE.MeshStandardMaterial({
        map: getSharedTexture('darkWood'),
        color: '#4F3024',
        roughness: 0.72,
      });
      break;
    case 'pergolaWood':
      mat = new THREE.MeshStandardMaterial({
        map: getSharedTexture('darkWood'),
        color: '#462A1F',
        roughness: 0.74,
      });
      break;
    case 'barkWood':
      mat = new THREE.MeshStandardMaterial({
        map: getSharedTexture('darkWood'),
        color: '#34221A',
        roughness: 0.86,
      });
      break;
    case 'vermilionLacquer':
      mat = new THREE.MeshStandardMaterial({
        color: '#9A222E',
        roughness: 0.46,
        metalness: 0.08,
      });
      break;
    case 'bridgeRail':
      mat = new THREE.MeshStandardMaterial({
        color: '#6B1D2C',
        roughness: 0.56,
        metalness: 0.12,
      });
      break;
    case 'kawaraRoof':
      mat = new THREE.MeshStandardMaterial({
        color: '#1E1D28',
        roughness: 0.68,
        metalness: 0.16,
      });
      break;
    case 'stoneCarved':
      mat = new THREE.MeshStandardMaterial({
        color: '#7D8690',
        roughness: 0.88,
        metalness: 0.04,
      });
      break;
    case 'stoneMoss':
      mat = new THREE.MeshStandardMaterial({
        color: '#58626B',
        roughness: 0.9,
      });
      break;
    case 'goldFiligree':
      mat = new THREE.MeshStandardMaterial({
        color: '#F5D283',
        emissive: new THREE.Color('#D4A43A'),
        emissiveIntensity: 0.55,
        metalness: 0.8,
        roughness: 0.22,
      });
      break;
    case 'warmLanternCore':
      mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(2.05, 1.5, 0.7),
      });
      break;
    case 'shojiWarmWindow':
      mat = new THREE.MeshStandardMaterial({
        map: getSharedTexture('shojiEmissive'),
        emissiveMap: getSharedTexture('shojiEmissive'),
        emissive: new THREE.Color('#FFB158'),
        emissiveIntensity: 1.05,
        roughness: 0.6,
      });
      break;
    case 'lotusPad':
      mat = new THREE.MeshStandardMaterial({
        color: '#2F6E4E',
        roughness: 0.7,
      });
      break;
    case 'lotusBlossom':
      mat = new THREE.MeshStandardMaterial({
        color: '#FAD8F2',
        emissive: new THREE.Color('#D8A2E8'),
        emissiveIntensity: 0.35,
        roughness: 0.5,
      });
      break;
  }

  materialCache.set(key, mat);
  return mat;
}
