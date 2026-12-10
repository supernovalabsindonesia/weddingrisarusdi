'use client';

import { motion } from 'framer-motion';
import {
  Compass,
  Gift,
  Images,
  MessageSquareHeart,
  RotateCcw,
  Shirt,
} from 'lucide-react';
import { weddingData } from '@/config/weddingData';
import { useInvitationStore } from '@/store/useInvitationStore';
import { audioManager } from '@/lib/audioManager';
import { DualEnsoTitle } from '@/components/ui/DualEnsoTitle';
import { ActionButton } from '@/components/atoms/ActionButton';
import { HERO_SCALE_VARIANTS, MOTION_TRANSITIONS } from '@/engine/animation/easingPresets';

export function Act8FinaleCard() {
  const setActiveModal = useInvitationStore((s) => s.setActiveModal);
  const triggerReplay = useInvitationStore((s) => s.triggerReplay);
  const setInteractionMode = useInvitationStore((s) => s.setInteractionMode);
  const showToast = useInvitationStore((s) => s.showToast);

  return (
    <motion.div
      key="act8"
      variants={HERO_SCALE_VARIANTS}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={MOTION_TRANSITIONS.hero}
      className="m-auto flex flex-col items-center text-center pointer-events-auto w-full max-w-[min(94vw,27rem)] max-h-[min(74dvh,560px)] overflow-y-auto washi-scroll pb-4"
    >
      <p className="font-editorial italic text-xs sm:text-base text-[#d8c2ff] mb-1 drop-shadow">
        捌 • {weddingData.greetings.outroCaption}
      </p>
      <DualEnsoTitle
        title={weddingData.coupleCodeTitle}
        subtitle={weddingData.greetings.coupleForeverTag}
        size="md"
      />

      <div className="mt-2.5 rounded-2xl bg-[#090710]/88 border border-[#f5d283]/30 px-4 py-3 text-xs text-[#f8f5ff]/92 shadow-xl">
        <p className="leading-relaxed">{weddingData.greetings.closingBody}</p>
        <p className="mt-1.5 font-editorial text-sm font-semibold text-[#f5d283]">
          {weddingData.greetings.closingArabic}
        </p>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        <ActionButton
          variant="primary"
          onClick={() => {
            audioManager.playBiwaPluck();
            triggerReplay();
          }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Putar Ulang</span>
        </ActionButton>

        <ActionButton
          variant="secondary"
          onClick={() => {
            audioManager.playWindChime();
            setInteractionMode('FREE_EXPLORE');
            showToast('Mode Jelajah 3D Aktif — geser layar sepuasnya!');
          }}
        >
          <Compass className="w-3.5 h-3.5 text-[#7ce8ff]" />
          <span>Jelajahi 3D</span>
        </ActionButton>

        <ActionButton
          variant="secondary"
          onClick={() => {
            audioManager.playWindChime();
            setActiveModal('GALLERY');
          }}
        >
          <Images className="w-3.5 h-3.5 text-[#d8c2ff]" />
          <span>Galeri</span>
        </ActionButton>

        <ActionButton
          variant="secondary"
          onClick={() => {
            audioManager.playWindChime();
            setActiveModal('EVENT_DETAILS');
          }}
        >
          <Shirt className="w-3.5 h-3.5 text-[#f5d283]" />
          <span>Acara</span>
        </ActionButton>

        <ActionButton
          variant="secondary"
          onClick={() => {
            audioManager.playWindChime();
            setActiveModal('RSVP');
          }}
        >
          <MessageSquareHeart className="w-3.5 h-3.5 text-[#d8c2ff]" />
          <span>RSVP</span>
        </ActionButton>

        <ActionButton
          variant="secondary"
          onClick={() => {
            audioManager.playWindChime();
            setActiveModal('GIFT');
          }}
        >
          <Gift className="w-3.5 h-3.5 text-[#a8e6cf]" />
          <span>Hadiah</span>
        </ActionButton>
      </div>
    </motion.div>
  );
}
