'use client';

import { CalendarPlus, MapPin, Shirt } from 'lucide-react';
import { weddingData } from '@/config/weddingData';
import { useInvitationStore } from '@/store/useInvitationStore';
import { CountdownTimer } from '@/components/ui/CountdownTimer';
import { audioManager } from '@/lib/audioManager';
import { WashiModalShell } from './WashiModalShell';

export function EventDressCodeModal() {
  const activeModal = useInvitationStore((s) => s.activeModal);
  const setActiveModal = useInvitationStore((s) => s.setActiveModal);

  const isOpen = activeModal === 'EVENT_DETAILS';

  return (
    <WashiModalShell
      isOpen={isOpen}
      onClose={() => setActiveModal('NONE')}
      title={weddingData.greetings.saveTheDateTitle}
      subtitle={weddingData.greetings.saveTheDateSubtitle}
    >
      <div className="space-y-4">
        <p className="text-xs sm:text-sm text-[#1b1a26]/85 leading-relaxed text-center">
          {weddingData.greetings.saveTheDateBody}
        </p>

        {/* QS. Ar-Rum: 21 */}
        <blockquote className="rounded-2xl border border-[#4a2c7a]/20 bg-white/85 p-3.5 text-center shadow-sm">
          <p className="font-editorial italic text-xs sm:text-sm text-[#1b1a26] leading-relaxed">
            {weddingData.greetings.quranQuote}
          </p>
          <footer className="mt-1.5 text-[11px] font-bold text-[#4a2c7a]">
            {weddingData.greetings.quranSource}
          </footer>
        </blockquote>

        {/* Menuju Hari Bahagia */}
        <div className="rounded-2xl border border-[#4a2c7a]/15 bg-white/90 p-3.5 text-center">
          <p className="text-[11px] uppercase tracking-[0.22em] font-bold text-[#4a2c7a] mb-2">
            {weddingData.greetings.countdownTitle}
          </p>
          <CountdownTimer targetIso={weddingData.akad.isoStart} theme="light" />
        </div>

        {/* Akad Nikah */}
        <div className="rounded-2xl border border-[#1d7afc]/25 bg-white/90 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#0f294a]">
            {weddingData.akad.title}
          </p>
          <p className="font-editorial text-lg font-bold text-[#1b1a26] mt-0.5">
            {weddingData.akad.dateDisplay}
          </p>
          <p className="text-xs font-semibold text-[#1d7afc]">
            {weddingData.akad.timeDisplay}
          </p>
          <p className="text-xs font-bold text-[#1b1a26] mt-1.5">
            {weddingData.akad.venueName}
          </p>
          <p className="text-xs text-[#1b1a26]/75 mt-0.5 leading-snug">
            {weddingData.akad.address}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={weddingData.akad.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => audioManager.playWindChime()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0f294a] text-white px-3.5 py-1.5 text-xs font-semibold"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Buka di Google Maps</span>
            </a>
            <a
              href="/api/calendar"
              onClick={() => audioManager.playWindChime()}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4a2c7a] text-white px-3.5 py-1.5 text-xs font-semibold"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>Simpan Kalender</span>
            </a>
          </div>
        </div>

        {/* After Akad */}
        <div className="rounded-2xl border border-[#9b72cf]/25 bg-white/90 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#4a2c7a]">
            {weddingData.resepsi.title}
          </p>
          <p className="font-editorial text-lg font-bold text-[#1b1a26] mt-0.5">
            {weddingData.resepsi.dateDisplay}
          </p>
          <p className="text-xs font-semibold text-[#9b72cf]">
            {weddingData.resepsi.timeDisplay}
          </p>
          <p className="text-xs font-bold text-[#1b1a26] mt-1.5">
            {weddingData.resepsi.venueName}
          </p>
          <p className="text-xs text-[#1b1a26]/75 mt-0.5 leading-snug">
            {weddingData.resepsi.address}
          </p>
          <a
            href={weddingData.resepsi.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => audioManager.playWindChime()}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#4a2c7a] text-white px-3.5 py-1.5 text-xs font-semibold"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Buka di Google Maps</span>
          </a>
        </div>

        {/* Dress Code */}
        <div className="rounded-2xl border border-[#4a2c7a]/15 bg-white/90 p-4 shadow-sm text-center">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#4a2c7a]">
            <Shirt className="w-3.5 h-3.5" />
            <span>{weddingData.dressCode.title}</span>
          </p>
          <p className="text-xs text-[#1b1a26]/80 mt-1.5 leading-relaxed">
            {weddingData.dressCode.description}
          </p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {weddingData.dressCode.items.map((swatch) => (
              <div
                key={swatch.name}
                className="rounded-xl p-2.5 border text-center shadow-xs"
                style={{
                  backgroundColor: swatch.hex,
                  borderColor: swatch.borderHex,
                  color: swatch.textHex,
                }}
              >
                <span className="text-[11px] font-bold block">{swatch.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </WashiModalShell>
  );
}
