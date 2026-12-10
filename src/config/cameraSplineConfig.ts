import * as THREE from 'three';

export type ActNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface ActRange {
  act: ActNumber;
  label: string;
  start: number;
  end: number;
  jumpTarget: number;
}

export const ACT_RANGES: ActRange[] = [
  { act: 1, label: 'Mugenjo', start: 0.0, end: 0.12, jumpTarget: 0.07 },
  { act: 2, label: 'Hashira', start: 0.12, end: 0.24, jumpTarget: 0.18 },
  { act: 3, label: 'Galeri 3D', start: 0.24, end: 0.45, jumpTarget: 0.34 },
  { act: 4, label: 'Portal', start: 0.45, end: 0.52, jumpTarget: 0.485 },
  { act: 5, label: 'Mempelai', start: 0.52, end: 0.64, jumpTarget: 0.58 },
  { act: 6, label: 'Akad', start: 0.64, end: 0.76, jumpTarget: 0.7 },
  { act: 7, label: 'Resepsi', start: 0.76, end: 0.88, jumpTarget: 0.82 },
  { act: 8, label: 'Finale', start: 0.88, end: 1.0, jumpTarget: 0.975 },
];

export const PORTAL_POSITION: [number, number, number] = [0, -0.2, -66.0];
export const PORTAL_ENTRY_PROGRESS = 0.5;
export const PORTAL_EXIT_PROGRESS = 0.905;

interface CameraKeyframe {
  t: number;
  pos: [number, number, number];
  lookAt: [number, number, number];
  roll: number; // radians
  fovBoost: number; // degrees added to base FOV
}

// Calibrated 140m dual-world spline:
// - Castle space: z in [16 .. -118], Sanctum couple at [0, -0.2, -16.0],
//   3D Castle Window Gallery Corridor z in [-27 .. -57] (x = ±3.95),
//   Shoji Portal at [0, -0.2, -66.0].
// - Meadow space: z in [-66 .. -165], Couple on Taiko Bridge at [0, -0.72, -94.0],
//   Panoramic Mt. Fuji cylinder at radius 76 centered at [0, 7, -96].
// - Portal alignment invariant: at t = 0.50 and t = 0.905 camera sits at [0, -0.2, -64.5]
//   looking straight through [0, -0.2, -110.0] with zero roll and zero parallax offset.
const KEYFRAMES: CameraKeyframe[] = [
  // Act 1: Infinite Mugenjo Arrival
  { t: 0.0, pos: [0.6, 5.0, 14.0], lookAt: [0, 0.7, -16.0], roll: 0.12, fovBoost: 4 },
  { t: 0.06, pos: [-0.35, 1.9, 3.0], lookAt: [0, 0.15, -16.0], roll: 0.05, fovBoost: 2 },
  { t: 0.12, pos: [0.0, 0.45, -4.5], lookAt: [0, -0.1, -16.0], roll: 0.0, fovBoost: 0 },

  // Act 2: Dual Hashira Sanctum (Giyu x Shinobu, completely unobstructed)
  { t: 0.18, pos: [0.18, 0.15, -8.8], lookAt: [0, -0.12, -16.0], roll: -0.015, fovBoost: -2 },
  { t: 0.24, pos: [0.35, -0.02, -11.4], lookAt: [0, -0.15, -19.5], roll: 0.0, fovBoost: -1 },

  // Act 3: Long Infinity Castle 3D Gallery Corridor (gliding past 6 Castle Window Photo Alcoves)
  { t: 0.27, pos: [1.15, -0.08, -19.5], lookAt: [-1.6, -0.05, -28.0], roll: 0.01, fovBoost: 1 },
  { t: 0.31, pos: [-0.85, 0.02, -25.8], lookAt: [-2.4, 0.05, -33.0], roll: -0.015, fovBoost: 1 },
  { t: 0.35, pos: [0.85, 0.04, -33.8], lookAt: [2.4, 0.02, -41.0], roll: 0.015, fovBoost: 1 },
  { t: 0.39, pos: [-0.75, -0.02, -42.5], lookAt: [-2.2, 0.0, -50.0], roll: -0.012, fovBoost: 2 },
  { t: 0.43, pos: [0.65, -0.08, -51.5], lookAt: [1.6, -0.1, -58.5], roll: 0.01, fovBoost: 2 },
  { t: 0.45, pos: [0.22, -0.15, -56.8], lookAt: [0, -0.18, -66.0], roll: 0.0, fovBoost: 2 },

  // Act 4: Shoji Portal Opening & Dive
  { t: 0.478, pos: [0.05, -0.2, -61.0], lookAt: [0, -0.2, -88.0], roll: 0.0, fovBoost: 4 },
  { t: 0.5, pos: [0.0, -0.2, -64.5], lookAt: [0, -0.2, -110.0], roll: 0.0, fovBoost: 6 },
  { t: 0.52, pos: [0.0, 0.3, -67.8], lookAt: [0, 0.0, -90.0], roll: 0.0, fovBoost: 1 },

  // Act 5: Couple stands only ~10m beyond the gate (couple at z = -80)
  { t: 0.58, pos: [0.0, 0.5, -70.0], lookAt: [0, -0.3, -82.0], roll: 0.0, fovBoost: 0 },
  { t: 0.64, pos: [-0.1, 0.2, -72.4], lookAt: [0, -0.45, -80.0], roll: 0.0, fovBoost: 0 },

  // Act 6: Walking Along Wisteria Pergola & Flower Path -> Akad Nikah
  { t: 0.7, pos: [0.0, -0.2, -73.2], lookAt: [0, -0.45, -80.0], roll: 0.0, fovBoost: -1 },
  { t: 0.76, pos: [0.06, -0.3, -74.2], lookAt: [0, -0.44, -80.0], roll: 0.0, fovBoost: -1 },

  // Act 7: Intimate Close-Up Right in Front of Giyu & Shinobu with clean headroom (held through 0.865)
  { t: 0.81, pos: [0.0, -0.35, -74.6], lookAt: [0, -0.42, -80.0], roll: 0.0, fovBoost: -1 },
  { t: 0.865, pos: [-0.05, -0.34, -74.4], lookAt: [0, -0.42, -80.0], roll: 0.0, fovBoost: -1 },

  // Act 8: Reverse Pullback -> Shoji Portal back to Moonlit Infinity Castle -> Grand Finale
  { t: 0.885, pos: [0.0, -0.22, -70.0], lookAt: [0, -0.2, -95.0], roll: 0.0, fovBoost: 1 },
  { t: 0.905, pos: [0.0, -0.2, -64.5], lookAt: [0, -0.2, -110.0], roll: 0.0, fovBoost: 5 },
  { t: 0.94, pos: [-0.25, 0.05, -36.0], lookAt: [0, -0.15, -60.0], roll: 0.0, fovBoost: 2 },
  { t: 0.97, pos: [0.0, 0.65, -7.5], lookAt: [0, -0.1, -16.0], roll: 0.0, fovBoost: 1 },
  { t: 1.0, pos: [0.0, 2.8, 12.0], lookAt: [0, 0.3, -16.0], roll: 0.0, fovBoost: 4 },
];

