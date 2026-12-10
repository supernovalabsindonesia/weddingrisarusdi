'use client';

import { motion } from 'framer-motion';
import { weddingData } from '@/config/weddingData';
import { DualEnsoTitle } from '@/components/ui/DualEnsoTitle';
import { HERO_SCALE_VARIANTS, MOTION_TRANSITIONS } from '@/engine/animation/easingPresets';

export function Act1IntroCard({ ensoPhase }: { ensoPhase: boolean }) {
  return (
    <motion.div
      key={ensoPhase ? 'act1-enso' : 'act1-intro'}
      variants={HERO_SCALE_VARIANTS}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={MOTION_TRANSITIONS.hero}
      className="m-auto flex flex-col items-center text-center px-2"
    >
      {!ensoPhase ? (
        <div className="px-6 py-4 sm:px-8 sm:py-5 rounded-3xl bg-[#090710]/82 border border-[#f5d283]/30 shadow-[0_12px_50px_rgba(0,0,0,0.75)]">
          <p className="font-editorial text-[11px] sm:text-sm uppercase tracking-[0.3em] text-[#d8c2ff] mb-2">
            壱 • Mugenjo Hashira Chronicle
          </p>
          <h2 className="font-display-anime text-[clamp(1.75rem,6vw,3.1rem)] tracking-wider text-gradient-gold drop-shadow-[0_4px_24px_rgba(255,140,50,0.45)]">
            THE WEDDING OF
          </h2>
        </div>
      ) : (
        <DualEnsoTitle
          title={weddingData.coupleCodeTitle}
          subtitle="壱 • The Wedding Of"
          size="lg"
        />
      )}
    </motion.div>
  );
}
