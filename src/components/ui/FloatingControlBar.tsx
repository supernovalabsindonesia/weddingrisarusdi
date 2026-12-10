'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useInvitationStore } from '@/store/useInvitationStore';
import { TopHudToolbar } from '@/components/molecules/TopHudToolbar';
import { PlayProgressButton } from '@/components/molecules/PlayProgressButton';

export function FloatingControlBar() {
  const isGateOpened = useInvitationStore((s) => s.isGateOpened);
  const toastMessage = useInvitationStore((s) => s.toastMessage);

  if (!isGateOpened) return null;

  return (
    <>
      <TopHudToolbar />

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-40 rounded-full bg-[#090710]/94 text-[#f8f5ff] border border-[#f5d283]/40 px-4 py-2 text-xs font-medium shadow-xl whitespace-nowrap"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Center: ONLY a Single Transparent Circular Play / Pause Button */}
      <PlayProgressButton />
    </>
  );
}
