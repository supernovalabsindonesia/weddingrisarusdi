'use client';

import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { QUALITY_PRESETS } from '@/config/qualityTiers';
import { useInvitationStore } from '@/store/useInvitationStore';

export function PostProcessingStack() {
  const qualityTier = useInvitationStore((s) => s.qualityTier);
  const isInsideMeadow = useInvitationStore((s) => s.isInsideMeadow);
  const preset = QUALITY_PRESETS[qualityTier];

  if (!preset.bloomEnabled) {
    return null;
  }

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        luminanceThreshold={preset.bloomLuminanceThreshold}
        luminanceSmoothing={0.25}
        intensity={isInsideMeadow ? preset.bloomIntensity * 0.45 : preset.bloomIntensity}
      />
      <Vignette eskil={false} offset={0.28} darkness={isInsideMeadow ? 0.2 : 0.45} />
    </EffectComposer>
  );
}