const posCurve = new THREE.CatmullRomCurve3(
  KEYFRAMES.map((k) => new THREE.Vector3(...k.pos)),
  false,
  'catmullrom',
  0.45
);

const lookCurve = new THREE.CatmullRomCurve3(
  KEYFRAMES.map((k) => new THREE.Vector3(...k.lookAt)),
  false,
  'catmullrom',
  0.45
);

function progressToSplineU(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const n = KEYFRAMES.length;
  for (let i = 0; i < n - 1; i++) {
    const k0 = KEYFRAMES[i];
    const k1 = KEYFRAMES[i + 1];
    if (clamped >= k0.t && clamped <= k1.t) {
      const local = (clamped - k0.t) / Math.max(1e-6, k1.t - k0.t);
      return (i + local) / (n - 1);
    }
  }
  return 1;
}

function lerpScalarKeyframes(
  t: number,
  getter: (k: CameraKeyframe) => number
): number {
  const clamped = Math.max(0, Math.min(1, t));
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    const k0 = KEYFRAMES[i];
    const k1 = KEYFRAMES[i + 1];
    if (clamped >= k0.t && clamped <= k1.t) {
      const alpha = (clamped - k0.t) / Math.max(1e-6, k1.t - k0.t);
      const smooth = alpha * alpha * (3 - 2 * alpha);
      return getter(k0) + (getter(k1) - getter(k0)) * smooth;
    }
  }
  return getter(KEYFRAMES[KEYFRAMES.length - 1]);
}

const _posOut = new THREE.Vector3();
const _lookOut = new THREE.Vector3();

export function sampleCameraTrack(t: number): {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  roll: number;
  fovBoost: number;
} {
  const u = progressToSplineU(t);
  posCurve.getPoint(u, _posOut);
  lookCurve.getPoint(u, _lookOut);
  return {
    position: _posOut,
    lookAt: _lookOut,
    roll: lerpScalarKeyframes(t, (k) => k.roll),
    fovBoost: lerpScalarKeyframes(t, (k) => k.fovBoost),
  };
}

export function getActForProgress(t: number): ActNumber {
  const clamped = Math.max(0, Math.min(1, t));
  for (const range of ACT_RANGES) {
    if (clamped < range.end) return range.act;
  }
  return 8;
}

export function isProgressInsideMeadow(t: number): boolean {
  return t >= PORTAL_ENTRY_PROGRESS && t < PORTAL_EXIT_PROGRESS;
}

// Smoothly attenuates touch/gyro parallax to 0 near portal crossings so the camera
// passes squarely through the shoji frame without clipping.
export function getParallaxEnvelope(t: number): number {
  const gate1 = smoothWindow(t, 0.44, 0.535);
  const gate2 = smoothWindow(t, 0.88, 0.935);
  return Math.max(0, 1 - Math.max(gate1, gate2));
}

function smoothWindow(x: number, start: number, end: number): number {
  if (x <= start || x >= end) return 0;
  const mid = (start + end) * 0.5;
  const half = (end - start) * 0.5;
  const d = Math.abs(x - mid) / half;
  const s = 1 - d * d * (3 - 2 * d);
  return Math.max(0, Math.min(1, s * 1.35));
}

// Smart dwell curve (~72 seconds total auto-cinematic runtime):
// Glides deliberately down the 3D Gallery Corridor and slows on reading / close-up acts.
export function getAutoCinematicSpeed(t: number): number {
  const base = 1 / 72; // ~72s full tour
  if (t >= 0.45 && t <= 0.52) return base * 1.55; // Portal dive
  if (t >= 0.88 && t <= 0.935) return base * 1.7; // Reverse portal
  if (t >= 0.14 && t <= 0.22) return base * 0.72; // Dwell Salam Pembuka
  if (t >= 0.26 && t <= 0.44) return base * 0.82; // Cruise 3D Gallery windows
  if (t >= 0.54 && t <= 0.62) return base * 0.75; // Dwell Profil Mempelai
  if (t >= 0.66 && t <= 0.74) return base * 0.7; // Dwell Info Akad
  if (t >= 0.78 && t <= 0.86) return base * 0.68; // Dwell Close-Up Couple
  return base;
}
