'use client';

import type * as THREE from 'three';

const geometryCache = new Map<string, THREE.BufferGeometry>();

/**
 * Lazy singleton BufferGeometry registry.
 * Shared geometries are cached across root & portal preview scenes so each model allocates 1 GPU VBO.
 * Consumers using cached geometries must NOT dispose them on unmount.
 */
export function getCachedGeometry<T extends THREE.BufferGeometry>(
  key: string,
  factory: () => T
): T {
  const existing = geometryCache.get(key);
  if (existing) return existing as T;
  const created = factory();
  geometryCache.set(key, created);
  return created;
}
