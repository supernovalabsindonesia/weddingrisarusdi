'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { weddingData } from '@/config/weddingData';
import { useInvitationStore } from '@/store/useInvitationStore';
import { audioManager } from '@/lib/audioManager';

const DOOR_EMBERS = [
  { top: '18%', left: '22%', delay: 0, dur: 4.2, color: '#FFD280' },
  { top: '34%', left: '72%', delay: 0.7, dur: 3.8, color: '#7CE8FF' },
  { top: '62%', left: '16%', delay: 1.4, dur: 4.6, color: '#FF9B3D' },
  { top: '76%', left: '78%', delay: 0.4, dur: 4.0, color: '#D8C2FF' },
  { top: '48%', left: '84%', delay: 1.9, dur: 3.6, color: '#A8E6CF' },
  { top: '82%', left: '30%', delay: 1.1, dur: 4.4, color: '#7CE8FF' },
];

export function CoverGate() {
  const isGateOpened = useInvitationStore((s) => s.isGateOpened);
  const loadProgress = useInvitationStore((s) => s.loadProgress);
  const guestName = useInvitationStore((s) => s.guestName);
  const openGate = useInvitationStore((s) => s.openGate);

  const [isOpening, setIsOpening] = useState(false);

  const handleOpenInvitation = () => {
    if (isOpening) return;
    setIsOpening(true);
    audioManager.configureCustomBgmUrl(useInvitationStore.getState().customBgmUrl);
    audioManager.playBiwaPluck();
    audioManager.startBgm();

    setTimeout(() => {
      openGate();
    }, 980);
  };

  return (
    <AnimatePresence>
      {!isGateOpened && (
        <motion.div
          key="cover-gate"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5, ease: 'easeOut' } }}
          className="fixed inset-0 z-50 h-[100dvh] w-full overflow-hidden flex items-center justify-center bg-[#090710]"
        >
          {/* Left Sliding Shoji Door — Giyu Tomioka Motif */}
          <motion.div
            initial={{ x: 0 }}
            animate={isOpening ? { x: '-102%' } : { x: 0 }}
            transition={{ duration: 0.98, ease: [0.65, 0, 0.35, 1] }}
            className="absolute inset-y-0 left-0 w-1/2 border-r-4 border-[#1c120e] overflow-hidden shadow-[inset_-24px_0_48px_rgba(9,7,16,0.82)]"
            style={{
              background:
                'linear-gradient(135deg, #0b0814 0%, #161124 45%, #0f294a 100%)',
            }}
          >
            <div className="absolute inset-0 shoji-lattice-pattern opacity-70" />
            <div className="absolute inset-y-0 left-0 w-10 sm:w-16 flex flex-col opacity-80">
              <div className="h-1/2 bg-[#6b1d2c] border-r border-[#d4a43a]/50" />
              <div className="h-1/2 giyu-kikko-pattern border-r border-[#d4a43a]/50" />
            </div>
            {/* Vertical Japanese Calligraphy Accent */}
            <div
              className="hidden sm:flex absolute left-20 top-10 text-[11px] tracking-[0.45em] text-[#f5d283]/45 font-editorial select-none"
              style={{ writingMode: 'vertical-rl' }}
            >
              無限城・水柱 冨岡義勇
            </div>
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 88% 50%, rgba(255, 140, 50, 0.28) 0%, rgba(29, 122, 252, 0.16) 42%, transparent 72%)',
              }}
            />
          </motion.div>

          {/* Right Sliding Shoji Door — Shinobu Kocho Motif */}
          <motion.div
            initial={{ x: 0 }}
            animate={isOpening ? { x: '102%' } : { x: 0 }}
            transition={{ duration: 0.98, ease: [0.65, 0, 0.35, 1] }}
            className="absolute inset-y-0 right-0 w-1/2 border-l-4 border-[#1c120e] overflow-hidden shadow-[inset_24px_0_48px_rgba(9,7,16,0.82)]"
            style={{
              background:
                'linear-gradient(225deg, #0b0814 0%, #211638 48%, #4a2c7a 100%)',
            }}
          >
            <div className="absolute inset-0 shoji-lattice-pattern opacity-70" />
            <div
              className="absolute inset-y-0 right-0 w-10 sm:w-16 opacity-85 border-l border-[#d8c2ff]/40"
              style={{
                background:
                  'linear-gradient(180deg, rgba(248,245,255,0.22) 0%, rgba(216,194,255,0.36) 55%, rgba(168,230,207,0.34) 100%)',
              }}
            />
            <div
              className="hidden sm:flex absolute right-20 bottom-10 text-[11px] tracking-[0.45em] text-[#d8c2ff]/45 font-editorial select-none"
              style={{ writingMode: 'vertical-rl' }}
            >
              蟲柱 胡蝶しのぶ・藤の花
            </div>
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle at 12% 50%, rgba(216, 194, 255, 0.3) 0%, rgba(155, 114, 207, 0.16) 42%, transparent 72%)',
              }}
            />
          </motion.div>

          {/* Floating Ember & Wisteria Motes across Shoji Doors */}
          {!isOpening &&
            DOOR_EMBERS.map((mote, i) => (
              <motion.span
                key={i}
                className="absolute w-1.5 h-1.5 rounded-full pointer-events-none z-[5]"
                style={{
                  top: mote.top,
                  left: mote.left,
                  backgroundColor: mote.color,
                  boxShadow: `0 0 12px ${mote.color}`,
                }}
                animate={{ y: [-10, 14, -10], opacity: [0.3, 0.9, 0.3] }}
                transition={{
                  duration: mote.dur,
                  delay: mote.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            ))}

          {/* Expanding Biwa Shockwave Ring on "Buka Undangan" */}
          {isOpening && (
            <motion.div
              initial={{ scale: 0.2, opacity: 0.95 }}
              animate={{ scale: 3.4, opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              className="absolute z-20 w-48 h-48 rounded-full border-2 border-[#7ce8ff] shadow-[0_0_50px_rgba(245,210,131,0.8)] pointer-events-none"
            />
          )}

          {/* Center Royal Kamon Invitation Plaque */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={
              isOpening
                ? { opacity: 0, scale: 1.08, transition: { duration: 0.45 } }
                : { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7 } }
            }
            className="relative z-10 mx-4 w-full max-w-md rounded-3xl border border-[#f5d283]/35 bg-[#090710]/90 px-6 py-7 sm:px-8 sm:py-9 text-center shadow-[0_24px_80px_rgba(0,0,0,0.88)]"
          >
            {/* Inner Double Gold Hairline Frame + Kaku Corners */}
            <div className="pointer-events-none absolute inset-2.5 rounded-[1.25rem] border border-[#f5d283]/20" />
            <span className="pointer-events-none absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-[#f5d283]/60 rounded-tl-md" />
            <span className="pointer-events-none absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-[#f5d283]/60 rounded-tr-md" />
            <span className="pointer-events-none absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-[#f5d283]/60 rounded-bl-md" />
            <span className="pointer-events-none absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-[#f5d283]/60 rounded-br-md" />

            {/* Bespoke Dual Hashira Royal Kamon (Water Crest + Butterfly Crest) */}
            <div className="relative flex flex-col items-center mb-3">
              <motion.div
                animate={{ y: [-2, 3, -2] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                className="relative w-20 h-20 flex items-center justify-center"
              >
                <div className="absolute inset-1 rounded-full bg-[#9b72cf]/25 blur-xl" />
                <svg
                  viewBox="0 0 80 80"
                  className="w-20 h-20 drop-shadow-[0_0_14px_rgba(245,210,131,0.5)]"
                  aria-hidden="true"
                >
                  {/* Gold Kamon Outer Ring */}
                  <circle
                    cx="40"
                    cy="40"
                    r="34"
                    fill="none"
                    stroke="#F5D283"
                    strokeWidth="1.5"
                    strokeOpacity="0.7"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="29"
                    fill="none"
                    stroke="#7CE8FF"
                    strokeWidth="0.9"
                    strokeDasharray="4 4"
                    strokeOpacity="0.6"
                  />
                  {/* Ukiyo-e Water Crescent (Left) */}
                  <path
                    d="M38 14 C21 16, 12 31, 16 47 C19 58, 30 65, 40 65 C30 58, 26 48, 28 38 C30 28, 36 22, 42 18 Z"
                    fill="#7CE8FF"
                    fillOpacity="0.82"
                  />
                  {/* Shinobu Butterfly Emblem (Center-Right) */}
                  <motion.path
                    d="M42 40 C31 24, 18 27, 22 40 C18 50, 31 56, 42 43 Z"
                    fill="#A8E6CF"
                    fillOpacity="0.85"
                    stroke="#F5D283"
                    strokeWidth="1"
                    animate={{ scaleX: [1, 0.72, 1] }}
                    transition={{ duration: 1.0, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformOrigin: '42px 41px' }}
                  />
                  <motion.path
                    d="M42 40 C53 24, 66 27, 62 40 C66 50, 53 56, 42 43 Z"
                    fill="#D8C2FF"
                    fillOpacity="0.9"
                    stroke="#F5D283"
                    strokeWidth="1"
                    animate={{ scaleX: [1, 0.72, 1] }}
                    transition={{ duration: 1.0, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformOrigin: '42px 41px' }}
                  />
                  <ellipse cx="42" cy="41" rx="1.8" ry="9" fill="#FFF7E2" />
                </svg>
              </motion.div>

              <div className="mt-1 flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-[#f5d283]">
                <span>無限城 • {weddingData.projectTitle}</span>
                {loadProgress < 100 && (
                  <span className="text-[#7ce8ff] font-semibold tabular-nums">
                    • {loadProgress}%
                  </span>
                )}
              </div>
            </div>

            <p className="font-editorial text-xs sm:text-sm uppercase tracking-[0.3em] text-[#d8c2ff] mb-1.5">
              The Wedding Celebration
            </p>

            <h1 className="font-display-anime text-3xl sm:text-4xl tracking-wider text-gradient-hashira drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
              {weddingData.coupleCodeTitle}
            </h1>

            <p className="font-editorial italic text-sm sm:text-base text-[#f5d283]/90 mt-1">
              {weddingData.akad.dateDisplay}
            </p>
            <p className="text-[11px] text-[#7ce8ff]/80 mt-0.5">
              ♪ {weddingData.music.artist} — {weddingData.music.title}
            </p>

            {/* Divider */}
            <div className="my-4 flex items-center justify-center gap-3">
              <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#7ce8ff]/60" />
              <span className="w-2 h-2 rotate-45 border border-[#f5d283]/80 bg-[#9b72cf]/50" />
              <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#d8c2ff]/60" />
            </div>

            {/* Guest Personalization */}
            <div className="rounded-2xl border border-[#f5d283]/20 bg-white/[0.04] px-4 py-3 mb-5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#d8c2ff]/80 mb-1">
                Kepada Yth. Bapak/Ibu/Saudara/i
              </p>
              <p className="font-editorial text-xl sm:text-2xl font-semibold text-white break-words">
                {guestName}
              </p>
            </div>

            {/* CTA Button */}
            <button
              type="button"
              onClick={handleOpenInvitation}
              disabled={isOpening}
              className="group relative inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-8 py-3.5 rounded-full font-ui text-sm font-semibold tracking-wide text-[#090710] bg-gradient-to-r from-[#7ce8ff] via-[#fff5e4] to-[#d8c2ff] shadow-[0_0_32px_rgba(155,114,207,0.6)] hover:shadow-[0_0_42px_rgba(124,232,255,0.9)] active:scale-95 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#4a2c7a] group-hover:rotate-12 transition-transform" />
              <span>{isOpening ? 'Membuka Gerbang Mugenjo...' : 'Buka Undangan'}</span>
            </button>

            <p className="mt-3.5 text-[11px] text-[#d8c2ff]/65">
              Ketuk untuk masuk ke dimensi 3D Infinity Castle &amp; musik sinematik
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
