'use client';

import { motion } from 'framer-motion';
import { MOTION_TRANSITIONS } from '@/engine/animation/easingPresets';

export function Act4PortalPill() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={MOTION_TRANSITIONS.pill}
      className="mt-auto mb-16 sm:mb-20 mx-auto text-center"
    >
      <span className="inline-block rounded-full bg-[#090710]/84 border border-[#f5d283]/35 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-[#f5d283]">
        肆 • Menembus Gerbang Shoji...
      </span>
    </motion.div>
  );
}
