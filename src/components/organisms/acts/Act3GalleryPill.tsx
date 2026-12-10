'use client';

import { motion } from 'framer-motion';
import { Images } from 'lucide-react';
import { useInvitationStore } from '@/store/useInvitationStore';
import { audioManager } from '@/lib/audioManager';
import { ActionButton } from '@/components/atoms/ActionButton';
import { MOTION_TRANSITIONS } from '@/engine/animation/easingPresets';

export function Act3GalleryPill() {
  const setActiveModal = useInvitationStore((s) => s.setActiveModal);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={MOTION_TRANSITIONS.pill}
      className="mt-auto mb-16 sm:mb-20 mx-auto text-center pointer-events-auto"
    >
      <ActionButton
        variant="ghost"
        onClick={() => {
          audioManager.playWindChime();
          setActiveModal('GALLERY');
        }}
        className="tracking-[0.14em] uppercase px-4 py-2"
      >
        <Images className="w-3.5 h-3.5 text-[#7ce8ff]" />
        <span>参 • Galeri Mugenjo 3D • Buka Semua Foto</span>
      </ActionButton>
    </motion.div>
  );
}
