'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarPlus,
  Compass,
  Droplets,
  Gift,
  Images,
  MapPin,
  MessageSquareHeart,
  RotateCcw,
  Shirt,
  Sparkles,
} from 'lucide-react';
import { weddingData } from '@/config/weddingData';
import { useInvitationStore } from '@/store/useInvitationStore';
import { DualEnsoTitle } from '@/components/ui/DualEnsoTitle';
import { CountdownTimer } from '@/components/ui/CountdownTimer';
import { audioManager } from '@/lib/audioManager';

function computePortalFlashOpacity(p: number): number {
  const pulse = (center: number, halfWidth: number) => {
    const d = Math.abs(p - center);
    if (d >= halfWidth) return 0;
    const t = 1 - d / halfWidth;
    return t * t * 0.68;
  };
  return Math.max(pulse(0.5, 0.018), pulse(0.905, 0.018));
}

function WashiPlaqueFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute -inset-2 rounded-[1.5rem] border border-[#f5d283]/25" />
      <span className="pointer-events-none absolute -top-2 -left-2 w-3 h-3 border-t-2 border-l-2 border-[#f5d283]/65 rounded-tl-md" />
      <span className="pointer-events-none absolute -top-2 -right-2 w-3 h-3 border-t-2 border-r-2 border-[#f5d283]/65 rounded-tr-md" />
      <span className="pointer-events-none absolute -bottom-2 -left-2 w-3 h-3 border-b-2 border-l-2 border-[#f5d283]/65 rounded-bl-md" />
      <span className="pointer-events-none absolute -bottom-2 -right-2 w-3 h-3 border-b-2 border-r-2 border-[#f5d283]/65 rounded-br-md" />
      {children}
    </div>
  );
}

const primaryBtn =
  'inline-flex items-center gap-1.5 rounded-full bg-[#f5d283] hover:bg-[#ffe3a3] text-[#090710] px-3.5 py-1.5 text-xs font-bold shadow-md transition-colors cursor-pointer';
const secondaryBtn =
  'inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.16] text-[#f8f5ff] border border-[#f5d283]/30 px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer';

