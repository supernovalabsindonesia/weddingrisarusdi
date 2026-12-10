'use client';

import { weddingData } from '@/config/weddingData';
import { WashiCard } from '@/components/molecules/WashiCard';
import { SectionEyebrow } from '@/components/atoms/SectionEyebrow';
import { BrideGroomProfile } from '@/components/molecules/BrideGroomProfile';

export function Act5CoupleCard() {
  return (
    <WashiCard placement="bottom-left-desktop">
      <SectionEyebrow className="mb-1.5">
        伍 • Mempelai • {weddingData.greetings.sectionHeading}
      </SectionEyebrow>

      <BrideGroomProfile
        fullName={weddingData.bride.fullName}
        parents={weddingData.bride.parents}
        instagram={weddingData.bride.instagram}
        instagramUrl={weddingData.bride.instagramUrl}
        tone="lavender"
      />

      <div className="my-2 flex flex-col items-center justify-center">
        <div className="flex items-center justify-center gap-3 w-full">
          <span className="h-px w-10 bg-[#f5d283]/45" />
          <span className="font-calligraphy text-2xl sm:text-3xl text-[#f5d283]">
            {weddingData.greetings.coupleConnector}
          </span>
          <span className="h-px w-10 bg-[#f5d283]/45" />
        </div>
        <span className="text-[11px] uppercase tracking-[0.24em] text-[#7ce8ff] font-semibold">
          {weddingData.greetings.coupleForeverTag}
        </span>
      </div>

      <BrideGroomProfile
        fullName={weddingData.groom.fullName}
        parents={weddingData.groom.parents}
        instagram={weddingData.groom.instagram}
        instagramUrl={weddingData.groom.instagramUrl}
        tone="cyan"
      />
    </WashiCard>
  );
}
