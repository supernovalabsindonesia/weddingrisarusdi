/**
 * Multi-device viewport & WebGL performance helpers across phones, tablets, and desktops.
 */
export function computeResponsiveFov(width: number, height: number): number {
  const aspect = width / Math.max(1, height);
  if (aspect < 0.58) return 56; // Ultra-tall modern smartphones (e.g. 390x844)
  if (aspect < 0.72) return 54; // Compact portrait smartphones (e.g. 375x667)
  if (aspect < 1.0) return 50; // Portrait tablets (e.g. 768x1024)
  if (aspect < 1.45) return 46; // Landscape tablets / square windows
  return 45; // Widescreen desktops
}

export function clampDelta(rawDelta: number): number {
  return Math.min(0.05, Math.max(0.0001, rawDelta));
}
