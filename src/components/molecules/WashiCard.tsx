'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';
import { WashiCornerOrnament } from '@/components/atoms/WashiCornerOrnament';
import { CARD_ENTER_VARIANTS, MOTION_TRANSITIONS } from '@/engine/animation/easingPresets';

export type WashiCardPlacement = 'bottom-center' | 'bottom-left-desktop' | 'center';

interface WashiCardProps {
  placement?: WashiCardPlacement;
  withOrnaments?: boolean;
  compactMobile?: boolean;
  className?: string;
  children: ReactNode;
}

const PLACEMENT_CLASSES: Record<WashiCardPlacement, string> = {
  'bottom-center':
    'mt-auto mb-16 sm:mb-20 mx-auto w-full max-w-[min(94vw,26.5rem)] max-h-[min(42dvh,320px)] sm:max-h-[min(48dvh,380px)]',
  'bottom-left-desktop':
    'mt-auto mb-16 sm:mb-20 lg:mb-6 mx-auto lg:mx-0 lg:ml-5 w-full max-w-[min(94vw,26.5rem)] lg:max-w-sm max-h-[min(36dvh,280px)] sm:max-h-[min(40dvh,330px)] lg:max-h-[min(56dvh,450px)]',
  center:
    'm-auto w-full max-w-[min(94vw,26.5rem)] max-h-[min(70dvh,540px)]',
};

export function WashiCard({
  placement = 'bottom-center',
  withOrnaments = true,
  compactMobile = false,
  className,
  children,
}: WashiCardProps) {
  return (
    <motion.div
      variants={CARD_ENTER_VARIANTS}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={MOTION_TRANSITIONS.card}
      className={cn(
        'pointer-events-auto overflow-y-auto overscroll-contain washi-scroll text-center rounded-[1.6rem] bg-[#0d0a1a]/90 backdrop-blur-md border border-[#f5d283]/35 shadow-[0_16px_56px_rgba(0,0,0,0.72)] text-[#f8f5ff]',
        compactMobile ? 'px-3.5 py-3 sm:px-4 sm:py-3.5' : 'px-4 py-3.5 sm:px-5 sm:py-4',
        PLACEMENT_CLASSES[placement],
        className
      )}
    >
      {withOrnaments ? <WashiCornerOrnament>{children}</WashiCornerOrnament> : children}
    </motion.div>
  );
}
