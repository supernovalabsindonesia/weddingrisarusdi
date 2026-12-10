'use client';

import { weddingData } from '@/config/weddingData';
import { WashiCard } from '@/components/molecules/WashiCard';
import { SectionEyebrow } from '@/components/atoms/SectionEyebrow';

export function Act2GreetingsCard() {
  return (
    <WashiCard placement="bottom-center" withOrnaments={false}>
      <SectionEyebrow tone="cyan" className="mb-1">
        弐 • {weddingData.greetings.sectionHeading}
      </SectionEyebrow>
      <p className="font-editorial text-base sm:text-lg font-semibold text-[#f5d283]">
        {weddingData.greetings.openingArabic}
      </p>
      <p className="mt-1.5 font-editorial text-xs sm:text-sm text-[#f8f5ff]/95 leading-relaxed">
        {weddingData.greetings.openingBody}
      </p>
      <blockquote className="mt-2.5 rounded-xl border border-[#d8c2ff]/20 bg-white/[0.04] px-3 py-2 text-[11px] sm:text-xs italic text-[#d8c2ff] leading-relaxed">
        {weddingData.greetings.quranQuote}
        <footer className="mt-1 not-italic font-semibold text-[#f5d283]">
          {weddingData.greetings.quranSource}
        </footer>
      </blockquote>
    </WashiCard>
  );
}