export function CinematicHUD() {
  const isGateOpened = useInvitationStore((s) => s.isGateOpened);
  const currentAct = useInvitationStore((s) => s.currentAct);
  const act1EnsoPhase = useInvitationStore(
    (s) => s.currentAct === 1 && s.progress >= 0.065
  );
  const cinemaLetterbox = useInvitationStore((s) => s.cinemaLetterbox);
  const setActiveModal = useInvitationStore((s) => s.setActiveModal);
  const triggerReplay = useInvitationStore((s) => s.triggerReplay);
  const setInteractionMode = useInvitationStore((s) => s.setInteractionMode);
  const showToast = useInvitationStore((s) => s.showToast);

  const flashRef = useRef<HTMLDivElement>(null);

  // Direct DOM opacity update for portal light bloom (zero 60fps React re-renders)
  useEffect(() => {
    const syncFlash = (p: number) => {
      if (!flashRef.current) return;
      const op = computePortalFlashOpacity(p);
      flashRef.current.style.opacity = String(op);
      flashRef.current.style.display = op > 0.01 ? 'block' : 'none';
    };
    syncFlash(useInvitationStore.getState().progress);
    return useInvitationStore.subscribe((state, prev) => {
      if (state.progress !== prev.progress) {
        syncFlash(state.progress);
      }
    });
  }, [isGateOpened]);

  if (!isGateOpened) return null;

  return (
    <>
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

      {/* Dimensional Portal Light-Bloom Veil */}
      <div
        ref={flashRef}
        className="fixed inset-0 z-25 pointer-events-none hidden"
        style={{
          opacity: 0,
          background:
            'radial-gradient(circle at center, rgba(255,252,255,0.95) 0%, rgba(216,194,255,0.85) 55%, rgba(124,232,255,0.6) 100%)',
        }}
      />

      <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between px-3 sm:px-5 py-14 sm:py-16 overflow-hidden">
        <AnimatePresence>
          {/* ACT 1: THE WEDDING OF -> DUAL ENSO */}
          {currentAct === 1 && (
            <motion.div
              key={act1EnsoPhase ? 'act1-enso' : 'act1-intro'}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.03 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="m-auto flex flex-col items-center text-center"
            >
              {!act1EnsoPhase ? (
                <div className="px-7 py-5 rounded-3xl bg-[#090710]/80 border border-[#f5d283]/30 shadow-[0_12px_50px_rgba(0,0,0,0.75)]">
                  <p className="font-editorial text-xs sm:text-sm uppercase tracking-[0.34em] text-[#d8c2ff] mb-2">
                    壱 • Mugenjo Hashira Chronicle
                  </p>
                  <h2 className="font-display-anime text-3xl sm:text-5xl tracking-wider text-gradient-gold drop-shadow-[0_4px_24px_rgba(255,140,50,0.45)]">
                    THE WEDDING OF
                  </h2>
                </div>
              ) : (
                <DualEnsoTitle
                  title={weddingData.coupleCodeTitle}
                  subtitle="壱 • The Wedding Of"
                  size="lg"
                />
              )}
            </motion.div>
          )}

          {/* ACT 2: KAMI YANG BERBAHAGIA & QS. AR-RUM: 21 */}
          {currentAct === 2 && (
            <motion.div
              key="act2"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="mt-auto mb-16 mx-auto w-full max-w-md max-h-[44dvh] overflow-y-auto washi-scroll text-center rounded-3xl bg-[#090710]/86 border border-[#f5d283]/30 px-5 py-4 shadow-[0_12px_48px_rgba(0,0,0,0.78)] pointer-events-auto"
            >
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#7ce8ff] font-semibold mb-1">
                弐 • {weddingData.greetings.sectionHeading}
              </p>
              <p className="font-editorial text-lg font-semibold text-[#f5d283]">
                {weddingData.greetings.openingArabic}
              </p>
              <p className="mt-1.5 font-editorial text-xs sm:text-sm text-[#f8f5ff]/95 leading-relaxed">
                {weddingData.greetings.openingBody}
              </p>
              <blockquote className="mt-2.5 rounded-xl border border-[#d8c2ff]/20 bg-white/[0.04] px-3.5 py-2.5 text-xs italic text-[#d8c2ff] leading-relaxed">
                {weddingData.greetings.quranQuote}
                <footer className="mt-1 not-italic font-semibold text-[#f5d283]">
                  {weddingData.greetings.quranSource}
                </footer>
              </blockquote>
            </motion.div>
          )}

          {/* ACT 3: LONG INFINITY CASTLE 3D GALLERY CORRIDOR */}
          {currentAct === 3 && (
            <motion.div
              key="act3"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-auto mb-16 mx-auto text-center pointer-events-auto"
            >
              <button
                type="button"
                onClick={() => {
                  audioManager.playWindChime();
                  setActiveModal('GALLERY');
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#090710]/84 hover:bg-[#090710]/95 border border-[#f5d283]/35 px-4 py-2 text-xs tracking-[0.16em] uppercase text-[#f5d283] shadow-lg transition-colors cursor-pointer"
              >
                <Images className="w-3.5 h-3.5 text-[#7ce8ff]" />
                <span>参 • Galeri Mugenjo 3D • Buka Semua Foto</span>
              </button>
            </motion.div>
          )}

          {/* ACT 4: SHOJI PORTAL CROSSING */}
          {currentAct === 4 && (
            <motion.div
              key="act4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28 }}
              className="mt-auto mb-16 mx-auto text-center"
            >
              <span className="inline-block rounded-full bg-[#090710]/84 border border-[#f5d283]/35 px-4 py-1.5 text-xs uppercase tracking-[0.22em] text-[#f5d283]">
                肆 • Menembus Gerbang Shoji...
              </span>
            </motion.div>
          )}

          {/* ACT 5: MEMPELAI — DOCKED CLEANLY SO GIYU & SHINOBU STAY VISIBLE ABOVE */}
          {currentAct === 5 && (
            <motion.div
              key="act5"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="mt-auto mb-16 mx-auto md:mx-0 md:ml-4 md:mb-6 w-full max-w-md md:max-w-sm max-h-[40dvh] md:max-h-[54dvh] overflow-y-auto washi-scroll text-center rounded-[1.75rem] bg-[#0d0a1a]/90 border border-[#f5d283]/35 shadow-[0_18px_64px_rgba(0,0,0,0.7)] px-5 py-4 text-[#f8f5ff] pointer-events-auto"
            >
              <WashiPlaqueFrame>
                <p className="text-[11px] uppercase tracking-[0.26em] font-bold text-[#f5d283] mb-1.5">
                  伍 • Mempelai • {weddingData.greetings.sectionHeading}
                </p>

                <div>
                  <h2 className="font-calligraphy text-3xl sm:text-4xl text-[#d8c2ff] leading-tight">
                    {weddingData.bride.fullName}
                  </h2>
                  <p className="text-xs text-[#f8f5ff]/85 mt-0.5">
                    {weddingData.bride.parents}
                  </p>
                  <a
                    href={weddingData.bride.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/[0.07] border border-[#d8c2ff]/35 px-3 py-0.5 text-xs font-semibold text-[#d8c2ff] hover:bg-white/[0.14] transition-colors"
                  >
                    <Sparkles className="w-3 h-3 text-[#d8c2ff]" />
                    <span>{weddingData.bride.instagram}</span>
                  </a>
                </div>

                <div className="my-2 flex flex-col items-center justify-center">
                  <div className="flex items-center justify-center gap-3 w-full">
                    <span className="h-px w-10 bg-[#f5d283]/45" />
                    <span className="font-calligraphy text-2xl sm:text-3xl text-[#f5d283]">
                      {weddingData.greetings.coupleConnector}
                    </span>
                    <span className="h-px w-10 bg-[#f5d283]/45" />
                  </div>
                  <span className="text-[11px] uppercase tracking-[0.26em] text-[#7ce8ff] font-semibold">
                    {weddingData.greetings.coupleForeverTag}
                  </span>
                </div>

                <div>
                  <h2 className="font-calligraphy text-3xl sm:text-4xl text-[#7ce8ff] leading-tight">
                    {weddingData.groom.fullName}
                  </h2>
                  <p className="text-xs text-[#f8f5ff]/85 mt-0.5">
                    {weddingData.groom.parents}
                  </p>
                  <a
                    href={weddingData.groom.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 rounded-full bg-white/[0.07] border border-[#7ce8ff]/35 px-3 py-0.5 text-xs font-semibold text-[#7ce8ff] hover:bg-white/[0.14] transition-colors"
                  >
                    <Droplets className="w-3 h-3 text-[#7ce8ff]" />
                    <span>{weddingData.groom.instagram}</span>
                  </a>
                </div>
              </WashiPlaqueFrame>
            </motion.div>
          )}

          {/* ACT 6: SAVE THE DATE — MENUJU HARI BAHAGIA & AKAD NIKAH */}
          {currentAct === 6 && (
            <motion.div
              key="act6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.4 }}
              className="mt-auto mb-16 mx-auto w-full max-w-md max-h-[50dvh] overflow-y-auto washi-scroll text-center rounded-[1.75rem] bg-[#0d0a1a]/90 border border-[#f5d283]/35 shadow-[0_14px_52px_rgba(0,0,0,0.7)] px-5 py-4 text-[#f8f5ff] pointer-events-auto"
            >
              <WashiPlaqueFrame>
                <p className="font-editorial text-[11px] uppercase tracking-[0.26em] font-bold text-[#f5d283]">
                  陸 • {weddingData.greetings.saveTheDateTitle} •{' '}
                  {weddingData.greetings.saveTheDateSubtitle}
                </p>

                <div className="mt-1.5 flex items-center justify-center gap-3 font-editorial text-[#7ce8ff]">
                  <span className="text-xs sm:text-sm font-semibold uppercase tracking-widest border-y border-[#7ce8ff]/35 py-0.5 px-2">
                    {weddingData.akad.monthShort}
                  </span>
                  <span className="text-3xl sm:text-4xl font-bold leading-none text-white">
                    {weddingData.akad.dayNumber}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold uppercase tracking-widest border-y border-[#7ce8ff]/35 py-0.5 px-2">
                    {weddingData.akad.yearNumber}
                  </span>
                </div>

                <p className="text-xs font-bold uppercase tracking-wider text-[#d8c2ff] mt-1.5">
                  {weddingData.akad.title} • {weddingData.akad.dateDisplay}
                </p>
                <p className="text-xs font-semibold text-[#7ce8ff]">
                  {weddingData.akad.timeDisplay}
                </p>
                <p className="text-xs text-[#d8c2ff]/90 mt-1 leading-relaxed">
                  <strong className="text-white">{weddingData.akad.venueName}</strong>
                  <br />
                  {weddingData.akad.address}
                </p>

                <p className="text-[11px] uppercase tracking-[0.2em] text-[#f5d283] mt-2.5 mb-1.5">
                  {weddingData.greetings.countdownTitle}
                </p>
                <CountdownTimer targetIso={weddingData.akad.isoStart} theme="dark" />

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  <a
                    href={weddingData.akad.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => audioManager.playWindChime()}
                    className={primaryBtn}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Buka Google Maps</span>
                  </a>
                  <a
                    href="/api/calendar"
                    onClick={() => audioManager.playWindChime()}
                    className={secondaryBtn}
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-[#7ce8ff]" />
                    <span>Simpan Kalender</span>
                  </a>
                </div>
              </WashiPlaqueFrame>
            </motion.div>
          )}

          {/* ACT 7: CLOSE-UP GIYU & SHINOBU — AFTER AKAD & DRESS CODE */}
          {currentAct === 7 && (
            <motion.div
              key="act7"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.35 }}
              className="mt-auto mb-16 mx-auto md:mx-0 md:ml-4 md:mb-6 w-full max-w-md md:max-w-sm max-h-[34dvh] md:max-h-[48dvh] overflow-y-auto washi-scroll text-center rounded-[1.75rem] bg-[#0d0a1a]/90 border border-[#f5d283]/35 shadow-[0_14px_52px_rgba(0,0,0,0.72)] px-4 py-3.5 text-[#f8f5ff] pointer-events-auto"
            >
              <WashiPlaqueFrame>
                <p className="font-editorial text-[11px] uppercase tracking-[0.24em] font-bold text-[#f5d283]">
                  漆 • {weddingData.resepsi.title} • {weddingData.resepsi.dateDisplay}
                </p>
                <p className="text-xs font-semibold text-[#7ce8ff] mt-0.5">
                  {weddingData.resepsi.timeDisplay} •{' '}
                  <strong className="text-white">{weddingData.resepsi.venueName}</strong>
                </p>
                <p className="text-xs text-[#d8c2ff]/85 mt-0.5 leading-snug">
                  {weddingData.resepsi.address}
                </p>

                <div className="mt-2 pt-2 border-t border-white/10">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#f5d283] font-bold mb-1.5">
                    {weddingData.dressCode.title}
                  </p>
                  <div className="flex items-center justify-center gap-1.5 flex-wrap">
                    {weddingData.dressCode.items.map((swatch) => (
                      <span
                        key={swatch.name}
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-bold border"
                        style={{
                          backgroundColor: swatch.hex,
                          borderColor: swatch.borderHex,
                          color: swatch.textHex,
                        }}
                      >
                        {swatch.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
                  <a
                    href={weddingData.resepsi.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={primaryBtn}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Google Maps</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playWindChime();
                      setActiveModal('EVENT_DETAILS');
                    }}
                    className={secondaryBtn}
                  >
                    <Shirt className="w-3.5 h-3.5 text-[#f5d283]" />
                    <span>Detail</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playWindChime();
                      setActiveModal('RSVP');
                    }}
                    className={secondaryBtn}
                  >
                    <MessageSquareHeart className="w-3.5 h-3.5 text-[#d8c2ff]" />
                    <span>RSVP</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playWindChime();
                      setActiveModal('GIFT');
                    }}
                    className={secondaryBtn}
                  >
                    <Gift className="w-3.5 h-3.5 text-[#a8e6cf]" />
                    <span>Amplop</span>
                  </button>
                </div>
              </WashiPlaqueFrame>
            </motion.div>
          )}

          {/* ACT 8: GRAND FINALE, CLOSING PRAYER & ALL QUICK MODALS */}
          {currentAct === 8 && (
            <motion.div
              key="act8"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="m-auto flex flex-col items-center text-center pointer-events-auto max-w-md"
            >
              <p className="font-editorial italic text-sm sm:text-base text-[#d8c2ff] mb-1 drop-shadow">
                捌 • {weddingData.greetings.outroCaption}
              </p>
              <DualEnsoTitle
                title={weddingData.coupleCodeTitle}
                subtitle={weddingData.greetings.coupleForeverTag}
                size="md"
              />

              <div className="mt-3 rounded-2xl bg-[#090710]/86 border border-[#f5d283]/30 px-4 py-3 text-xs text-[#f8f5ff]/92 shadow-xl">
                <p className="leading-relaxed">{weddingData.greetings.closingBody}</p>
                <p className="mt-1.5 font-editorial text-sm font-semibold text-[#f5d283]">
                  {weddingData.greetings.closingArabic}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playBiwaPluck();
                    triggerReplay();
                  }}
                  className={primaryBtn}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Putar Ulang</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    audioManager.playWindChime();
                    setInteractionMode('FREE_EXPLORE');
                    showToast('Mode Jelajah 3D Aktif — geser layar sepuasnya!');
                  }}
                  className={secondaryBtn}
                >
                  <Compass className="w-3.5 h-3.5 text-[#7ce8ff]" />
                  <span>Jelajahi 3D</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    audioManager.playWindChime();
                    setActiveModal('GALLERY');
                  }}
                  className={secondaryBtn}
                >
                  <Images className="w-3.5 h-3.5 text-[#d8c2ff]" />
                  <span>Galeri</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    audioManager.playWindChime();
                    setActiveModal('EVENT_DETAILS');
                  }}
                  className={secondaryBtn}
                >
                  <Shirt className="w-3.5 h-3.5 text-[#f5d283]" />
                  <span>Acara</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    audioManager.playWindChime();
                    setActiveModal('RSVP');
                  }}
                  className={secondaryBtn}
                >
                  <MessageSquareHeart className="w-3.5 h-3.5 text-[#d8c2ff]" />
                  <span>RSVP</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    audioManager.playWindChime();
                    setActiveModal('GIFT');
                  }}
                  className={secondaryBtn}
                >
                  <Gift className="w-3.5 h-3.5 text-[#a8e6cf]" />
                  <span>Hadiah</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
