'use client';

import { CalendarPlus, MapPin } from 'lucide-react';
import { weddingData } from '@/config/weddingData';
import { audioManager } from '@/lib/audioManager';
import { CountdownTimer } from '@/components/ui/CountdownTimer';
import { WashiCard } from '@/components/molecules/WashiCard';
import { SectionEyebrow } from '@/components/atoms/SectionEyebrow';
import { ActionButton } from '@/components/atoms/ActionButton';

export function Act6AkadCard() {
  return (
    <WashiCard placement="bottom-left-desktop">
      <SectionEyebrow>
        陸 • {weddingData.greetings.saveTheDateTitle} •{' '}
        {weddingData.greetings.saveTheDateSubtitle}
      </SectionEyebrow>

      <div className="mt-1.5 flex items-center justify-center gap-3 font-editorial text-[#7ce8ff]">
        <span className="text-xs sm:text-sm font-semibold uppercase tracking-widest border-y border-[#7ce8ff]/35 py-0.5 px-2">
          {weddingData.akad.monthShort}
        </span>
        <span className="text-2xl sm:text-4xl font-bold leading-none text-white">
          {weddingData.akad.dayNumber}
        </span>
        <span className="text-xs sm:text-sm font-semibold uppercase tracking-widest border-y border-[#7ce8ff]/35 py-0.5 px-2">
          {weddingData.akad.yearNumber}
        </span>
      </div>

      <p className="text-xs font-bold uppercase tracking-wider text-[#d8c2ff] mt-1">
        {weddingData.akad.title} • {weddingData.akad.dateDisplay}
      </p>
      <p className="text-xs font-semibold text-[#7ce8ff]">
        {weddingData.akad.timeDisplay}
      </p>
      <p className="text-[11px] sm:text-xs text-[#d8c2ff]/90 mt-1 leading-snug">
        <strong className="text-white">{weddingData.akad.venueName}</strong>
        <br />
        {weddingData.akad.address}
      </p>

      <p className="text-[11px] uppercase tracking-[0.2em] text-[#f5d283] mt-2 mb-1">
        {weddingData.greetings.countdownTitle}
      </p>
      <CountdownTimer targetIso={weddingData.akad.isoStart} theme="dark" />

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <ActionButton
          variant="primary"
          href={weddingData.akad.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => audioManager.playWindChime()}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>Buka Google Maps</span>
        </ActionButton>
        <ActionButton
          variant="secondary"
          href="/api/calendar"
          onClick={() => audioManager.playWindChime()}
        >
          <CalendarPlus className="w-3.5 h-3.5 text-[#7ce8ff]" />
          <span>Simpan Kalender</span>
        </ActionButton>
      </div>
    </WashiCard>
  );
}
