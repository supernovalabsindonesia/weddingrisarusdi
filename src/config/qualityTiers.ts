export type QualityTier = 'HIGH' | 'MEDIUM' | 'LOW';

export interface QualityPreset {
  tier: QualityTier;
  dpr: [number, number];
  bloomEnabled: boolean;
  bloomIntensity: number;
  bloomLuminanceThreshold: number;
  butterflyCount: number;
  castleInstanceCount: number;
  particleCount: number;
  lakeReflectionQuality: 'HIGH' | 'MEDIUM' | 'LOW';
  antialias: boolean;
  portalResolution: number;
}

export const QUALITY_PRESETS: Record<QualityTier, QualityPreset> = {
  HIGH: {
    tier: 'HIGH',
    dpr: [1, 1.75],
    bloomEnabled: true,
    bloomIntensity: 1.15,
    bloomLuminanceThreshold: 0.85,
    butterflyCount: 220,
    castleInstanceCount: 180,
    particleCount: 260,
    lakeReflectionQuality: 'HIGH',
    antialias: true,
    portalResolution: 512,
  },
  MEDIUM: {
    tier: 'MEDIUM',
    dpr: [1, 1.4],
    bloomEnabled: true,
    bloomIntensity: 0.85,
    bloomLuminanceThreshold: 0.9,
    butterflyCount: 120,
    castleInstanceCount: 110,
    particleCount: 140,
    lakeReflectionQuality: 'MEDIUM',
    antialias: true,
    portalResolution: 384,
  },
  LOW: {
    tier: 'LOW',
    dpr: [1, 1],
    bloomEnabled: false,
    bloomIntensity: 0,
    bloomLuminanceThreshold: 1,
    butterflyCount: 50,
    castleInstanceCount: 64,
    particleCount: 60,
    lakeReflectionQuality: 'LOW',
    antialias: false,
    portalResolution: 256,
  },
};

/**
 * Defaults to HIGH Cinema graphics on all capable WebGL2 devices,
 * only dropping to MEDIUM on ultra-low-spec hardware (<=2 cores & <=2GB RAM).
 */
export async function detectDeviceQualityTier(): Promise<QualityTier> {
  if (typeof window === 'undefined') return 'HIGH';

  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;

  if (cores <= 2 && memory <= 2) {
    return 'MEDIUM';
  }

  try {
    const { getGPUTier } = await import('detect-gpu');
    const result = await getGPUTier({
      failIfMajorPerformanceCaveat: false,
    });
    if (result.tier === 0 && cores <= 2 && memory <= 2) {
      return 'LOW';
    }
    return 'HIGH';
  } catch {
    return 'HIGH';
  }
}

export function isWebGL2Supported(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}
