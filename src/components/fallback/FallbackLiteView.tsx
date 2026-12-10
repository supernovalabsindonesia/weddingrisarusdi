'use client';

import { MapPin, CalendarPlus, MessageSquareHeart, Gift, Images } from 'lucide-react';
import { weddingData } from '@/config/weddingData';
import { useInvitationStore } from '@/store/useInvitationStore';
import { DualEnsoTitle } from '@/components/ui/DualEnsoTitle';
import { CountdownTimer } from '@/components/ui/CountdownTimer';

/**
 * Graceful 2D CSS-Parallax Fallback when WebGL2 is unavailable or context is lost.
 */
export function FallbackLiteView() {
  const setActiveModal = useInvitationStore((s) => s.setActiveModal);

  return (
    <div className="h-[100dvh] w-full overflow-y-auto bg-gradient-to-b from-[#090710] via-[#1b1534] to-[#0f172a] text-white">
      <section className="min-h-[80dvh] flex flex-col items-center justify-center px-5 py-14 text-center relative">
        <p className="font-display-anime text-sm tracking-[0.26em] text-gradient-gold mb-4">
          THE WEDDING OF
        </p>
        <DualEnsoTitle title={weddingData.coupleCodeTitle} subtitle="Selamanya" />
        <p className="mt-6 max-w-md font-editorial text-base text-[#f8f5ff]/90 leading-relaxed">
          {weddingData.greetings.openingArabic}
          <br />
          <span className="text-sm text-[#d8c2ff]/85 mt-2 block">
            {weddingData.greetings.openingBody}
          </span>
        </p>
        <blockquote className="mt-5 max-w-md rounded-2xl border border-[#f5d283]/25 bg-white/5 px-4 py-3 text-xs italic text-[#d8c2ff]">
          {weddingData.greetings.quranQuote}
          <footer className="mt-1 not-italic font-semibold text-[#f5d283]">
            {weddingData.greetings.quranSource}
          </footer>
        </blockquote>
      </section>

      <section className="px-5 py-12 text-center bg-[#0d0a1a] border-t border-[#f5d283]/20">
        <p className="text-xs uppercase tracking-[0.28em] text-[#f5d283] mb-4">
          Mempelai
        </p>
        <h2 className="font-calligraphy text-4xl sm:text-5xl text-[#d8c2ff]">
          {weddingData.bride.fullName}
        </h2>
        <p className="text-xs text-[#f8f5ff]/80 mt-1">{weddingData.bride.parents}</p>
        <div className="my-4 font-editorial text-2xl text-[#f5d283]">
          {weddingData.greetings.coupleConnector} • {weddingData.greetings.coupleForeverTag}
        </div>
        <h2 className="font-calligraphy text-4xl sm:text-5xl text-[#7ce8ff]">
          {weddingData.groom.fullName}
        </h2>
        <p className="text-xs text-[#f8f5ff]/80 mt-1">{weddingData.groom.parents}</p>

        <div className="mt-8 max-w-md mx-auto rounded-3xl bg-[#130f26] border border-[#f5d283]/30 p-6 shadow-md space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#f5d283]">
              {weddingData.akad.title}
            </p>
            <p className="font-editorial text-xl font-bold mt-1">
              {weddingData.akad.dateDisplay}
            </p>
            <p className="text-sm text-[#7ce8ff]">{weddingData.akad.timeDisplay}</p>
            <p className="text-xs text-[#f8f5ff]/80 mt-1">
              {weddingData.akad.venueName} — {weddingData.akad.address}
            </p>
          </div>

          <CountdownTimer targetIso={weddingData.akad.isoStart} theme="dark" />

          <div className="pt-3 border-t border-white/10">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#d8c2ff]">
              {weddingData.resepsi.title}
            </p>
            <p className="font-editorial text-xl font-bold mt-1">
              {weddingData.resepsi.dateDisplay}
            </p>
            <p className="text-sm text-[#7ce8ff]">{weddingData.resepsi.timeDisplay}</p>
            <p className="text-xs text-[#f8f5ff]/80 mt-1">
              {weddingData.resepsi.venueName} — {weddingData.resepsi.address}
            </p>
          </div>

          <div className="pt-3 border-t border-white/10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#f5d283] mb-2">
              {weddingData.dressCode.title}
            </p>
            <p className="text-xs text-[#f8f5ff]/80 mb-3">
              {weddingData.dressCode.description}
            </p>
            <div className="flex items-center justify-center gap-2">
              {weddingData.dressCode.items.map((d) => (
                <span
                  key={d.name}
                  className="rounded-full px-3 py-1 text-[11px] font-semibold border"
                  style={{
                    backgroundColor: d.hex,
                    borderColor: d.borderHex,
                    color: d.textHex,
                  }}
                >
                  {d.name}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <a
              href={weddingData.akad.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1d7afc] text-white px-4 py-2 text-xs font-semibold"
            >
              <MapPin className="w-3.5 h-3.5" />
              Maps Masjid Al-Jabbar
            </a>
            <a
              href="/api/calendar"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4a2c7a] text-white px-4 py-2 text-xs font-semibold"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              Simpan Kalender
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 pb-14">
          <button
            type="button"
            onClick={() => setActiveModal('GALLERY')}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 text-white border border-white/20 px-4 py-2.5 text-xs font-bold cursor-pointer"
          >
            <Images className="w-3.5 h-3.5" /> Galeri
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('RSVP')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#9b72cf] text-white px-4 py-2.5 text-xs font-bold cursor-pointer"
          >
            <MessageSquareHeart className="w-3.5 h-3.5" /> RSVP &amp; Ucapan
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('GIFT')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2c6e58] text-white px-4 py-2.5 text-xs font-bold cursor-pointer"
          >
            <Gift className="w-3.5 h-3.5" /> Tanda Kasih
          </button>
        </div>
      </section>
    </div>
  );
}
