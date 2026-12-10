'use client';

import { AnimatePresence, MotionConfig } from 'framer-motion';
import { useInvitationStore } from '@/store/useInvitationStore';
import { PortalFlashVeil } from '@/components/molecules/PortalFlashVeil';
import { Act1IntroCard } from '@/components/organisms/acts/Act1IntroCard';
import { Act2GreetingsCard } from '@/components/organisms/acts/Act2GreetingsCard';
import { Act3GalleryPill } from '@/components/organisms/acts/Act3GalleryPill';
import { Act4PortalPill } from '@/components/organisms/acts/Act4PortalPill';
import { Act5CoupleCard } from '@/components/organisms/acts/Act5CoupleCard';
import { Act6AkadCard } from '@/components/organisms/acts/Act6AkadCard';
import { Act7ResepsiCard } from '@/components/organisms/acts/Act7ResepsiCard';
import { Act8FinaleCard } from '@/components/organisms/acts/Act8FinaleCard';

export function CinematicHudOrchestrator() {
  const isGateOpened = useInvitationStore((s) => s.isGateOpened);
  const currentAct = useInvitationStore((s) => s.currentAct);
  const act1EnsoPhase = useInvitationStore(
    (s) => s.currentAct === 1 && s.progress >= 0.065
  );
  const cinemaLetterbox = useInvitationStore((s) => s.cinemaLetterbox);

  if (!isGateOpened) return null;

  return (
    <MotionConfig reducedMotion="user">
      {/* 21:9 Theatrical Cinema Letterbox Bars */}
      <div
        className={`fixed top-0 inset-x-0 z-25 bg-black transition-all duration-500 pointer-events-none ${
          cinemaLetterbox ? 'h-11 sm:h-14 opacity-100' : 'h-0 opacity-0'
        }`}
      />
      <div
        className={`fixed bottom-0 inset-x-0 z-25 bg-black transition-all duration-500 pointer-events-none ${
          cinemaLetterbox ? 'h-11 sm:h-14 opacity-100' : 'h-0 opacity-0'
        }`}
      />

      {/* Dimensional Portal Light-Bloom Veil (GSAP quickSetter driven) */}
      <PortalFlashVeil />

      <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between px-3 sm:px-5 py-12 sm:py-16 overflow-hidden">
        <AnimatePresence>
          {currentAct === 1 && <Act1IntroCard key="act1" ensoPhase={act1EnsoPhase} />}
          {currentAct === 2 && <Act2GreetingsCard key="act2" />}
          {currentAct === 3 && <Act3GalleryPill key="act3" />}
          {currentAct === 4 && <Act4PortalPill key="act4" />}
          {currentAct === 5 && <Act5CoupleCard key="act5" />}
          {currentAct === 6 && <Act6AkadCard key="act6" />}
          {currentAct === 7 && <Act7ResepsiCard key="act7" />}
          {currentAct === 8 && <Act8FinaleCard key="act8" />}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
