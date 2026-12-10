'use client';

import { useEffect } from 'react';
import { useInvitationStore } from '@/store/useInvitationStore';
import { audioManager } from '@/lib/audioManager';
import { ExperienceCanvas } from '@/components/canvas/ExperienceCanvas';
import { CoverGate } from '@/components/ui/CoverGate';
import { CinematicHUD } from '@/components/ui/CinematicHUD';
import { FloatingControlBar } from '@/components/ui/FloatingControlBar';
import { RsvpWishesModal } from '@/components/ui/modals/RsvpWishesModal';
import { DigitalGiftModal } from '@/components/ui/modals/DigitalGiftModal';
import { GalleryStoryModal } from '@/components/ui/modals/GalleryStoryModal';
import { EventDressCodeModal } from '@/components/ui/modals/EventDressCodeModal';

interface InvitationAppProps {
  initialGuestName: string;
  detectedBgmUrl?: string | null;
}

export function InvitationApp({
  initialGuestName,
  detectedBgmUrl = null,
}: InvitationAppProps) {
  const setGuestName = useInvitationStore((s) => s.setGuestName);
  const setCustomBgmUrl = useInvitationStore((s) => s.setCustomBgmUrl);

  useEffect(() => {
    setGuestName(initialGuestName);
  }, [initialGuestName, setGuestName]);

  useEffect(() => {
    setCustomBgmUrl(detectedBgmUrl);
    audioManager.configureCustomBgmUrl(detectedBgmUrl);
  }, [detectedBgmUrl, setCustomBgmUrl]);

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#090710]">
      <ExperienceCanvas />
      <CinematicHUD />
      <FloatingControlBar />
      <CoverGate />
      <RsvpWishesModal />
      <DigitalGiftModal />
      <GalleryStoryModal />
      <EventDressCodeModal />
    </main>
  );
}
