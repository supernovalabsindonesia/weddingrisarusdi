'use client';

import { Gift, MapPin, MessageSquareHeart, Shirt } from 'lucide-react';
import { weddingData } from '@/config/weddingData';
import { useInvitationStore } from '@/store/useInvitationStore';
import { audioManager } from '@/lib/audioManager';
import { WashiCard } from '@/components/molecules/WashiCard';
import { EventScheduleBlock } from '@/components/molecules/EventScheduleBlock';
import { DressCodeGroup } from '@/components/molecules/DressCodeGroup';
import { ActionButton } from '@/components/atoms/ActionButton';

export function Act7ResepsiCard() {
  const setActiveModal = useInvitationStore((s) => s.setActiveModal);

  return (
    <WashiCard placement="bottom-left-desktop" compactMobile>
      <EventScheduleBlock
        eyebrowNumeral="漆"
        title={weddingData.resepsi.title}
        dateDisplay={weddingData.resepsi.dateDisplay}
        timeDisplay={weddingData.resepsi.timeDisplay}
        venueName={weddingData.resepsi.venueName}
        address={weddingData.resepsi.address}
      />

      <DressCodeGroup
        title={weddingData.dressCode.title}
        items={weddingData.dressCode.items}
      />

      <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
        <ActionButton
          variant="primary"
          href={weddingData.resepsi.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>Google Maps</span>
        </ActionButton>
        <ActionButton
          variant="secondary"
          onClick={() => {
            audioManager.playWindChime();
            setActiveModal('EVENT_DETAILS');
          }}
        >
          <Shirt className="w-3.5 h-3.5 text-[#f5d283]" />
          <span>Detail</span>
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
          <span>Amplop</span>
        </ActionButton>
      </div>
    </WashiCard>
  );
}
