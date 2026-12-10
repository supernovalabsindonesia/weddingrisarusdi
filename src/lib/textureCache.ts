'use client';

import type * as THREE from 'three';
import {
  createBokehGlowTexture,
  createButterflyWingTexture,
  createDarkWoodTexture,
  createMeadowFlowersTexture,
  createShojiEmissiveTexture,
  createTatamiTexture,
  createUkiyoeWaterTexture,
  createWisteriaPetalTexture,
  createWisteriaVineTexture,
  createWoodBumpTexture,
} from '@/lib/proceduralTextures';

export type SharedTextureKey =
  | 'shojiEmissive'
  | 'tatami'
  | 'darkWood'
  | 'woodBump'
  | 'ukiyoeWater'
  | 'butterflyWing'
  | 'wisteriaVine'
  | 'meadowFlowers'
  | 'wisteriaPetal'
  | 'bokehGlow';

const FACTORIES: Record<SharedTextureKey, () => THREE.CanvasTexture> = {
  shojiEmissive: createShojiEmissiveTexture,
  tatami: createTatamiTexture,
  darkWood: createDarkWoodTexture,
  woodBump: createWoodBumpTexture,
  ukiyoeWater: createUkiyoeWaterTexture,
  butterflyWing: createButterflyWingTexture,
  wisteriaVine: createWisteriaVineTexture,
  meadowFlowers: createMeadowFlowersTexture,
  wisteriaPetal: createWisteriaPetalTexture,
  bokehGlow: createBokehGlowTexture,
};

const cache = new Map<SharedTextureKey, THREE.CanvasTexture>();

/**
 * Returns a lazy singleton CanvasTexture shared across all 3D scenes & models.
 * Callers must NOT call .dispose() on returned textures so shared instances persist cleanly.
 */
export function getSharedTexture(key: SharedTextureKey): THREE.CanvasTexture {
  const existing = cache.get(key);
  if (existing) return existing;
  const tex = FACTORIES[key]();
  cache.set(key, tex);
  return tex;
}
